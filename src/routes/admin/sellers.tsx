// 出品者管理: 一覧 / 追加 / 編集（利用停止・注目の出品者）/ 削除
import { Hono } from 'hono';
import { purgeListingPages } from '../site';
import type { AppEnv } from '../../env';
import { cfg } from '../../env';
import { ADMIN_BASE } from '../../lib/auth';
import { imageUrl, THEMES, themeOf } from '../../lib/market';
import { logAdmin, notify } from '../../lib/notify';
import { nowIso } from '../../lib/util';
import { Badge, Csrf, Pager, PostButton, Row, SearchForm, Tabs, Thumb, dateJst } from '../../views/admin';
import type { Body, C } from './common';
import { PER_PAGE, adminPage, back, beforeOf, flag, int, likeEscape, str, uploadIfAny } from './common';

export const sellers = new Hono<AppEnv>();

type Seller = { id: number; user_id: number | null; name: string; reading: string; specialty: string; bio: string; avatar_key: string | null; status: 'active' | 'suspended'; is_featured: number; featured_order: number; is_demo: number; is_managed: number; theme: string; suspended_reason: string; admin_note: string; listing_limit: number; daily_limit: number; listing_blocked: number; listing_blocked_reason: string; created_at: string };

sellers.get('/', async (c) => {
  const q = (c.req.query('q') || '').trim().slice(0, 80);
  const where = ['s.id < ?'];
  const binds: (string | number)[] = [beforeOf(c)];
  if (q) {
    where.push("s.name LIKE ? ESCAPE '\\'");
    binds.push(`%${likeEscape(q)}%`);
  }
  const kind = c.req.query('kind') === 'managed' ? 'managed' : c.req.query('kind') === 'member' ? 'member' : '';
  if (kind) where.push(kind === 'managed' ? 's.is_managed = 1' : 's.is_managed = 0');
  const { results } = await c.env.DB.prepare(
    `SELECT s.*, u.email AS user_email, (SELECT COUNT(*) FROM listings l WHERE l.seller_id = s.id) AS listing_count, (SELECT COUNT(*) FROM purchase_requests r WHERE r.seller_id = s.id) AS request_count
       FROM sellers s LEFT JOIN users u ON u.id = s.user_id WHERE ${where.join(' AND ')} ORDER BY s.id DESC LIMIT ?`
  )
    .bind(...binds, PER_PAGE + 1)
    .all<Seller & { user_email: string | null; listing_count: number; request_count: number }>();
  const rows = results.slice(0, PER_PAGE);
  const conf = cfg(c.env);
  const csrf = c.get('session').csrf_token;
  return adminPage(
    c,
    '出品者',
    <>
      <div class="list-tools">
        <Tabs
          items={[
            { href: '/sellers', label: 'すべて', current: !kind },
            { href: '/sellers?kind=managed', label: '運営代行', current: kind === 'managed' },
            { href: '/sellers?kind=member', label: '会員の出品者', current: kind === 'member' },
          ]}
        />
        <SearchForm action="/sellers" q={q} placeholder="出品者名で検索" hidden={kind ? { kind } : undefined} />
      </div>
      <table class="table table--list">
        <thead>
          <tr>
            <th class="col-thumb"></th>
            <th>出品者名</th>
            <th>専門分野</th>
            <th>会員</th>
            <th class="col-num">出品数</th>
            <th class="col-num">購入希望</th>
            <th>状態</th>
            <th>登録日</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr>
              <td class="col-thumb">
                <Thumb src={imageUrl(conf, r.avatar_key)} />
              </td>
              <td class="col-title">
                <a class="row-title" href={`${ADMIN_BASE}/sellers/${r.id}`}>
                  {r.name}
                </a>
                {!!r.is_featured && <Badge kind="featured">注目</Badge>}
                {!!r.is_managed && <Badge kind="managed">運営代行</Badge>}
                <div class="row-actions">
                  <a href={`${ADMIN_BASE}/sellers/${r.id}`}>編集</a>
                  <a href={`${ADMIN_BASE}/listings?seller=${r.id}`}>出品を見る</a>
                  <a href={`/sellers/${r.id}`} target="_blank" rel="noopener">
                    表示
                  </a>
                  <PostButton action={`/sellers/${r.id}/delete`} csrf={csrf} label="削除" kind="link-danger" confirm={`「${r.name}」を削除します。よろしいですか？`} />
                </div>
              </td>
              <td data-label="専門分野">{r.specialty}</td>
              <td data-label="会員">{r.user_id ? <a href={`${ADMIN_BASE}/users/${r.user_id}`}>{r.user_email}</a> : '—'}</td>
              <td class="col-num" data-label="出品数">
                {r.listing_count}
              </td>
              <td class="col-num" data-label="購入希望">
                {r.request_count}
              </td>
              <td data-label="状態">
                <Badge kind={r.status}>{r.status === 'active' ? '有効' : '利用停止'}</Badge>
              </td>
              <td data-label="登録日">{dateJst(r.created_at)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {rows.length === 0 && <p class="empty">該当する出品者はいません。</p>}
      <Pager nextHref={results.length > PER_PAGE ? `/sellers?before=${rows[rows.length - 1].id}${q ? `&q=${encodeURIComponent(q)}` : ''}${kind ? `&kind=${kind}` : ''}` : null} />
    </>,
    { action: { href: '/sellers/new', label: '新規追加' } }
  );
});

type Values = Pick<Seller, 'name' | 'reading' | 'specialty' | 'bio' | 'avatar_key' | 'status' | 'is_featured' | 'featured_order' | 'is_managed' | 'theme' | 'suspended_reason' | 'admin_note' | 'listing_limit' | 'daily_limit' | 'listing_blocked' | 'listing_blocked_reason'>;
type Stats = { id: number; user_id: number | null; user_email: string | null; listings: number; published: number; recent: number; requests: number; open_requests: number; favorites: number; created_at: string };
const BLANK: Values = { name: '', reading: '', specialty: '', bio: '', avatar_key: null, status: 'active', is_featured: 0, featured_order: 0, is_managed: 1, theme: 'fuji', suspended_reason: '', admin_note: '', listing_limit: 50, daily_limit: 10, listing_blocked: 0, listing_blocked_reason: '' };

const formPage = (c: C, title: string, action: string, v: Values, errors?: string[], stats?: Stats) =>
  adminPage(
    c,
    title,
    <form method="post" action={`${ADMIN_BASE}${action}`} enctype="multipart/form-data" class="form edit-layout">
      <Csrf token={c.get('session').csrf_token} />
      <div class="edit-layout__main">
        <section class="panel">
          <h2 class="panel__title">プロフィール</h2>
          <Row label="出品者名" required>
            <input type="text" name="name" value={v.name} maxlength={40} required class="input--wide" />
          </Row>
          <Row label="読みがな">
            <input type="text" name="reading" value={v.reading} maxlength={40} />
          </Row>
          <Row label="専門分野" hint="カードに表示する短い文（例: タロット・西洋占星術）">
            <input type="text" name="specialty" value={v.specialty} maxlength={40} />
          </Row>
          <Row label="自己紹介">
            <textarea name="bio" rows={6} maxlength={2000}>
              {v.bio}
            </textarea>
          </Row>
          <Row label="プロフィール画像" hint="JPEG / PNG / GIF / WebP・10MB まで。">
            {imageUrl(cfg(c.env), v.avatar_key) && <img class="preview preview--round" src={imageUrl(cfg(c.env), v.avatar_key)!} alt="" />}
            <input type="file" name="avatar" accept="image/jpeg,image/png,image/gif,image/webp" />
          </Row>
        </section>
      </div>
      <aside class="edit-layout__side">
        <section class="panel">
          <h2 class="panel__title">状態</h2>
          <Row label="状態" hint="利用停止にすると、この出品者の出品は公開ページに出なくなります。">
            <select name="status">
              <option value="active" selected={v.status === 'active'}>
                有効
              </option>
              <option value="suspended" selected={v.status === 'suspended'}>
                利用停止
              </option>
            </select>
          </Row>
          <Row label="利用停止の理由" hint="利用停止にするときは必ず書きます。会員の出品者には、この内容を通知とメールで伝えます。">
            <textarea name="suspended_reason" rows={3} maxlength={300}>
              {v.suspended_reason}
            </textarea>
          </Row>
          <div class="form__actions">
            <button type="submit" class="btn btn--primary btn--block">
              保存する
            </button>
          </div>
        </section>
        {stats && (
          <section class="panel">
            <h2 class="panel__title">データ</h2>
            <dl class="meta">
              <dt>会員</dt>
              <dd>{stats.user_id ? <a href={`${ADMIN_BASE}/users/${stats.user_id}`}>{stats.user_email}</a> : '運営が作成（会員なし）'}</dd>
              <dt>出品</dt>
              <dd>
                <a href={`${ADMIN_BASE}/listings?seller=${stats.id}`}>{stats.listings} 件</a>（公開中 {stats.published}・24 時間以内の出品 {stats.recent}）
              </dd>
              <dt>購入希望</dt>
              <dd>
                <a href={`${ADMIN_BASE}/requests?seller=${stats.id}`}>{stats.requests} 件</a>（対応中 {stats.open_requests}）
              </dd>
              <dt>お気に入り</dt>
              <dd>{stats.favorites} 件</dd>
              <dt>登録</dt>
              <dd>{dateJst(stats.created_at)}</dd>
            </dl>
          </section>
        )}
        <section class="panel">
          <h2 class="panel__title">出品の制限</h2>
          <label class="check">
            <input type="checkbox" name="listing_blocked" value="1" checked={!!v.listing_blocked} />
            新しい出品を止める
          </label>
          <p class="hint">公開中の出品はそのまま残り、新しい出品と下書きの公開ができなくなります。</p>
          <Row label="止める理由" hint="止めるときは必ず書きます。出品者に通知とメールで伝えます。">
            <textarea name="listing_blocked_reason" rows={2} maxlength={300}>
              {v.listing_blocked_reason}
            </textarea>
          </Row>
          <Row label="出品数の上限" hint="下書きを含む合計。">
            <input type="text" inputmode="numeric" name="listing_limit" value={v.listing_limit} class="input--num" />
          </Row>
          <Row label="24 時間に出品できる件数">
            <input type="text" inputmode="numeric" name="daily_limit" value={v.daily_limit} class="input--num" />
          </Row>
          {stats && stats.published > 0 && (
            <>
              <Row label="出品の一括停止" hint="この出品者の公開中・出品停止の出品を、すべて「公開停止」にします。理由は出品者に伝えます。">
                <textarea name="bulk_reason" rows={2} maxlength={300}></textarea>
              </Row>
              <button type="submit" class="btn btn--danger btn--block" formaction={`${ADMIN_BASE}/sellers/${stats.id}/stop-listings`} formnovalidate data-confirm="この出品者の出品をすべて公開停止にします。よろしいですか？">
                出品をすべて公開停止にする
              </button>
            </>
          )}
        </section>
        <section class="panel">
          <h2 class="panel__title">運用</h2>
          <label class="check">
            <input type="checkbox" name="is_managed" value="1" checked={!!v.is_managed} />
            運営が代行する
          </label>
          <p class="hint">この出品者への購入希望は、運営が対応します（通知メールが管理者に届きます）。</p>
          <Row label="色" hint="出品者ページやカードの差し色になります。">
            <select name="theme">
              {Object.entries(THEMES).map(([k, label]) => (
                <option value={k} selected={themeOf(v.theme) === k}>
                  {label}
                </option>
              ))}
            </select>
          </Row>
        </section>
        <section class="panel">
          <h2 class="panel__title">トップページ</h2>
          <label class="check">
            <input type="checkbox" name="is_featured" value="1" checked={!!v.is_featured} />
            「注目の出品者」に表示する
          </label>
          <Row label="表示順" hint="小さい数字が先に表示されます。">
            <input type="text" inputmode="numeric" name="featured_order" value={v.featured_order} class="input--num" />
          </Row>
        </section>
        <section class="panel">
          <h2 class="panel__title">運営メモ</h2>
          <textarea name="admin_note" rows={5} maxlength={2000}>
            {v.admin_note}
          </textarea>
          <p class="hint">運営内の記録です。公開されません。</p>
        </section>
      </aside>
    </form>,
    { errors, status: errors ? 400 : 200 }
  );

async function readForm(c: C, b: Body, current: Seller | null): Promise<{ v: Values; errors: string[] }> {
  const errors: string[] = [];
  const v: Values = {
    name: str(b, 'name', 40),
    reading: str(b, 'reading', 40),
    specialty: str(b, 'specialty', 40),
    bio: str(b, 'bio', 2000),
    avatar_key: current?.avatar_key ?? null,
    status: str(b, 'status', 20) === 'suspended' ? 'suspended' : 'active',
    is_featured: flag(b, 'is_featured'),
    featured_order: Math.min(9999, Math.max(0, int(b, 'featured_order'))),
    is_managed: flag(b, 'is_managed'),
    theme: themeOf(str(b, 'theme', 20)),
    suspended_reason: str(b, 'suspended_reason', 300),
    admin_note: str(b, 'admin_note', 2000),
    listing_limit: Math.min(10000, Math.max(0, int(b, 'listing_limit', 50))),
    daily_limit: Math.min(1000, Math.max(0, int(b, 'daily_limit', 10))),
    listing_blocked: flag(b, 'listing_blocked'),
    listing_blocked_reason: str(b, 'listing_blocked_reason', 300),
  };
  if (v.status === 'active') v.suspended_reason = '';
  if (!v.listing_blocked) v.listing_blocked_reason = '';
  if (v.listing_blocked && !v.listing_blocked_reason) errors.push('新しい出品を止めるときは理由を書いてください');
  if (!v.name) errors.push('出品者名を入力してください');
  if (v.status === 'suspended' && !v.suspended_reason) errors.push('利用停止にするときは理由を書いてください');
  if (!errors.length) {
    const key = await uploadIfAny(c, b, 'avatar', errors);
    if (key) v.avatar_key = key;
  }
  return { v, errors };
}

sellers.get('/new', (c) => formPage(c, '出品者を追加', '/sellers/new', BLANK));

sellers.post('/new', async (c) => {
  const { v, errors } = await readForm(c, (await c.req.parseBody()) as Body, null);
  if (errors.length) return formPage(c, '出品者を追加', '/sellers/new', v, errors);
  const res = await c.env.DB.prepare('INSERT INTO sellers (name, reading, specialty, bio, avatar_key, status, is_featured, featured_order, is_managed, theme, suspended_reason, admin_note, listing_limit, daily_limit, listing_blocked, listing_blocked_reason) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
    .bind(v.name, v.reading, v.specialty, v.bio, v.avatar_key, v.status, v.is_featured, v.featured_order, v.is_managed, v.theme, v.suspended_reason, v.admin_note, v.listing_limit, v.daily_limit, v.listing_blocked, v.listing_blocked_reason)
    .run();
  return back(c, `/sellers/${res.meta.last_row_id}`, 'created');
});

const find = (db: D1Database, id: number) => db.prepare('SELECT * FROM sellers WHERE id = ?').bind(id).first<Seller>();
const stats = async (db: D1Database, id: number): Promise<Stats | undefined> =>
  (await db
    .prepare(
      `SELECT s.id, s.user_id, u.email AS user_email, s.created_at,
              (SELECT COUNT(*) FROM listings l WHERE l.seller_id = s.id) AS listings,
              (SELECT COUNT(*) FROM listings l WHERE l.seller_id = s.id AND l.status = 'published') AS published,
              (SELECT COUNT(*) FROM listings l WHERE l.seller_id = s.id AND l.created_at > ?) AS recent,
              (SELECT COUNT(*) FROM purchase_requests r WHERE r.seller_id = s.id) AS requests,
              (SELECT COUNT(*) FROM purchase_requests r WHERE r.seller_id = s.id AND r.status IN ('requested','accepted','in_progress','delivered')) AS open_requests,
              (SELECT COUNT(*) FROM favorites f JOIN listings l ON l.id = f.listing_id WHERE l.seller_id = s.id) AS favorites
         FROM sellers s LEFT JOIN users u ON u.id = s.user_id WHERE s.id = ?`
    )
    .bind(new Date(Date.now() - 86400000).toISOString(), id)
    .first<Stats>()) ?? undefined;

sellers.get('/:id{[0-9]+}', async (c) => {
  const row = await find(c.env.DB, Number(c.req.param('id')));
  return row ? formPage(c, '出品者を編集', `/sellers/${row.id}`, row, undefined, await stats(c.env.DB, row.id)) : back(c, '/sellers', 'notfound');
});

sellers.post('/:id{[0-9]+}', async (c) => {
  const row = await find(c.env.DB, Number(c.req.param('id')));
  if (!row) return back(c, '/sellers', 'notfound');
  const { v, errors } = await readForm(c, (await c.req.parseBody()) as Body, row);
  if (errors.length) return formPage(c, '出品者を編集', `/sellers/${row.id}`, v, errors, await stats(c.env.DB, row.id));
  await c.env.DB.prepare('UPDATE sellers SET name = ?, reading = ?, specialty = ?, bio = ?, avatar_key = ?, status = ?, is_featured = ?, featured_order = ?, is_managed = ?, theme = ?, suspended_reason = ?, admin_note = ?, listing_limit = ?, daily_limit = ?, listing_blocked = ?, listing_blocked_reason = ?, updated_at = ? WHERE id = ?')
    .bind(v.name, v.reading, v.specialty, v.bio, v.avatar_key, v.status, v.is_featured, v.featured_order, v.is_managed, v.theme, v.suspended_reason, v.admin_note, v.listing_limit, v.daily_limit, v.listing_blocked, v.listing_blocked_reason, nowIso(), row.id)
    .run();
  // 新規出品の停止・上限の変更も記録する
  if (v.listing_blocked !== row.listing_blocked) {
    if (v.listing_blocked) {
      await logAdmin(c, '新規出品を停止', 'seller', row.id, v.listing_blocked_reason);
      await notify(c, row.user_id, { kind: 'admin', title: '新しい出品を停止しました', body: `理由: ${v.listing_blocked_reason}\n公開中の出品はそのまま表示されます。ご不明な点は、運営へのメッセージでお問い合わせください。`, link: '/messages/support' }, { force: true });
    } else {
      await logAdmin(c, '新規出品の停止を解除', 'seller', row.id);
      await notify(c, row.user_id, { kind: 'admin', title: '新しい出品ができるようになりました', body: '出品の停止を解除しました。', link: '/seller/listings' });
    }
  }
  if (v.listing_limit !== row.listing_limit || v.daily_limit !== row.daily_limit) await logAdmin(c, '出品の上限を変更', 'seller', row.id, `合計 ${v.listing_limit} 件・24 時間 ${v.daily_limit} 件`);
  // 状態が変わったときは記録し、会員の出品者には知らせる
  if (v.status !== row.status) {
    if (v.status === 'suspended') {
      await logAdmin(c, '出品者を利用停止', 'seller', row.id, v.suspended_reason);
      await notify(c, row.user_id, { kind: 'admin', title: '出品者としてのご利用を停止しました', body: `理由: ${v.suspended_reason}\n出品は公開されなくなります。ご不明な点は、運営へのメッセージでお問い合わせください。`, link: '/messages/support' }, { force: true });
    } else {
      await logAdmin(c, '出品者の利用停止を解除', 'seller', row.id);
      await notify(c, row.user_id, { kind: 'admin', title: '出品者としてのご利用を再開しました', body: '公開中だった出品は、ふたたび表示されます。', link: '/seller' }, { force: true });
    }
  }
  return back(c, `/sellers/${row.id}`, 'saved');
});

// 出品の一括停止（大量出品・ルール違反への対応）。編集フォーム内のボタンから送られる
sellers.post('/:id{[0-9]+}/stop-listings', async (c) => {
  const row = await find(c.env.DB, Number(c.req.param('id')));
  if (!row) return back(c, '/sellers', 'notfound');
  const reason = str((await c.req.parseBody()) as Body, 'bulk_reason', 300);
  if (!reason) return back(c, `/sellers/${row.id}`, 'reason');
  const res = await c.env.DB.prepare("UPDATE listings SET status = 'suspended', review_note = ?, updated_at = ? WHERE seller_id = ? AND status IN ('published','paused')").bind(reason, nowIso(), row.id).run();
  await logAdmin(c, '出品を一括で公開停止', 'seller', row.id, `${res.meta.changes} 件: ${reason}`);
  await notify(c, row.user_id, { kind: 'admin', title: '出品の公開を停止しました', body: `理由: ${reason}\n対象: ${res.meta.changes} 件\nご不明な点は、運営へのメッセージでお問い合わせください。`, link: '/seller/listings' }, { force: true });
  purgeListingPages(c);
  return back(c, `/sellers/${row.id}`, 'stopped');
});

sellers.post('/:id{[0-9]+}/delete', async (c) => {
  const id = Number(c.req.param('id'));
  const used = await c.env.DB.prepare('SELECT 1 AS x FROM listings WHERE seller_id = ? LIMIT 1').bind(id).first();
  // 出品が残っている出品者は削除させない（先に出品を削除するか、利用停止にする）
  if (used) return back(c, '/sellers', 'inuse');
  await c.env.DB.prepare('DELETE FROM sellers WHERE id = ?').bind(id).run();
  return back(c, '/sellers', 'deleted');
});
