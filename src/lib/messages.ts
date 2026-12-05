// メッセージ: 購入希望ごとのやり取り（request_id）と、運営との個別のやり取り（user_id）
export type Msg = { id: number; sender: 'buyer' | 'seller' | 'admin' | 'user'; body: string; created_at: string; author_admin_id: number | null };

export const MESSAGE_MAX = 2000;
/** 会員 1 人が 24 時間に送れる件数（迷惑行為の歯止め） */
export const MESSAGES_PER_DAY = 60;

const SELECT = 'SELECT id, sender, body, created_at, author_admin_id FROM messages';

/** 古い順に最大 200 件 */
export async function requestThread(db: D1Database, requestId: number): Promise<Msg[]> {
  const { results } = await db.prepare(`${SELECT} WHERE request_id = ? ORDER BY id DESC LIMIT 200`).bind(requestId).all<Msg>();
  return results.reverse();
}

export async function supportThread(db: D1Database, userId: number): Promise<Msg[]> {
  const { results } = await db.prepare(`${SELECT} WHERE user_id = ? AND request_id IS NULL ORDER BY id DESC LIMIT 200`).bind(userId).all<Msg>();
  return results.reverse();
}

export async function overDailyLimit(db: D1Database, userId: number): Promise<boolean> {
  const row = await db
    .prepare('SELECT COUNT(*) AS n FROM messages WHERE author_user_id = ? AND created_at > ?')
    .bind(userId, new Date(Date.now() - 86400000).toISOString())
    .first<{ n: number }>();
  return (row?.n ?? 0) >= MESSAGES_PER_DAY;
}

/** 本文を整える（前後の空白を落とし、長さを切る）。空なら null */
export function cleanBody(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const s = raw.replace(/\r\n/g, '\n').trim().slice(0, MESSAGE_MAX);
  return s ? s : null;
}
