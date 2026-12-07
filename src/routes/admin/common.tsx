// 管理画面ルートの共通処理
import { digits } from '../../lib/util';
import type { Context } from 'hono';
import type { Child } from 'hono/jsx';
import type { AppEnv } from '../../env';
import { cfg } from '../../env';
import { saveImage } from '../../lib/images';
import type { Flash, NavCounts } from '../../views/admin';
import { AdminLayout } from '../../views/admin';
import { ADMIN_BASE } from '../../lib/auth';

export type C = Context<AppEnv>;
export const PER_PAGE = 30;

// 処理後のメッセージはリダイレクト先の ?m=<キー> で渡す（任意の文字列は表示しない）
const FLASH: Record<string, Flash> = {
  saved: { type: 'success', text: '保存しました。' },
  created: { type: 'success', text: '追加しました。' },
  deleted: { type: 'success', text: '削除しました。' },
  pw: { type: 'success', text: 'パスワードを変更しました。' },
  pwreset: { type: 'success', text: '仮パスワードを設定しました。本人に伝えてください。' },
  up: { type: 'success', text: '画像をアップロードしました。' },
  mail: { type: 'success', text: 'テストメールを送信しました。' },
  inuse: { type: 'error', text: '使用中のため削除できません。' },
  sent: { type: 'success', text: '送信しました。' },
  banned: { type: 'success', text: '利用停止にしました。' },
  unbanned: { type: 'success', text: '利用停止を解除しました。' },
  loggedout: { type: 'success', text: 'すべての端末からログアウトさせました。' },
  empty: { type: 'error', text: '内容を入力してください。' },
  reason: { type: 'error', text: '理由を入力してください。' },
  stopped: { type: 'success', text: '公開中の出品をすべて公開停止にしました。' },
  notfound: { type: 'error', text: '対象が見つかりません。' },
};

async function navCounts(db: D1Database): Promise<NavCounts> {
  const row = await db
    .prepare(
      `SELECT (SELECT COUNT(*) FROM reports  WHERE status = 'open')    AS reports,
              (SELECT COUNT(*) FROM contacts WHERE status = 'open')    AS contacts,
              (SELECT COUNT(*) FROM purchase_requests WHERE status = 'requested') AS requests,
              (SELECT COUNT(*) FROM users WHERE support_pending = 1) AS support`
    )
    .first<NavCounts>();
  return row ?? { reports: 0, contacts: 0, requests: 0, support: 0 };
}

export type PageOpts = { errors?: string[]; status?: 200 | 400 | 404; action?: { href: string; label: string } };

/** 管理画面の 1 ページを共通レイアウトで返す */
export async function adminPage(c: C, title: string, body: Child, opts: PageOpts = {}) {
  const current = new URL(c.req.url).pathname.slice(ADMIN_BASE.length).replace(/\/+$/, '');
  const node = (
    <AdminLayout
      siteName={cfg(c.env).siteName}
      me={c.get('user')}
      csrf={c.get('session').csrf_token}
      counts={await navCounts(c.env.DB)}
      current={current}
      title={title}
      action={opts.action}
      flash={FLASH[c.req.query('m') || '']}
      errors={opts.errors}
    >
      {body}
    </AdminLayout>
  );
  return c.html('<!DOCTYPE html>' + String(await node), opts.status ?? 200);
}

export const back = (c: C, path: string, m?: string) => c.redirect(`${ADMIN_BASE}${path}${m ? (path.includes('?') ? '&' : '?') + 'm=' + m : ''}`);

export type Body = Record<string, string | File>;
export const str = (b: Body, k: string, max = 2000): string => (typeof b[k] === 'string' ? (b[k] as string).trim().slice(0, max) : '');
export const int = (b: Body, k: string, def = 0): number => {
  const raw = digits(str(b, k, 20));
  const n = raw === '' ? NaN : Number(raw);
  return Number.isInteger(n) ? n : def;
};
export const flag = (b: Body, k: string): number => (str(b, k, 5) ? 1 : 0);

/** フォームに画像ファイルがあれば R2 に保存してキーを返す。無ければ null。失敗時は errors に理由を足す */
export async function uploadIfAny(c: C, b: Body, field: string, errors: string[]): Promise<string | null> {
  const f = b[field];
  if (!(f instanceof File) || f.size === 0) return null;
  const r = await saveImage(c.env, f, c.get('user').id);
  if (!r.ok) {
    errors.push(r.error);
    return null;
  }
  return r.key;
}

/** LIKE 用に % _ \ をエスケープする（値は必ず bind で渡す。ESCAPE '\' と組で使う） */
export const likeEscape = (s: string): string => s.replace(/[\\%_]/g, (m) => '\\' + m);

/** 一覧の「次のページ」用。id の降順で before より小さいものを引く */
export const beforeOf = (c: C): number => {
  const n = Number(c.req.query('before'));
  return Number.isInteger(n) && n > 0 ? n : Number.MAX_SAFE_INTEGER;
};

export const slugOk = (s: string): boolean => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s) && s.length <= 60;

/** メッセージに、入力した管理ユーザーの名前を付けて読む（古い順・最大 200 件） */
export type AdminMsg = { id: number; sender: string; body: string; created_at: string; admin_name: string | null };
export async function adminThread(db: D1Database, by: { requestId: number } | { userId: number }): Promise<AdminMsg[]> {
  const where = 'requestId' in by ? 'm.request_id = ?' : 'm.user_id = ? AND m.request_id IS NULL';
  const { results } = await db
    .prepare(`SELECT m.id, m.sender, m.body, m.created_at, COALESCE(NULLIF(a.display_name, ''), a.username) AS admin_name FROM messages m LEFT JOIN admin_users a ON a.id = m.author_admin_id WHERE ${where} ORDER BY m.id DESC LIMIT 200`)
    .bind('requestId' in by ? by.requestId : by.userId)
    .all<AdminMsg>();
  return results.reverse();
}
