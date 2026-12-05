// 管理画面セッション（D1 保持。Cookie にはランダムトークンのみ、DB にはその SHA-256 を保存）
import type { Context } from 'hono';
import { deleteCookie, getCookie, setCookie } from 'hono/cookie';
import type { AdminSession, AdminUser, AppEnv } from '../env';
import { ADMIN_BASE } from './auth';
import { clientIp, nowIso, randomHex, sha256Hex } from './util';

const SESSION_COOKIE = 'mahoroba_admin_session';
// 12 時間。延長しない（アクセスのたびに D1 へ書き込まない = コスト最優先）
const SESSION_TTL_SEC = 12 * 60 * 60;

export async function createSession(c: Context<AppEnv>, userId: number): Promise<void> {
  const token = randomHex(32);
  const expires = new Date(Date.now() + SESSION_TTL_SEC * 1000).toISOString();
  await c.env.DB.prepare('INSERT INTO admin_sessions (id, user_id, csrf_token, ip, user_agent, expires_at) VALUES (?, ?, ?, ?, ?, ?)')
    .bind(await sha256Hex(token), userId, randomHex(32), clientIp(c.req.raw), (c.req.header('User-Agent') || '').slice(0, 255), expires)
    .run();
  setCookie(c, SESSION_COOKIE, token, { httpOnly: true, secure: true, sameSite: 'Lax', path: ADMIN_BASE, maxAge: SESSION_TTL_SEC });
}

export async function loadSession(c: Context<AppEnv>): Promise<{ session: AdminSession; user: AdminUser } | null> {
  const token = getCookie(c, SESSION_COOKIE);
  if (!token || !/^[0-9a-f]{64}$/.test(token)) return null;
  const row = await c.env.DB.prepare(
    `SELECT s.id AS s_id, s.csrf_token, s.expires_at,
            u.id, u.username, u.email, u.display_name, u.is_active, u.must_change_password, u.last_login_at
       FROM admin_sessions s JOIN admin_users u ON u.id = s.user_id
      WHERE s.id = ? AND s.expires_at > ? AND u.is_active = 1`
  )
    .bind(await sha256Hex(token), nowIso())
    .first<{ s_id: string; csrf_token: string; expires_at: string } & AdminUser>();
  if (!row) return null;
  const { s_id, csrf_token, expires_at, ...user } = row;
  return { session: { id: s_id, user_id: user.id, csrf_token, expires_at }, user };
}

export async function destroySession(c: Context<AppEnv>): Promise<void> {
  const token = getCookie(c, SESSION_COOKIE);
  if (token && /^[0-9a-f]{64}$/.test(token)) {
    await c.env.DB.prepare('DELETE FROM admin_sessions WHERE id = ?').bind(await sha256Hex(token)).run();
  }
  deleteCookie(c, SESSION_COOKIE, { path: ADMIN_BASE, secure: true });
}

/** 期限切れセッションの掃除（ログイン成功時に呼ぶ） */
export async function pruneSessions(db: D1Database): Promise<void> {
  await db.prepare('DELETE FROM admin_sessions WHERE expires_at <= ?').bind(nowIso()).run();
}

/** 同一ユーザーの他セッションを全て失効（パスワード変更時） */
export async function revokeOtherSessions(db: D1Database, userId: number, keepId: string): Promise<void> {
  await db.prepare('DELETE FROM admin_sessions WHERE user_id = ? AND id <> ?').bind(userId, keepId).run();
}
