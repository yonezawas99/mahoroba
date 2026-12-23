// 会員管理: 一覧（絞り込み・検索）/ 詳細（活動の記録・運営とのメッセージ）/ 利用停止と解除 / 強制ログアウト / 運営メモ
import { Hono } from 'hono';
import type { AppEnv } from '../../env';
import { cfg } from '../../env';
import { ADMIN_BASE } from '../../lib/auth';
import { REQUEST_STATUS, yen } from '../../lib/market';
import { issueToken } from '../../lib/member';
import { cleanBody } from '../../lib/messages';
import { logAdmin, notify } from '../../lib/notify';
import { sendMail } from '../../lib/ses';
import { nowIso } from '../../lib/util';
import { Badge, Csrf, MessageLog, Pager, PostButton, Row, SearchForm, Tabs, dateJst } from '../../views/admin';
import type { Body, C } from './common';
import { PER_PAGE, adminPage, adminThread, back, beforeOf, flag, likeEscape, str } from './common';

export const users = new Hono<AppEnv>();

type User = {
  id: number;
  email: string;
  display_name: string;
  status: 'active' | 'suspended';
  email_verified_at: string | null;
  suspended_reason: string;
  suspended_at: string | null;
  admin_note: string;
  last_login_at: string | null;
  mail_notify: number;
  deleted_at: string | null;
  support_pending: number;
  created_at: string;
};

const FILTERS: Record<string, { label: string; where: string }> = {
  active: { label: '有効', where: "u.status = 'active'" },
  suspended: { label: '利用停止', where: "u.status = 'suspended' AND u.deleted_at IS NULL" },
  unverified: { label: 'メール未確認', where: 'u.email_verified_at IS NULL AND u.deleted_at IS NULL' },
  sellers: { label: '出品者', where: 's.id IS NOT NULL' },
  support: { label: '運営あて未返信', where: 'u.support_pending = 1' },
  left: { label: '退会', where: 'u.deleted_at IS NOT NULL' },
};

const statusBadge = (u: Pick<User, 'status' | 'deleted_at'>) => (u.deleted_at ? <Badge kind="muted">退会</Badge> : <Badge kind={u.status}>{u.status === 'active' ? '有効' : '利用停止'}</Badge>);

users.get('/', async (c) => {
  const q = (c.req.query('q') || '').trim().slice(0, 80);
  const filter = c.req.query('filter') || '';
  // WHERE は固定の断片だけを組み合わせる。値はすべて bind で渡す
  const where = ['u.id < ?'];
  const binds: (string | number)[] = [beforeOf(c)];
  if (filter in FILTERS) where.push(FILTERS[filter].where);
  if (q) {
    where.push("(u.email LIKE ? ESCAPE '\\' OR u.display_name LIKE ? ESCAPE '\\')");
    binds.push(`${likeEscape(q)}%`, `%${likeEscape(q)}%`);
  }
  const db = c.env.DB;
  const [list, n] = await db.batch([
    db
      .prepare(
        `SELECT u.id, u.email, u.display_name, u.status, u.email_verified_at, u.last_login_at, u.deleted_at, u.support_pending, u.created_at, s.id AS seller_id, s.name AS seller_name,
                (SELECT COUNT(*) FROM purchase_requests r WHERE r.buyer_id = u.id) AS requests
           FROM users u LEFT JOIN sellers s ON s.user_id = u.id WHERE ${where.join(' AND ')} ORDER BY u.id DESC LIMIT ?`
      )
      .bind(...binds, PER_PAGE + 1),
    db.prepare(
      `SELECT COUNT(*) AS total, COALESCE(SUM(status = 'active'), 0) AS active, COALESCE(SUM(status = 'suspended' AND deleted_at IS NULL), 0) AS suspended,
              COALESCE(SUM(email_verified_at IS NULL AND deleted_at IS NULL), 0) AS unverified, COALESCE(SUM(support_pending), 0) AS support, COALESCE(SUM(deleted_at IS NOT NULL), 0) AS "left",
              (SELECT COUNT(*) FROM sellers WHERE user_id IS NOT NULL) AS sellers FROM users`
    ),
  ]);
  const all = list.results as (User & { seller_id: number | null; seller_name: string | null; requests: number })[];
  const rows = all.slice(0, PER_PAGE);
  const counts = (n.results as Record<string, number>[])[0] || {};
  const qs = (extra: Record<string, string | number>) => {
    const p = new URLSearchParams();
    if (filter in FILTERS) p.set('filter', filter);
    if (q) p.set('q', q);
    for (const [k, v] of Object.entries(extra)) p.set(k, String(v));
    const t = p.toString();
    return t ? `?${t}` : '';
  };
  return adminPage(
    c,
    '会員',
    <>
      <div class="list-tools">
        <Tabs items={[{ href: '/users', label: 'すべて', count: counts.total || 0, current: !(filter in FILTERS) }, ...Object.entries(FILTERS).map(([k, f]) => ({ href: `/users?filter=${k}`, label: f.label, count: counts[k] || 0, current: filter === k }))]} />
        <SearchForm action="/users" q={q} placeholder="メールアドレス（前方一致）・表示名" hidden={filter in FILTERS ? { filter } : undefined} />
      </div>
      <table class="table table--list">
        <thead>
          <tr>
            <th>メールアドレス</th>
            <th>表示名</th>
            <th>出品者</th>
            <th class="col-num">購入希望</th>
            <th>メール確認</th>
            <th>状態</th>
            <th>最終ログイン</th>
            <th>登録日</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr>
              <td class="col-title">
                <a class="row-title" href={`${ADMIN_BASE}/users/${r.id}`}>
                  {r.deleted_at ? `（退会）#${r.id}` : r.email}
                </a>
                {!!r.support_pending && <Badge kind="pending">未返信</Badge>}
                <div class="row-actions">
                  <a href={`${ADMIN_BASE}/users/${r.id}`}>詳細</a>
                  {!r.deleted_at && <a href={`${ADMIN_BASE}/users/${r.id}#message`}>メッセージを送る</a>}
                </div>
              </td>
              <td data-label="表示名">{r.display_name}</td>
              <td data-label="出品者">{r.seller_id ? <a href={`${ADMIN_BASE}/sellers/${r.seller_id}`}>{r.seller_name}</a> : '—'}</td>
              <td class="col-num" data-label="購入希望">
                {r.requests}
              </td>
              <td data-label="メール確認">{r.email_verified_at ? '確認済み' : '未確認'}</td>
              <td data-label="状態">{statusBadge(r)}</td>
              <td data-label="最終ログイン">{dateJst(r.last_login_at)}</td>
              <td data-label="登録日">{dateJst(r.created_at)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {rows.length === 0 && <p class="empty">該当する会員はいません。</p>}
      <Pager nextHref={all.length > PER_PAGE ? `/users${qs({ before: rows[rows.length - 1].id })}` : null} />
    </>
  );
});

const find = (db: D1Database, id: number) => db.prepare('SELECT * FROM users WHERE id = ?').bind(id).first<User>();
const idOf = (c: C) => Number(c.req.param('id'));

users.get('/:id{[0-9]+}', async (c) => {
  const id = idOf(c);
  const db = c.env.DB;
  const u = await find(db, id);
  if (!u) return back(c, '/users', 'notfound');
  const [sellerQ, countQ, reqQ, loginQ, logQ, reportQ] = await db.batch([
    db.prepare("SELECT s.id, s.name, s.status, (SELECT COUNT(*) FROM listings l WHERE l.seller_id = s.id) AS listings, (SELECT COUNT(*) FROM listings l WHERE l.seller_id = s.id AND l.status = 'published') AS published FROM sellers s WHERE s.user_id = ?").bind(id),
    db
      .prepare(
        `SELECT (SELECT COUNT(*) FROM purchase_requests WHERE buyer_id = ?) AS requests, (SELECT COUNT(*) FROM favorites WHERE user_id = ?) AS favorites,
                (SELECT COUNT(*) FROM reports WHERE reporter_id = ?) AS reports, (SELECT COUNT(*) FROM messages WHERE author_user_id = ?) AS messages,
                (SELECT COUNT(*) FROM user_sessions WHERE user_id = ? AND expires_at > ?) AS sessions`
      )
      .bind(id, id, id, id, id, nowIso()),
    db.prepare('SELECT r.id, r.status, r.created_at, l.title, COALESCE(o.price, l.price) AS price, s.name AS seller_name FROM purchase_requests r JOIN listings l ON l.id = r.listing_id JOIN sellers s ON s.id = r.seller_id LEFT JOIN offers o ON o.id = r.offer_id WHERE r.buyer_id = ? ORDER BY r.id DESC LIMIT 10').bind(id),
    db.prepare('SELECT ip, success, created_at FROM login_attempts WHERE username = ? ORDER BY id DESC LIMIT 10').bind(`m:${u.email}`.slice(0, 64)),
    db.prepare("SELECT g.action, g.detail, g.created_at, COALESCE(NULLIF(a.display_name, ''), a.username) AS admin_name FROM admin_logs g LEFT JOIN admin_users a ON a.id = g.admin_id WHERE g.target_type = 'user' AND g.target_id = ? ORDER BY g.id DESC LIMIT 20").bind(id),
    db.prepare("SELECT id, reason, status, created_at FROM reports WHERE target_type = 'user' AND target_id = ? ORDER BY id DESC LIMIT 10").bind(id),
  ]);
  const seller = (sellerQ.results as { id: number; name: string; status: string; listings: number; published: number }[])[0];
  const n = (countQ.results as Record<string, number>[])[0] || {};
  const requests = reqQ.results as { id: number; status: string; created_at: string; title: string; price: number; seller_name: string }[];
  const logins = loginQ.results as { ip: string; success: number; created_at: string }[];
  const logs = logQ.results as { action: string; detail: string; created_at: string; admin_name: string | null }[];
  const reports = reportQ.results as { id: number; reason: string; status: string; created_at: string }[];
  const msgs = await adminThread(db, { userId: id });
  const csrf = c.get('session').csrf_token;
  const conf = cfg(c.env);
  const gone = !!u.deleted_at;
  return adminPage(
    c,
    gone ? `会員 #${u.id}（退会）` : `会員: ${u.display_name || u.email}`,
    <div class="edit-layout">
      <div class="edit-layout__main">
        <section class="panel">
          <h2 class="panel__title">基本情報</h2>
          <dl class="detail">
            <dt>会員 ID</dt>
            <dd>{u.id}</dd>
            <dt>メールアドレス</dt>
            <dd>
              {gone ? '（退会のため削除済み）' : u.email} {!gone && (u.email_verified_at ? <Badge kind="ok">確認済み</Badge> : <Badge kind="ng">未確認</Badge>)}
            </dd>
            <dt>表示名</dt>
            <dd>{u.display_name}</dd>
            <dt>出品者</dt>
            <dd>
              {seller ? (
                <>
                  <a href={`${ADMIN_BASE}/sellers/${seller.id}`}>{seller.name}</a>（出品 {seller.listings} 件・公開中 {seller.published} 件）{seller.status !== 'active' && <Badge kind="suspended">利用停止</Badge>}{' '}
                  <a href={`${ADMIN_BASE}/listings?seller=${seller.id}`}>出品を見る</a>
                </>
              ) : (
                '登録なし'
              )}
            </dd>
            <dt>登録日時</dt>
            <dd>{dateJst(u.created_at)}</dd>
            <dt>最終ログイン</dt>
            <dd>
              {dateJst(u.last_login_at)}（ログイン中の端末: {n.sessions || 0}）
            </dd>
            <dt>メール通知</dt>
            <dd>{u.mail_notify ? '受け取る' : '受け取らない'}</dd>
          </dl>
          <div class="stat-grid stat-grid--sm">
            {[
              { label: '購入希望', value: n.requests },
              { label: 'お気に入り', value: n.favorites },
              { label: '送信メッセージ', value: n.messages },
              { label: '通報した件数', value: n.reports },
              { label: '通報された件数', value: reports.length },
            ].map((s) => (
              <div class="stat">
                <span class="stat__value">{s.value || 0}</span>
                <span class="stat__label">{s.label}</span>
              </div>
            ))}
          </div>
        </section>

        <section class="panel" id="message">
          <h2 class="panel__title">運営とのメッセージ{!!u.support_pending && <Badge kind="pending">未返信</Badge>}</h2>
          <MessageLog msgs={msgs} names={{ user: u.display_name || '会員', admin: `${conf.siteName} 運営` }} />
          {!gone && (
            <form method="post" action={`${ADMIN_BASE}/users/${u.id}/message`} class="form">
              <Csrf token={csrf} />
              <Row label="メッセージを送る" hint="会員の「メッセージ > 運営」に届きます。通知も届きます。">
                <textarea name="body" rows={5} maxlength={2000} required></textarea>
              </Row>
              <label class="check">
                <input type="checkbox" name="mail" value="1" checked />
                メールでも知らせる（会員が通知メールを止めていても送る）
              </label>
              <div class="form__actions">
                <button type="submit" class="btn btn--primary">
                  送信する
                </button>
                {!!u.support_pending && <PostButton action={`/users/${u.id}/support-done`} csrf={csrf} label="返信不要にする" kind="outline" />}
              </div>
            </form>
          )}
        </section>

        <section class="panel">
          <h2 class="panel__title">購入希望（新しい順に 10 件）</h2>
          {requests.length ? (
            <table class="table">
              <thead>
                <tr>
                  <th>出品</th>
                  <th>出品者</th>
                  <th class="col-num">価格</th>
                  <th>状態</th>
                  <th>申込日</th>
                </tr>
              </thead>
              <tbody>
                {requests.map((r) => (
                  <tr>
                    <td>
                      <a href={`${ADMIN_BASE}/requests/${r.id}`}>{r.title}</a>
                    </td>
                    <td>{r.seller_name}</td>
                    <td class="col-num">{yen(r.price)}</td>
                    <td>
                      <Badge kind={r.status}>{REQUEST_STATUS[r.status] || r.status}</Badge>
                    </td>
                    <td>{dateJst(r.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p class="empty">購入希望はありません。</p>
          )}
        </section>

        {reports.length > 0 && (
          <section class="panel">
            <h2 class="panel__title">この会員への通報</h2>
            <ul class="plain-list">
              {reports.map((r) => (
                <li>
                  <a href={`${ADMIN_BASE}/reports/${r.id}`}>{r.reason}</a>（{dateJst(r.created_at)}）
                </li>
              ))}
            </ul>
          </section>
        )}

        <section class="panel">
          <h2 class="panel__title">ログインの記録（直近 24 時間・10 件まで）</h2>
          {logins.length ? (
            <table class="table">
              <tbody>
                {logins.map((l) => (
                  <tr>
                    <td>{dateJst(l.created_at)}</td>
                    <td>{l.success ? <Badge kind="ok">成功</Badge> : <Badge kind="ng">失敗</Badge>}</td>
                    <td>{l.ip}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p class="empty">記録はありません。</p>
          )}
        </section>

        <section class="panel">
          <h2 class="panel__title">運営の操作履歴</h2>
          {logs.length ? (
            <table class="table">
              <tbody>
                {logs.map((l) => (
                  <tr>
                    <td>{dateJst(l.created_at)}</td>
                    <td>{l.action}</td>
                    <td>{l.detail}</td>
                    <td>{l.admin_name || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p class="empty">記録はありません。</p>
          )}
        </section>
      </div>

      <aside class="edit-layout__side">
        <section class="panel">
          <h2 class="panel__title">状態</h2>
          <p>{statusBadge(u)}</p>
          {u.status === 'suspended' && (
            <dl class="meta">
              <dt>理由</dt>
              <dd>{u.suspended_reason || '—'}</dd>
              <dt>日時</dt>
              <dd>{dateJst(u.suspended_at)}</dd>
            </dl>
          )}
          {!gone && u.status === 'active' && (
            <form method="post" action={`${ADMIN_BASE}/users/${u.id}/ban`} class="form" data-confirm={`${u.email} を利用停止にします。よろしいですか？`}>
              <Csrf token={csrf} />
              <Row label="利用停止の理由" required hint="本人に伝える内容です。ログインできなくなり、ログイン中の端末もすべて切れます。">
                <textarea name="reason" rows={3} maxlength={300} required></textarea>
              </Row>
              {seller && (
                <label class="check">
                  <input type="checkbox" name="with_seller" value="1" checked />
                  出品者としても停止する（出品が非公開になります）
                </label>
              )}
              <label class="check">
                <input type="checkbox" name="mail" value="1" checked />
                本人にメールで知らせる
              </label>
              <div class="form__actions">
                <button type="submit" class="btn btn--danger btn--block">
                  利用停止にする
                </button>
              </div>
            </form>
          )}
          {!gone && u.status === 'suspended' && (
            <form method="post" action={`${ADMIN_BASE}/users/${u.id}/unban`} class="form">
              <Csrf token={csrf} />
              {seller && seller.status !== 'active' && (
                <label class="check">
                  <input type="checkbox" name="with_seller" value="1" checked />
                  出品者としての停止も解除する
                </label>
              )}
              <label class="check">
                <input type="checkbox" name="mail" value="1" checked />
                本人にメールで知らせる
              </label>
              <div class="form__actions">
                <button type="submit" class="btn btn--primary btn--block">
                  利用停止を解除する
                </button>
              </div>
            </form>
          )}
        </section>

        {!gone && (
          <section class="panel">
            <h2 class="panel__title">その他の操作</h2>
            <div class="stack">
              <PostButton action={`/users/${u.id}/logout`} csrf={csrf} label="すべての端末からログアウトさせる" kind="outline" confirm="この会員をすべての端末からログアウトさせます。よろしいですか？" />
              {!u.email_verified_at && <PostButton action={`/users/${u.id}/verify-mail`} csrf={csrf} label="確認メールを送り直す" kind="outline" />}
              {!u.email_verified_at && <PostButton action={`/users/${u.id}/verify`} csrf={csrf} label="メール確認済みにする" kind="outline" confirm="本人のメールアドレスであることを確認できている場合だけ実行してください。" />}
            </div>
          </section>
        )}

        <form method="post" action={`${ADMIN_BASE}/users/${u.id}/note`} class="form panel">
          <Csrf token={csrf} />
          <h2 class="panel__title">運営メモ</h2>
          <textarea name="admin_note" rows={6} maxlength={2000}>
            {u.admin_note}
          </textarea>
          <p class="hint">運営内の記録です。会員には表示されません。</p>
          <div class="form__actions">
            <button type="submit" class="btn btn--outline btn--block">
              メモを保存
            </button>
          </div>
        </form>
      </aside>
    </div>
  );
});

users.post('/:id{[0-9]+}/ban', async (c) => {
  const id = idOf(c);
  const db = c.env.DB;
  const u = await find(db, id);
  if (!u || u.deleted_at) return back(c, '/users', 'notfound');
  const b = (await c.req.parseBody()) as Body;
  const reason = str(b, 'reason', 300);
  if (!reason) return back(c, `/users/${id}`, 'reason');
  const now = nowIso();
  const withSeller = flag(b, 'with_seller');
  await db.batch([
    db.prepare("UPDATE users SET status = 'suspended', suspended_reason = ?, suspended_at = ?, updated_at = ? WHERE id = ?").bind(reason, now, now, id),
    db.prepare('DELETE FROM user_sessions WHERE user_id = ?').bind(id),
    ...(withSeller ? [db.prepare("UPDATE sellers SET status = 'suspended', suspended_reason = ?, updated_at = ? WHERE user_id = ?").bind(reason, now, id)] : []),
  ]);
  await logAdmin(c, '利用停止', 'user', id, `${reason}${withSeller ? '（出品者も停止）' : ''}`);
  if (flag(b, 'mail')) {
    const conf = cfg(c.env);
    c.executionCtx.waitUntil(
      sendMail(c.env, { to: [u.email], subject: `【${conf.siteName}】アカウントのご利用停止について`, text: `${u.display_name || '会員'} 様\n\n${conf.siteName} 運営です。\n利用規約・ガイドラインにもとづき、アカウントのご利用を停止しました。\n\n理由: ${reason}\n\nお心当たりがない場合や、ご不明な点がある場合は、お問い合わせフォームからご連絡ください。\n${conf.siteUrl}/contact` })
    );
  }
  return back(c, `/users/${id}`, 'banned');
});

users.post('/:id{[0-9]+}/unban', async (c) => {
  const id = idOf(c);
  const db = c.env.DB;
  const u = await find(db, id);
  if (!u || u.deleted_at) return back(c, '/users', 'notfound');
  const b = (await c.req.parseBody()) as Body;
  const now = nowIso();
  const withSeller = flag(b, 'with_seller');
  await db.batch([
    db.prepare("UPDATE users SET status = 'active', suspended_reason = '', suspended_at = NULL, updated_at = ? WHERE id = ?").bind(now, id),
    ...(withSeller ? [db.prepare("UPDATE sellers SET status = 'active', suspended_reason = '', updated_at = ? WHERE user_id = ?").bind(now, id)] : []),
  ]);
  await logAdmin(c, '利用停止を解除', 'user', id, withSeller ? '出品者も解除' : '');
  await notify(c, id, { kind: 'admin', title: 'アカウントのご利用を再開しました', body: 'ご利用の停止を解除しました。ふたたびログインしてご利用いただけます。', link: '/account' }, { mail: !!flag(b, 'mail'), force: true });
  return back(c, `/users/${id}`, 'unbanned');
});

users.post('/:id{[0-9]+}/logout', async (c) => {
  const id = idOf(c);
  await c.env.DB.prepare('DELETE FROM user_sessions WHERE user_id = ?').bind(id).run();
  await logAdmin(c, '強制ログアウト', 'user', id);
  return back(c, `/users/${id}`, 'loggedout');
});

users.post('/:id{[0-9]+}/verify', async (c) => {
  const id = idOf(c);
  await c.env.DB.prepare('UPDATE users SET email_verified_at = COALESCE(email_verified_at, ?), updated_at = ? WHERE id = ? AND deleted_at IS NULL').bind(nowIso(), nowIso(), id).run();
  await logAdmin(c, 'メール確認済みにした', 'user', id);
  return back(c, `/users/${id}`, 'saved');
});

users.post('/:id{[0-9]+}/verify-mail', async (c) => {
  const id = idOf(c);
  const u = await find(c.env.DB, id);
  if (!u || u.deleted_at) return back(c, '/users', 'notfound');
  if (!u.email_verified_at) {
    const conf = cfg(c.env);
    const token = await issueToken(c.env.DB, id, 'verify', 60 * 24);
    c.executionCtx.waitUntil(sendMail(c.env, { to: [u.email], subject: `【${conf.siteName}】メールアドレスの確認`, text: `下のリンクを開いて、メールアドレスの確認を完了してください（24 時間有効）。\n\n${conf.siteUrl}/verify?token=${token}\n\nお心当たりがない場合は、このメールを破棄してください。` }));
    await logAdmin(c, '確認メールを再送', 'user', id);
  }
  return back(c, `/users/${id}`, 'sent');
});

users.post('/:id{[0-9]+}/note', async (c) => {
  const id = idOf(c);
  await c.env.DB.prepare('UPDATE users SET admin_note = ?, updated_at = ? WHERE id = ?').bind(str((await c.req.parseBody()) as Body, 'admin_note', 2000), nowIso(), id).run();
  return back(c, `/users/${id}`, 'saved');
});

// 運営 → 会員へのメッセージ
users.post('/:id{[0-9]+}/message', async (c) => {
  const id = idOf(c);
  const db = c.env.DB;
  const u = await find(db, id);
  if (!u || u.deleted_at) return back(c, '/users', 'notfound');
  const b = (await c.req.parseBody()) as Body;
  const body = cleanBody(b.body);
  if (!body) return back(c, `/users/${id}`, 'empty');
  await db.batch([
    db.prepare("INSERT INTO messages (user_id, sender, author_admin_id, body) VALUES (?, 'admin', ?, ?)").bind(id, c.get('user').id, body),
    db.prepare('UPDATE users SET support_pending = 0 WHERE id = ?').bind(id),
  ]);
  await logAdmin(c, 'メッセージを送信', 'user', id, body.slice(0, 80));
  await notify(c, id, { kind: 'admin', title: '運営からメッセージが届きました', body: body.slice(0, 200), link: '/messages/support' }, { mail: !!flag(b, 'mail'), force: true });
  return back(c, `/users/${id}`, 'sent');
});

users.post('/:id{[0-9]+}/support-done', async (c) => {
  const id = idOf(c);
  await c.env.DB.prepare('UPDATE users SET support_pending = 0 WHERE id = ?').bind(id).run();
  return back(c, `/users/${id}`, 'saved');
});
