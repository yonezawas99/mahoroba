// 要望: 運営がサイトや機能への改善要望を書き留める（開発側はここを見て対応し、対応内容を書き戻す）
import { Hono } from 'hono';
import type { AppEnv } from '../../env';
import { ADMIN_BASE } from '../../lib/auth';
import { nowIso } from '../../lib/util';
import { Badge, Csrf, Pager, PostButton, Row, Tabs, dateJst } from '../../views/admin';
import type { Body, C } from './common';
import { PER_PAGE, adminPage, back, beforeOf, str } from './common';

export const wants = new Hono<AppEnv>();

const STATUS: Record<string, string> = { open: '未対応', in_progress: '対応中', done: '対応済み', rejected: '見送り' };
const PRIORITY: Record<string, string> = { high: '高', normal: '中', low: '低' };
type Want = { id: number; title: string; body: string; priority: string; status: string; reply: string; created_by: string; created_at: string; updated_at: string };

const Form = (c: C, action: string, v: Pick<Want, 'title' | 'body' | 'priority'>, submit: string) => (
  <form method="post" action={`${ADMIN_BASE}${action}`} class="form panel">
    <Csrf token={c.get('session').csrf_token} />
    <h2 class="panel__title">{submit === '追加する' ? '要望を追加' : '内容'}</h2>
    <Row label="件名" required>
      <input type="text" name="title" value={v.title} maxlength={100} required class="input--wide" />
    </Row>
    <Row label="内容" hint="どの画面の、何を、どうしたいかを書いてください。">
      <textarea name="body" rows={6} maxlength={4000}>
        {v.body}
      </textarea>
    </Row>
    <Row label="優先度">
      <select name="priority">
        {Object.entries(PRIORITY).map(([k, label]) => (
          <option value={k} selected={k === v.priority}>
            {label}
          </option>
        ))}
      </select>
    </Row>
    <div class="form__actions">
      <button type="submit" class="btn btn--primary">
        {submit}
      </button>
    </div>
  </form>
);

const list = async (c: C, errors?: string[], v = { title: '', body: '', priority: 'normal' }) => {
  const status = c.req.query('status') || '';
  const filtered = status in STATUS;
  const [rowsRes, countRes] = await Promise.all([
    c.env.DB.prepare(`SELECT * FROM admin_requests WHERE id < ? ${filtered ? 'AND status = ?' : ''} ORDER BY id DESC LIMIT ?`)
      .bind(...(filtered ? [beforeOf(c), status, PER_PAGE + 1] : [beforeOf(c), PER_PAGE + 1]))
      .all<Want>(),
    c.env.DB.prepare('SELECT status, COUNT(*) AS n FROM admin_requests GROUP BY status').all<{ status: string; n: number }>(),
  ]);
  const n = Object.fromEntries(countRes.results.map((r) => [r.status, r.n]));
  const rows = rowsRes.results.slice(0, PER_PAGE);
  return adminPage(
    c,
    '要望',
    <div class="split">
      <div class="split__form">{Form(c, '/wants', v, '追加する')}</div>
      <div class="split__list">
        <div class="list-tools">
          <Tabs items={[{ href: '/wants', label: 'すべて', current: !filtered }, ...Object.entries(STATUS).map(([k, label]) => ({ href: `/wants?status=${k}`, label, count: n[k] || 0, current: status === k }))]} />
        </div>
        <table class="table table--list">
          <thead>
            <tr>
              <th>件名</th>
              <th>優先度</th>
              <th>状態</th>
              <th>登録日</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr>
                <td class="col-title">
                  <a class="row-title" href={`${ADMIN_BASE}/wants/${r.id}`}>
                    {r.title}
                  </a>
                  {r.body && <p class="row-excerpt">{r.body.slice(0, 80)}</p>}
                </td>
                <td data-label="優先度">
                  <Badge kind={`priority-${r.priority}`}>{PRIORITY[r.priority] || r.priority}</Badge>
                </td>
                <td data-label="状態">
                  <Badge kind={r.status}>{STATUS[r.status] || r.status}</Badge>
                </td>
                <td data-label="登録日">{dateJst(r.created_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && <p class="empty">要望はまだありません。左のフォームから追加できます。</p>}
        <Pager nextHref={rowsRes.results.length > PER_PAGE ? `/wants?before=${rows[rows.length - 1].id}${filtered ? `&status=${status}` : ''}` : null} />
      </div>
    </div>,
    { errors, status: errors ? 400 : 200 }
  );
};

wants.get('/', (c) => list(c));

wants.post('/', async (c) => {
  const b = (await c.req.parseBody()) as Body;
  const v = { title: str(b, 'title', 100), body: str(b, 'body', 4000), priority: str(b, 'priority', 10) in PRIORITY ? str(b, 'priority', 10) : 'normal' };
  if (!v.title) return list(c, ['件名を入力してください'], v);
  const me = c.get('user');
  await c.env.DB.prepare('INSERT INTO admin_requests (title, body, priority, created_by) VALUES (?, ?, ?, ?)')
    .bind(v.title, v.body, v.priority, me.display_name || me.username)
    .run();
  return back(c, '/wants', 'created');
});

const find = (db: D1Database, id: number) => db.prepare('SELECT * FROM admin_requests WHERE id = ?').bind(id).first<Want>();

wants.get('/:id{[0-9]+}', async (c) => {
  const r = await find(c.env.DB, Number(c.req.param('id')));
  if (!r) return back(c, '/wants', 'notfound');
  const csrf = c.get('session').csrf_token;
  return adminPage(
    c,
    `要望 #${r.id}`,
    <form method="post" action={`${ADMIN_BASE}/wants/${r.id}`} class="form edit-layout">
      <Csrf token={csrf} />
      <div class="edit-layout__main">
        <section class="panel">
          <h2 class="panel__title">内容</h2>
          <Row label="件名" required>
            <input type="text" name="title" value={r.title} maxlength={100} required class="input--wide" />
          </Row>
          <Row label="内容">
            <textarea name="body" rows={8} maxlength={4000}>
              {r.body}
            </textarea>
          </Row>
          <Row label="対応内容" hint="対応した内容や、見送りの理由を書きます。">
            <textarea name="reply" rows={5} maxlength={4000}>
              {r.reply}
            </textarea>
          </Row>
        </section>
      </div>
      <aside class="edit-layout__side">
        <section class="panel">
          <h2 class="panel__title">状態</h2>
          <Row label="状態">
            <select name="status">
              {Object.entries(STATUS).map(([k, label]) => (
                <option value={k} selected={k === r.status}>
                  {label}
                </option>
              ))}
            </select>
          </Row>
          <Row label="優先度">
            <select name="priority">
              {Object.entries(PRIORITY).map(([k, label]) => (
                <option value={k} selected={k === r.priority}>
                  {label}
                </option>
              ))}
            </select>
          </Row>
          <dl class="meta">
            <dt>登録</dt>
            <dd>
              {dateJst(r.created_at)}（{r.created_by || '—'}）
            </dd>
            <dt>更新</dt>
            <dd>{dateJst(r.updated_at)}</dd>
          </dl>
          <div class="form__actions">
            <button type="submit" class="btn btn--primary btn--block">
              保存する
            </button>
          </div>
        </section>
      </aside>
    </form>
  );
});

wants.post('/:id{[0-9]+}', async (c) => {
  const id = Number(c.req.param('id'));
  const b = (await c.req.parseBody()) as Body;
  const title = str(b, 'title', 100);
  const status = str(b, 'status', 20);
  const priority = str(b, 'priority', 10);
  if (!title || !(status in STATUS)) return back(c, `/wants/${id}`, 'notfound');
  await c.env.DB.prepare('UPDATE admin_requests SET title = ?, body = ?, reply = ?, status = ?, priority = ?, updated_at = ? WHERE id = ?')
    .bind(title, str(b, 'body', 4000), str(b, 'reply', 4000), status, priority in PRIORITY ? priority : 'normal', nowIso(), id)
    .run();
  return back(c, `/wants/${id}`, 'saved');
});

wants.post('/:id{[0-9]+}/delete', async (c) => {
  await c.env.DB.prepare('DELETE FROM admin_requests WHERE id = ?').bind(Number(c.req.param('id'))).run();
  return back(c, '/wants', 'deleted');
});
