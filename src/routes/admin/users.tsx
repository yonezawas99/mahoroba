// 会員管理: 一覧（メールアドレス検索）/ 利用停止・再開
import { Hono } from 'hono';
import type { AppEnv } from '../../env';
import { nowIso } from '../../lib/util';
import { Badge, Pager, PostButton, SearchForm, dateJst } from '../../views/admin';
import { PER_PAGE, adminPage, back, beforeOf, likeEscape } from './common';

export const users = new Hono<AppEnv>();

type User = { id: number; email: string; display_name: string; status: 'active' | 'suspended'; email_verified_at: string | null; created_at: string; seller_id: number | null };

users.get('/', async (c) => {
  const q = (c.req.query('q') || '').trim().slice(0, 80);
  const where = ['u.id < ?'];
  const binds: (string | number)[] = [beforeOf(c)];
  if (q) {
    // 前方一致にして email の UNIQUE インデックスを使う
    where.push("u.email LIKE ? ESCAPE '\\'");
    binds.push(`${likeEscape(q)}%`);
  }
  const { results } = await c.env.DB.prepare(
    `SELECT u.id, u.email, u.display_name, u.status, u.email_verified_at, u.created_at, s.id AS seller_id
       FROM users u LEFT JOIN sellers s ON s.user_id = u.id WHERE ${where.join(' AND ')} ORDER BY u.id DESC LIMIT ?`
  )
    .bind(...binds, PER_PAGE + 1)
    .all<User>();
  const rows = results.slice(0, PER_PAGE);
  const csrf = c.get('session').csrf_token;
  return adminPage(
    c,
    '会員',
    <>
      <div class="list-tools">
        <SearchForm action="/users" q={q} placeholder="メールアドレス（前方一致）" />
      </div>
      <table class="table table--list">
        <thead>
          <tr>
            <th>メールアドレス</th>
            <th>表示名</th>
            <th>出品者</th>
            <th>メール確認</th>
            <th>状態</th>
            <th>登録日</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr>
              <td class="col-title">
                <span class="row-title">{r.email}</span>
                <div class="row-actions">
                  {r.status === 'active' ? (
                    <PostButton action={`/users/${r.id}/status`} csrf={csrf} label="利用停止にする" kind="link-danger" fields={{ status: 'suspended' }} confirm={`${r.email} を利用停止にします。よろしいですか？`} />
                  ) : (
                    <PostButton action={`/users/${r.id}/status`} csrf={csrf} label="利用停止を解除" kind="link" fields={{ status: 'active' }} />
                  )}
                </div>
              </td>
              <td data-label="表示名">{r.display_name}</td>
              <td data-label="出品者">{r.seller_id ? '登録済み' : '—'}</td>
              <td data-label="メール確認">{r.email_verified_at ? '確認済み' : '未確認'}</td>
              <td data-label="状態">
                <Badge kind={r.status}>{r.status === 'active' ? '有効' : '利用停止'}</Badge>
              </td>
              <td data-label="登録日">{dateJst(r.created_at)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {rows.length === 0 && <p class="empty">{q ? '該当する会員はいません。' : '会員はまだいません（会員登録機能の公開後に表示されます）。'}</p>}
      <Pager nextHref={results.length > PER_PAGE ? `/users?before=${rows[rows.length - 1].id}${q ? `&q=${encodeURIComponent(q)}` : ''}` : null} />
    </>
  );
});

users.post('/:id{[0-9]+}/status', async (c) => {
  const body = await c.req.parseBody();
  const status = body.status === 'suspended' ? 'suspended' : 'active';
  await c.env.DB.prepare('UPDATE users SET status = ?, updated_at = ? WHERE id = ?').bind(status, nowIso(), Number(c.req.param('id'))).run();
  return back(c, '/users', 'saved');
});
