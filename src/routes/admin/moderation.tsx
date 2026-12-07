// メッセージの確認（運営あて・すべてのやり取り）/ お知らせ / 操作履歴
import { Hono } from 'hono';
import type { AppEnv } from '../../env';
import { ADMIN_BASE } from '../../lib/auth';
import { logAdmin } from '../../lib/notify';
import { nowIso } from '../../lib/util';
import { Badge, Csrf, Pager, PostButton, Row, Tabs, dateJst } from '../../views/admin';
import type { Body, C } from './common';
import { PER_PAGE, adminPage, back, beforeOf, flag, str } from './common';

export const moderation = new Hono<AppEnv>();

// ============================================================
// メッセージ: 運営あて（会員ごとの最新 1 件）
// ============================================================
moderation.get('/messages', async (c) => {
  const pendingOnly = c.req.query('filter') !== 'all';
  // 会員ごとの最後の 1 件を出す。未返信だけのときは、未返信の印が付いた会員（索引あり）から引く
  const { results } = await c.env.DB.prepare(
    `SELECT u.id AS user_id, u.display_name, u.email, u.support_pending, m.sender, m.body, m.created_at
       FROM users u JOIN messages m ON m.id = (SELECT MAX(id) FROM messages WHERE user_id = u.id AND request_id IS NULL)
      WHERE ${pendingOnly ? 'u.support_pending = 1' : '1 = 1'} ORDER BY m.id DESC LIMIT 100`
  ).all<{ user_id: number; display_name: string; email: string; support_pending: number; sender: string; body: string; created_at: string }>();
  return adminPage(
    c,
    '運営あてのメッセージ',
    <>
      <div class="list-tools">
        <Tabs
          items={[
            { href: '/messages', label: '未返信', current: pendingOnly },
            { href: '/messages?filter=all', label: 'すべて（新しい順に 100 件）', current: !pendingOnly },
          ]}
        />
      </div>
      <table class="table table--list">
        <thead>
          <tr>
            <th>会員</th>
            <th>最後のメッセージ</th>
            <th>送信者</th>
            <th>日時</th>
          </tr>
        </thead>
        <tbody>
          {results.map((r) => (
            <tr>
              <td class="col-title">
                <a class="row-title" href={`${ADMIN_BASE}/users/${r.user_id}#message`}>
                  {r.display_name || r.email}
                </a>
                {!!r.support_pending && <Badge kind="pending">未返信</Badge>}
              </td>
              <td data-label="最後のメッセージ">{r.body.slice(0, 100)}</td>
              <td data-label="送信者">{r.sender === 'admin' ? '運営' : '会員'}</td>
              <td data-label="日時">{dateJst(r.created_at)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {results.length === 0 && <p class="empty">{pendingOnly ? '未返信のメッセージはありません。' : 'メッセージはまだありません。'}</p>}
      <p class="hint">会員にこちらから連絡するときは、「会員」の詳細画面からメッセージを送れます。</p>
    </>
  );
});

// ============================================================
// メッセージ: すべてのやり取り（安全確認用。新しい順）
// ============================================================
const SENDER: Record<string, string> = { buyer: '購入希望者', seller: '出品者', admin: '運営', user: '会員' };

moderation.get('/messages/all', async (c) => {
  const { results } = await c.env.DB.prepare(
    `SELECT m.id, m.request_id, m.user_id, m.sender, m.body, m.created_at, m.author_admin_id, au.display_name AS author_name, l.title, tu.display_name AS thread_user
       FROM messages m
       LEFT JOIN users au ON au.id = m.author_user_id
       LEFT JOIN purchase_requests r ON r.id = m.request_id LEFT JOIN listings l ON l.id = r.listing_id
       LEFT JOIN users tu ON tu.id = m.user_id
      WHERE m.id < ? ORDER BY m.id DESC LIMIT ?`
  )
    .bind(beforeOf(c), PER_PAGE + 1)
    .all<{ id: number; request_id: number | null; user_id: number | null; sender: string; body: string; created_at: string; author_admin_id: number | null; author_name: string | null; title: string | null; thread_user: string | null }>();
  const rows = results.slice(0, PER_PAGE);
  return adminPage(
    c,
    'すべてのやり取り',
    <>
      <p class="notice notice--info">会員どうしのメッセージを含む、すべてのやり取りです。通報への対応や安全の確認のために使います。</p>
      <table class="table table--list">
        <thead>
          <tr>
            <th>やり取り</th>
            <th>送信者</th>
            <th>内容</th>
            <th>日時</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((m) => (
            <tr>
              <td class="col-title">
                {m.request_id ? (
                  <a class="row-title" href={`${ADMIN_BASE}/requests/${m.request_id}#message`}>
                    購入希望 #{m.request_id}「{m.title}」
                  </a>
                ) : (
                  <a class="row-title" href={`${ADMIN_BASE}/users/${m.user_id}#message`}>
                    運営と {m.thread_user || '会員'}
                  </a>
                )}
              </td>
              <td data-label="送信者">
                {SENDER[m.sender] || m.sender}
                {m.author_name ? `（${m.author_name}）` : m.author_admin_id && m.sender === 'seller' ? '（運営が代行）' : ''}
              </td>
              <td data-label="内容">{m.body.slice(0, 140)}</td>
              <td data-label="日時">{dateJst(m.created_at)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {rows.length === 0 && <p class="empty">メッセージはまだありません。</p>}
      <Pager nextHref={results.length > PER_PAGE ? `/messages/all?before=${rows[rows.length - 1].id}` : null} />
    </>
  );
});

// ============================================================
// お知らせ（全会員または出品者全員の「通知」ページに表示）
// ============================================================
type Announcement = { id: number; title: string; body: string; audience: 'all' | 'sellers'; is_published: number; created_at: string; updated_at: string };
const AUDIENCE: Record<string, string> = { all: 'すべての会員', sellers: '出品者のみ' };

moderation.get('/announcements', async (c) => {
  const { results } = await c.env.DB.prepare('SELECT * FROM announcements ORDER BY id DESC LIMIT 100').all<Announcement>();
  const csrf = c.get('session').csrf_token;
  return adminPage(
    c,
    'お知らせ',
    <>
      <p class="notice notice--info">会員のマイページ「通知」の先頭に表示されます（新しい順に 10 件）。メールは送りません。個別の連絡は「会員」の詳細画面から送ります。</p>
      <table class="table table--list">
        <thead>
          <tr>
            <th>件名</th>
            <th>対象</th>
            <th>状態</th>
            <th>登録日</th>
          </tr>
        </thead>
        <tbody>
          {results.map((a) => (
            <tr>
              <td class="col-title">
                <a class="row-title" href={`${ADMIN_BASE}/announcements/${a.id}`}>
                  {a.title}
                </a>
                <div class="row-actions">
                  <a href={`${ADMIN_BASE}/announcements/${a.id}`}>編集</a>
                  <PostButton action={`/announcements/${a.id}/delete`} csrf={csrf} label="削除" kind="link-danger" confirm={`「${a.title}」を削除します。よろしいですか？`} />
                </div>
              </td>
              <td data-label="対象">{AUDIENCE[a.audience]}</td>
              <td data-label="状態">{a.is_published ? <Badge kind="published">表示中</Badge> : <Badge kind="draft">非表示</Badge>}</td>
              <td data-label="登録日">{dateJst(a.created_at)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {results.length === 0 && <p class="empty">お知らせはまだありません。</p>}
    </>,
    { action: { href: '/announcements/new', label: '新規追加' } }
  );
});

type AValues = Pick<Announcement, 'title' | 'body' | 'audience' | 'is_published'>;
const aForm = (c: C, title: string, action: string, v: AValues, errors?: string[]) =>
  adminPage(
    c,
    title,
    <form method="post" action={`${ADMIN_BASE}${action}`} class="form panel">
      <Csrf token={c.get('session').csrf_token} />
      <Row label="件名" required>
        <input type="text" name="title" value={v.title} maxlength={80} required class="input--wide" />
      </Row>
      <Row label="内容" required>
        <textarea name="body" rows={8} maxlength={2000} required>
          {v.body}
        </textarea>
      </Row>
      <Row label="対象">
        <select name="audience">
          {Object.entries(AUDIENCE).map(([k, label]) => (
            <option value={k} selected={v.audience === k}>
              {label}
            </option>
          ))}
        </select>
      </Row>
      <label class="check">
        <input type="checkbox" name="is_published" value="1" checked={!!v.is_published} />
        表示する
      </label>
      <div class="form__actions">
        <button type="submit" class="btn btn--primary">
          保存する
        </button>
      </div>
    </form>,
    { errors, status: errors ? 400 : 200 }
  );

const readA = (b: Body): { v: AValues; errors: string[] } => {
  const v: AValues = { title: str(b, 'title', 80), body: str(b, 'body', 2000), audience: str(b, 'audience', 10) === 'sellers' ? 'sellers' : 'all', is_published: flag(b, 'is_published') };
  const errors: string[] = [];
  if (!v.title) errors.push('件名を入力してください');
  if (!v.body) errors.push('内容を入力してください');
  return { v, errors };
};

moderation.get('/announcements/new', (c) => aForm(c, 'お知らせを追加', '/announcements/new', { title: '', body: '', audience: 'all', is_published: 1 }));

moderation.post('/announcements/new', async (c) => {
  const { v, errors } = readA((await c.req.parseBody()) as Body);
  if (errors.length) return aForm(c, 'お知らせを追加', '/announcements/new', v, errors);
  const res = await c.env.DB.prepare('INSERT INTO announcements (title, body, audience, is_published, created_by) VALUES (?, ?, ?, ?, ?)').bind(v.title, v.body, v.audience, v.is_published, c.get('user').id).run();
  await logAdmin(c, 'お知らせを追加', 'announcement', Number(res.meta.last_row_id), v.title);
  return back(c, '/announcements', 'created');
});

moderation.get('/announcements/:id{[0-9]+}', async (c) => {
  const row = await c.env.DB.prepare('SELECT * FROM announcements WHERE id = ?').bind(Number(c.req.param('id'))).first<Announcement>();
  return row ? aForm(c, 'お知らせを編集', `/announcements/${row.id}`, row) : back(c, '/announcements', 'notfound');
});

moderation.post('/announcements/:id{[0-9]+}', async (c) => {
  const id = Number(c.req.param('id'));
  const { v, errors } = readA((await c.req.parseBody()) as Body);
  if (errors.length) return aForm(c, 'お知らせを編集', `/announcements/${id}`, v, errors);
  await c.env.DB.prepare('UPDATE announcements SET title = ?, body = ?, audience = ?, is_published = ?, updated_at = ? WHERE id = ?').bind(v.title, v.body, v.audience, v.is_published, nowIso(), id).run();
  return back(c, '/announcements', 'saved');
});

moderation.post('/announcements/:id{[0-9]+}/delete', async (c) => {
  await c.env.DB.prepare('DELETE FROM announcements WHERE id = ?').bind(Number(c.req.param('id'))).run();
  return back(c, '/announcements', 'deleted');
});

// ============================================================
// 操作履歴
// ============================================================
const TARGET: Record<string, { label: string; path: string }> = {
  user: { label: '会員', path: '/users/' },
  seller: { label: '出品者', path: '/sellers/' },
  listing: { label: '出品', path: '/listings/' },
  request: { label: '購入希望', path: '/requests/' },
  announcement: { label: 'お知らせ', path: '/announcements/' },
  admin: { label: '管理ユーザー', path: '/admins/' },
};

moderation.get('/logs', async (c) => {
  const { results } = await c.env.DB.prepare(
    `SELECT g.id, g.action, g.target_type, g.target_id, g.detail, g.created_at, COALESCE(NULLIF(a.display_name, ''), a.username) AS admin_name
       FROM admin_logs g LEFT JOIN admin_users a ON a.id = g.admin_id WHERE g.id < ? ORDER BY g.id DESC LIMIT ?`
  )
    .bind(beforeOf(c), PER_PAGE + 1)
    .all<{ id: number; action: string; target_type: string; target_id: number | null; detail: string; created_at: string; admin_name: string | null }>();
  const rows = results.slice(0, PER_PAGE);
  return adminPage(
    c,
    '操作履歴',
    <>
      <p class="hint">利用停止・審査・メッセージ送信など、管理画面での操作の記録です。</p>
      <table class="table table--list">
        <thead>
          <tr>
            <th>日時</th>
            <th>操作</th>
            <th>対象</th>
            <th>内容</th>
            <th>担当</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((g) => (
            <tr>
              <td data-label="日時">{dateJst(g.created_at)}</td>
              <td class="col-title">{g.action}</td>
              <td data-label="対象">{TARGET[g.target_type] && g.target_id ? <a href={`${ADMIN_BASE}${TARGET[g.target_type].path}${g.target_id}`}>{`${TARGET[g.target_type].label} #${g.target_id}`}</a> : '—'}</td>
              <td data-label="内容">{g.detail}</td>
              <td data-label="担当">{g.admin_name || '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {rows.length === 0 && <p class="empty">記録はまだありません。</p>}
      <Pager nextHref={results.length > PER_PAGE ? `/logs?before=${rows[rows.length - 1].id}` : null} />
    </>
  );
});
