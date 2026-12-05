// 会員（購入者・出品者共通のアカウント）のセッションとワンタイムトークン
// 管理画面のセッション（src/lib/session.ts）とは Cookie もテーブルも分ける
import type { Context } from 'hono';
import { deleteCookie, getCookie, setCookie } from 'hono/cookie';
import type { AppEnv } from '../env';
import { nowIso, randomHex, sha256Hex } from './util';

const COOKIE = 'mahoroba_session';
// 30 日。延長しない（アクセスのたびに D1 へ書き込まない）
const TTL_SEC = 30 * 24 * 60 * 60;

export type Member = {
  id: number;
  email: string;
  display_name: string;
  email_verified_at: string | null;
  mail_notify: number;
  session_id: string;
  /** 出品者登録をしていればその id */
  seller_id: number | null;
  seller_status: 'active' | 'suspended' | null;
  /** 未読の通知の数 */
  unread: number;
};

export async function createMemberSession(c: Context<AppEnv>, userId: number): Promise<void> {
  const token = randomHex(32);
  const now = nowIso();
  await c.env.DB.batch([
    c.env.DB.prepare('INSERT INTO user_sessions (id, user_id, csrf_token, expires_at) VALUES (?, ?, ?, ?)').bind(await sha256Hex(token), userId, randomHex(16), new Date(Date.now() + TTL_SEC * 1000).toISOString()),
    c.env.DB.prepare('DELETE FROM user_sessions WHERE expires_at <= ?').bind(now),
  ]);
  setCookie(c, COOKIE, token, { httpOnly: true, secure: true, sameSite: 'Lax', path: '/', maxAge: TTL_SEC });
}

export async function loadMember(c: Context<AppEnv>): Promise<Member | null> {
  const token = getCookie(c, COOKIE);
  if (!token || !/^[0-9a-f]{64}$/.test(token)) return null;
  return c.env.DB.prepare(
    `SELECT u.id, u.email, u.display_name, u.email_verified_at, u.mail_notify, s.id AS session_id,
            sl.id AS seller_id, sl.status AS seller_status,
            (SELECT COUNT(*) FROM notifications n WHERE n.user_id = u.id AND n.read_at IS NULL) AS unread
       FROM user_sessions s JOIN users u ON u.id = s.user_id LEFT JOIN sellers sl ON sl.user_id = u.id
      WHERE s.id = ? AND s.expires_at > ? AND u.status = 'active'`
  )
    .bind(await sha256Hex(token), nowIso())
    .first<Member>();
}

export async function destroyMemberSession(c: Context<AppEnv>): Promise<void> {
  const token = getCookie(c, COOKIE);
  if (token && /^[0-9a-f]{64}$/.test(token)) await c.env.DB.prepare('DELETE FROM user_sessions WHERE id = ?').bind(await sha256Hex(token)).run();
  deleteCookie(c, COOKIE, { path: '/', secure: true });
}

/** 会員パスワードの条件（管理者より緩いが、短い・単純なものは通さない） */
export function memberPasswordErrors(pw: string, email: string): string[] {
  const e: string[] = [];
  if (pw.length < 10) e.push('パスワードは 10 文字以上にしてください');
  if (pw.length > 128) e.push('パスワードは 128 文字以内にしてください');
  if (!/[A-Za-z]/.test(pw) || !/[0-9]/.test(pw)) e.push('パスワードには英字と数字の両方を含めてください');
  if (/^(.)\1+$/.test(pw)) e.push('同じ文字の繰り返しは使えません');
  const local = email.split('@')[0].toLowerCase();
  if (local.length >= 4 && pw.toLowerCase().includes(local)) e.push('メールアドレスを含むパスワードは使えません');
  return e;
}

/** メール確認・パスワード再設定用のトークンを発行する（DB には SHA-256 だけ保存） */
export async function issueToken(db: D1Database, userId: number, purpose: 'verify' | 'reset', ttlMin: number): Promise<string> {
  const token = randomHex(32);
  await db.batch([
    db.prepare('DELETE FROM user_tokens WHERE (user_id = ? AND purpose = ?) OR expires_at <= ?').bind(userId, purpose, nowIso()),
    db.prepare('INSERT INTO user_tokens (id, user_id, purpose, expires_at) VALUES (?, ?, ?, ?)').bind(await sha256Hex(token), userId, purpose, new Date(Date.now() + ttlMin * 60000).toISOString()),
  ]);
  return token;
}

/** トークンを確かめる。consume = true なら使い切りにする */
export async function checkToken(db: D1Database, token: string, purpose: 'verify' | 'reset', consume: boolean): Promise<number | null> {
  if (!/^[0-9a-f]{64}$/.test(token)) return null;
  const id = await sha256Hex(token);
  const row = await db.prepare('SELECT user_id FROM user_tokens WHERE id = ? AND purpose = ? AND expires_at > ?').bind(id, purpose, nowIso()).first<{ user_id: number }>();
  if (!row) return null;
  if (consume) await db.prepare('DELETE FROM user_tokens WHERE id = ?').bind(id).run();
  return row.user_id;
}

/** 運営への通知メールの宛先（有効な管理ユーザーのメールアドレス） */
export async function adminEmails(db: D1Database): Promise<string[]> {
  const { results } = await db.prepare("SELECT email FROM admin_users WHERE is_active = 1 AND email <> '' LIMIT 5").all<{ email: string }>();
  return results.map((r) => r.email);
}
