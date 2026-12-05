// 管理画面認証: ミドルウェア・ログイン処理・試行回数制限・CSRF
import type { Context, MiddlewareHandler } from 'hono';
import type { AdminUser, AppEnv } from '../env';
import { verifyPassword } from './password';
import { loadSession, pruneSessions } from './session';
import { clientIp, nowIso, timingSafeEqual } from './util';

export const ADMIN_BASE = '/mahoroba_admin';
const WINDOW_MIN = 15;
const MAX_FAILS_PER_USER = 5; // 同一 IP + ユーザー名
const MAX_FAILS_PER_IP = 20; // 同一 IP（ユーザー名を変えながらの総当たり対策）

/** リクエストの Origin（無ければ Referer）が自サイトか */
export function sameOrigin(c: Context<AppEnv>): boolean {
  const self = new URL(c.req.url).origin;
  const origin = c.req.header('Origin');
  if (origin) return origin === self;
  const referer = c.req.header('Referer');
  if (!referer) return false;
  try {
    return new URL(referer).origin === self;
  } catch {
    return false;
  }
}

/** 要ログイン。未ログインはログイン画面へ。初回（仮パスワード）はパスワード変更を強制 */
export const requireAuth: MiddlewareHandler<AppEnv> = async (c, next) => {
  const loaded = await loadSession(c);
  if (!loaded) return c.redirect(`${ADMIN_BASE}/login`);
  c.set('session', loaded.session);
  c.set('user', loaded.user);
  const path = new URL(c.req.url).pathname.replace(/\/+$/, '');
  if (loaded.user.must_change_password && path !== `${ADMIN_BASE}/password`) return c.redirect(`${ADMIN_BASE}/password`);
  await next();
};

/** 更新系リクエストの CSRF 検証（Origin 一致 + セッション紐付きトークン。フォームの hidden _csrf） */
export const requireCsrf: MiddlewareHandler<AppEnv> = async (c, next) => {
  if (c.req.method === 'GET' || c.req.method === 'HEAD') return next();
  const body = await c.req.parseBody();
  const token = typeof body._csrf === 'string' ? body._csrf : '';
  if (!token || !sameOrigin(c) || !timingSafeEqual(token, c.get('session').csrf_token)) {
    return c.text('不正なリクエストです。画面を再読み込みしてやり直してください。', 403);
  }
  await next();
};

export async function isLocked(db: D1Database, ip: string, username: string): Promise<boolean> {
  const since = new Date(Date.now() - WINDOW_MIN * 60 * 1000).toISOString();
  const row = await db
    .prepare('SELECT COUNT(*) AS ip_fails, COALESCE(SUM(username = ?), 0) AS user_fails FROM login_attempts WHERE ip = ? AND success = 0 AND created_at > ?')
    .bind(username, ip, since)
    .first<{ ip_fails: number; user_fails: number }>();
  return (row?.user_fails ?? 0) >= MAX_FAILS_PER_USER || (row?.ip_fails ?? 0) >= MAX_FAILS_PER_IP;
}

export async function recordAttempt(db: D1Database, ip: string, username: string, success: boolean): Promise<void> {
  await db.batch([
    db.prepare('INSERT INTO login_attempts (ip, username, success) VALUES (?, ?, ?)').bind(ip, username, success ? 1 : 0),
    // 古い記録は都度掃除（テーブル肥大防止）
    db.prepare('DELETE FROM login_attempts WHERE created_at < ?').bind(new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()),
  ]);
}

export type LoginResult = { ok: true; user: AdminUser } | { ok: false; reason: 'locked' | 'invalid' };

// ユーザー不在でもハッシュ照合と同じ時間を消費させる（ユーザー名の列挙対策）
const DUMMY_HASH = 'pbkdf2-sha256$100000$AAAAAAAAAAAAAAAAAAAAAA==$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=';

export async function attemptLogin(c: Context<AppEnv>, username: string, password: string): Promise<LoginResult> {
  const db = c.env.DB;
  const ip = clientIp(c.req.raw);
  const uname = username.trim().slice(0, 64);
  if (!uname || !password || password.length > 128) return { ok: false, reason: 'invalid' };
  if (await isLocked(db, ip, uname)) return { ok: false, reason: 'locked' };

  const row = await db
    .prepare('SELECT id, username, email, display_name, password_hash, is_active, must_change_password, last_login_at FROM admin_users WHERE username = ? AND is_active = 1')
    .bind(uname)
    .first<AdminUser & { password_hash: string }>();
  const ok = await verifyPassword(password, row?.password_hash ?? DUMMY_HASH);
  if (!row || !ok) {
    await recordAttempt(db, ip, uname, false);
    return { ok: false, reason: 'invalid' };
  }
  await Promise.all([recordAttempt(db, ip, uname, true), db.prepare('UPDATE admin_users SET last_login_at = ? WHERE id = ?').bind(nowIso(), row.id).run(), pruneSessions(db)]);
  const { password_hash: _ph, ...user } = row;
  return { ok: true, user };
}
