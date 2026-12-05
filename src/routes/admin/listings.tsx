// 出品管理: 一覧（状態タブ・検索）/ 追加 / 編集（審査: 公開・差し戻し・公開停止）/ 削除
import { Hono } from 'hono';
import type { AppEnv } from '../../env';
import { cfg } from '../../env';
import { ADMIN_BASE } from '../../lib/auth';
import type { ListingStatus, ListingType } from '../../lib/market';
import { DETAIL_FIELDS, imageUrl, LISTING_STATUSES, LISTING_TYPES, STATUS_LABEL, TYPE_LABEL, TYPE_LONG_LABEL, yen } from '../../lib/market';
import { logAdmin, notify } from '../../lib/notify';
import { nowIso } from '../../lib/util';
import { Badge, Csrf, Pager, PostButton, Row, SearchForm, Tabs, Thumb, dateJst } from '../../views/admin';
import type { Body, C } from './common';
import { PER_PAGE, adminPage, back, beforeOf, flag, int, likeEscape, str, uploadIfAny } from './common';

export const listings = new Hono<AppEnv>();

const isStatus = (s: string): s is ListingStatus => (LISTING_STATUSES as readonly string[]).includes(s);
const isType = (s: string): s is ListingType => (LISTING_TYPES as readonly string[]).includes(s);

type Row_ = { id: number; title: string; price: number; type: ListingType; status: ListingStatus; is_featured: number; is_demo: number; image_key: string | null; created_at: string; seller_name: string; category_name: string };

listings.get('/', async (c) => {
  const status = c.req.query('status') || '';
  const q = (c.req.query('q') || '').trim().slice(0, 80);
  // WHERE は固定の断片だけを組み合わせる。値はすべて bind で渡す
  const where = ['l.id < ?'];
  const binds: (string | number)[] = [beforeOf(c)];
  if (isStatus(status)) {
    where.push('l.status = ?');
    binds.push(status);
  }
  if (q) {
    where.push("l.title LIKE ? ESCAPE '\\'");
    binds.push(`%${likeEscape(q)}%`);
  }
  const sellerId = Number(c.req.query('seller'));
  if (Number.isInteger(sellerId) && sellerId > 0) {
    where.push('l.seller_id = ?');
    binds.push(sellerId);
  }
  const [list, counts] = await c.env.DB.batch([
    c.env.DB.prepare(
      `SELECT l.id, l.title, l.price, l.type, l.status, l.is_featured, l.is_demo, l.image_key, l.created_at, s.name AS seller_name, c.name AS category_name
         FROM listings l JOIN sellers s ON s.id = l.seller_id JOIN categories c ON c.id = l.category_id
        WHERE ${where.join(' AND ')} ORDER BY l.id DESC LIMIT ?`
    ).bind(...binds, PER_PAGE + 1),
    c.env.DB.prepare('SELECT status, COUNT(*) AS n FROM listings GROUP BY status'),
  ]);
  const all = list.results as Row_[];
  const rows = all.slice(0, PER_PAGE);
  const countOf = Object.fromEntries((counts.results as { status: string; n: number }[]).map((r) => [r.status, r.n]));
  const total = Object.values(countOf).reduce((a, b) => a + b, 0);
  const qs = (extra: Record<string, string | number>) => {
    const p = new URLSearchParams();
    if (isStatus(status)) p.set('status', status);
    if (q) p.set('q', q);
    for (const [k, v] of Object.entries(extra)) p.set(k, String(v));
    const s = p.toString();
    return s ? `?${s}` : '';
  };
  const conf = cfg(c.env);
  const csrf = c.get('session').csrf_token;
  return adminPage(
    c,
    '出品一覧',
    <>
      <div class="list-tools">
        <Tabs
          items={[
            { href: '/listings', label: 'すべて', count: total, current: !isStatus(status) },
            ...LISTING_STATUSES.map((s) => ({ href: `/listings?status=${s}`, label: STATUS_LABEL[s], count: countOf[s] || 0, current: status === s })),
          ]}
        />
        <SearchForm action="/listings" q={q} placeholder="タイトルで検索" hidden={{ status: isStatus(status) ? status : '' }} />
      </div>
      <table class="table table--list">
        <thead>
          <tr>
            <th class="col-thumb"></th>
            <th>タイトル</th>
            <th>出品者</th>
            <th>カテゴリー</th>
            <th>形式</th>
            <th class="col-num">価格</th>
            <th>状態</th>
            <th>登録日</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr>
              <td class="col-thumb">
                <Thumb src={imageUrl(conf, r.image_key)} />
              </td>
              <td class="col-title">
                <a class="row-title" href={`${ADMIN_BASE}/listings/${r.id}`}>
                  {r.title}
                </a>
                {!!r.is_featured && <Badge kind="featured">おすすめ</Badge>}
                {!!r.is_demo && <Badge kind="muted">サンプル</Badge>}
                <div class="row-actions">
                  <a href={`${ADMIN_BASE}/listings/${r.id}`}>編集</a>
                  <a href={`/items/${r.id}`} target="_blank" rel="noopener">
                    表示
                  </a>
                  <PostButton action={`/listings/${r.id}/delete`} csrf={csrf} label="削除" kind="link-danger" confirm={`「${r.title}」を削除します。元に戻せません。よろしいですか？`} />
                </div>
              </td>
              <td data-label="出品者">{r.seller_name}</td>
              <td data-label="カテゴリー">{r.category_name}</td>
              <td data-label="形式">{TYPE_LABEL[r.type]}</td>
              <td class="col-num" data-label="価格">
                {yen(r.price)}
              </td>
              <td data-label="状態">
                <Badge kind={r.status}>{STATUS_LABEL[r.status]}</Badge>
              </td>
              <td data-label="登録日">{dateJst(r.created_at)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {rows.length === 0 && <p class="empty">該当する出品はありません。</p>}
      <Pager nextHref={all.length > PER_PAGE ? `/listings${qs({ before: rows[rows.length - 1].id })}` : null} />
    </>,
    { action: { href: '/listings/new', label: '新規追加' } }
  );
});

// ---- 追加・編集フォーム ----
type Listing = {
  id: number;
  seller_id: number;
  category_id: number;
  type: ListingType;
  title: string;
  description: string;
  price: number;
  image_key: string | null;
  details: string;
  notes: string;
  status: ListingStatus;
  review_note: string;
  is_featured: number;
  featured_order: number;
  is_demo: number;
  published_at: string | null;
  created_at: string;
  updated_at: string;
};
type FormValues = Omit<Listing, 'id' | 'details' | 'published_at' | 'created_at' | 'updated_at' | 'is_demo'> & { details: Record<string, string>; wishIds: number[] };

const BLANK: FormValues = { seller_id: 0, category_id: 0, type: 'goods', title: '', description: '', price: 0, image_key: null, details: {}, notes: '', status: 'draft', review_note: '', is_featured: 0, featured_order: 0, wishIds: [] };

const parseDetails = (json: string): Record<string, string> => {
  try {
    const o = JSON.parse(json) as Record<string, unknown>;
    return Object.fromEntries(Object.entries(o).map(([k, v]) => [k, String(v ?? '')]));
  } catch {
    return {};
  }
};

async function formPage(c: C, title: string, action: string, v: FormValues, existing: Listing | null, errors?: string[]) {
  const db = c.env.DB;
  const [sellers, cats, wishes] = await db.batch([
    db.prepare('SELECT id, name FROM sellers ORDER BY id DESC LIMIT 500'),
    db.prepare('SELECT id, parent_id, name FROM categories ORDER BY sort_order, id'),
    db.prepare('SELECT id, name FROM wishes ORDER BY sort_order, id'),
  ]);
  const catRows = cats.results as { id: number; parent_id: number | null; name: string }[];
  const data = existing
    ? await db
        .prepare(
          `SELECT (SELECT COUNT(*) FROM favorites WHERE listing_id = ?) AS favorites, (SELECT COUNT(*) FROM purchase_requests WHERE listing_id = ?) AS requests,
                  (SELECT COUNT(*) FROM reports WHERE target_type = 'listing' AND target_id = ?) AS reports, (SELECT COUNT(*) FROM listing_images WHERE listing_id = ?) AS images`
        )
        .bind(existing.id, existing.id, existing.id, existing.id)
        .first<{ favorites: number; requests: number; reports: number; images: number }>()
    : null;
  const conf = cfg(c.env);
  const img = imageUrl(conf, v.image_key);
  return adminPage(
    c,
    title,
    <form method="post" action={`${ADMIN_BASE}${action}`} enctype="multipart/form-data" class="form edit-layout">
      <Csrf token={c.get('session').csrf_token} />
      <div class="edit-layout__main">
        <section class="panel">
          <h2 class="panel__title">基本情報</h2>
          <Row label="タイトル" required>
            <input type="text" name="title" value={v.title} maxlength={80} required class="input--wide" />
          </Row>
          <Row label="出品者" required>
            <select name="seller_id" required>
              <option value="">選択してください</option>
              {(sellers.results as { id: number; name: string }[]).map((s) => (
                <option value={s.id} selected={s.id === v.seller_id}>
                  {s.name}
                </option>
              ))}
            </select>
          </Row>
          <Row label="カテゴリー" required>
            <select name="category_id" required>
              <option value="">選択してください</option>
              {catRows
                .filter((p) => p.parent_id === null)
                .map((p) => (
                  <optgroup label={p.name}>
                    {catRows
                      .filter((ch) => ch.parent_id === p.id)
                      .map((ch) => (
                        <option value={ch.id} selected={ch.id === v.category_id}>
                          {ch.name}
                        </option>
                      ))}
                  </optgroup>
                ))}
            </select>
          </Row>
          <Row label="価格（円）" required>
            <input type="number" name="price" value={v.price} min={0} max={9999999} step={1} required class="input--num" />
          </Row>
          <Row label="説明文">
            <textarea name="description" rows={8} maxlength={5000}>
              {v.description}
            </textarea>
          </Row>
          <Row label="願い・目的" hint="検索の「願いから探す」に使います。複数選べます。">
            <div class="checks">
              {(wishes.results as { id: number; name: string }[]).map((w) => (
                <label class="check">
                  <input type="checkbox" name={`wish_${w.id}`} value="1" checked={v.wishIds.includes(w.id)} />
                  {w.name}
                </label>
              ))}
            </div>
          </Row>
          <Row label="画像" hint="JPEG / PNG / GIF / WebP・10MB まで。選ぶと現在の画像と置き換わります。">
            {img && <img class="preview" src={img} alt="" />}
            <input type="file" name="image" accept="image/jpeg,image/png,image/gif,image/webp" />
          </Row>
        </section>

        <section class="panel">
          <h2 class="panel__title">提供条件</h2>
          <Row label="出品形式" required>
            <div class="checks" data-type-switch>
              {LISTING_TYPES.map((t) => (
                <label class="check">
                  <input type="radio" name="type" value={t} checked={v.type === t} />
                  {TYPE_LONG_LABEL[t]}
                </label>
              ))}
            </div>
          </Row>
          {LISTING_TYPES.map((t) => (
            <fieldset class="type-fields" data-type={t}>
              <legend>{TYPE_LONG_LABEL[t]}の項目</legend>
              {DETAIL_FIELDS[t].map((f) => (
                <Row label={f.label}>
                  <input type="text" name={`d_${t}_${f.key}`} value={v.type === t ? v.details[f.key] || '' : ''} maxlength={200} />
                </Row>
              ))}
            </fieldset>
          ))}
          <Row label="注意事項">
            <textarea name="notes" rows={4} maxlength={2000}>
              {v.notes}
            </textarea>
          </Row>
        </section>
      </div>

      <aside class="edit-layout__side">
        <section class="panel">
          <h2 class="panel__title">公開・審査</h2>
          <Row label="状態">
            <select name="status">
              {LISTING_STATUSES.map((s) => (
                <option value={s} selected={v.status === s}>
                  {STATUS_LABEL[s]}
                </option>
              ))}
            </select>
          </Row>
          <Row label="運営メモ" hint="差し戻し・公開停止の理由を書きます（出品者に伝える内容）。">
            <textarea name="review_note" rows={4} maxlength={1000}>
              {v.review_note}
            </textarea>
          </Row>
          {existing && (
            <dl class="meta">
              <dt>登録</dt>
              <dd>{dateJst(existing.created_at)}</dd>
              <dt>更新</dt>
              <dd>{dateJst(existing.updated_at)}</dd>
              <dt>公開</dt>
              <dd>{dateJst(existing.published_at)}</dd>
            </dl>
          )}
          <div class="form__actions">
            <button type="submit" class="btn btn--primary btn--block">
              {existing ? '更新する' : '追加する'}
            </button>
          </div>
        </section>
        {existing && data && (
          <section class="panel">
            <h2 class="panel__title">データ</h2>
            <dl class="meta">
              <dt>お気に入り</dt>
              <dd>{data.favorites} 件</dd>
              <dt>購入希望</dt>
              <dd>
                <a href={`${ADMIN_BASE}/requests?listing=${existing.id}`}>{data.requests} 件</a>
              </dd>
              <dt>通報</dt>
              <dd>{data.reports} 件</dd>
              <dt>画像</dt>
              <dd>{data.images} 枚</dd>
            </dl>
            {existing.status === 'published' && (
              <p>
                <a href={`/items/${existing.id}`} target="_blank" rel="noopener">
                  公開ページを見る
                </a>
              </p>
            )}
          </section>
        )}
        <section class="panel">
          <h2 class="panel__title">トップページ</h2>
          <label class="check">
            <input type="checkbox" name="is_featured" value="1" checked={!!v.is_featured} />
            「おすすめ」に表示する
          </label>
          {existing && (
            <label class="check">
              <input type="checkbox" name="is_demo" value="1" checked={!!existing.is_demo} />
              サンプル（内容・画像が仮のもの）
            </label>
          )}
          <Row label="表示順" hint="小さい数字が先に表示されます。">
            <input type="number" name="featured_order" value={v.featured_order} min={0} max={9999} class="input--num" />
          </Row>
        </section>
      </aside>
    </form>,
    { errors, status: errors ? 400 : 200 }
  );
}

/** フォームの入力を読み取って検証する */
async function readForm(c: C, b: Body, current: Listing | null): Promise<{ v: FormValues; errors: string[] }> {
  const errors: string[] = [];
  const typeRaw = str(b, 'type', 20);
  const type: ListingType = isType(typeRaw) ? typeRaw : 'goods';
  const statusRaw = str(b, 'status', 20);
  const details: Record<string, string> = {};
  for (const f of DETAIL_FIELDS[type]) {
    const val = str(b, `d_${type}_${f.key}`, 200);
    if (val) details[f.key] = val;
  }
  const wishIds = Object.keys(b)
    .filter((k) => /^wish_[0-9]+$/.test(k))
    .map((k) => Number(k.slice(5)));
  const v: FormValues = {
    seller_id: int(b, 'seller_id'),
    category_id: int(b, 'category_id'),
    type,
    title: str(b, 'title', 80),
    description: str(b, 'description', 5000),
    price: int(b, 'price', -1),
    image_key: current?.image_key ?? null,
    details,
    notes: str(b, 'notes', 2000),
    status: isStatus(statusRaw) ? statusRaw : 'draft',
    review_note: str(b, 'review_note', 1000),
    is_featured: flag(b, 'is_featured'),
    featured_order: Math.min(9999, Math.max(0, int(b, 'featured_order'))),
    wishIds,
  };
  if (!v.title) errors.push('タイトルを入力してください');
  if (!isType(typeRaw)) errors.push('出品形式を選択してください');
  if (v.price < 0 || v.price > 9999999) errors.push('価格は 0〜9,999,999 の整数で入力してください');
  const [seller, cat] = await c.env.DB.batch([
    c.env.DB.prepare('SELECT id FROM sellers WHERE id = ?').bind(v.seller_id),
    c.env.DB.prepare('SELECT id FROM categories WHERE id = ? AND parent_id IS NOT NULL').bind(v.category_id),
  ]);
  if (!seller.results.length) errors.push('出品者を選択してください');
  if (!cat.results.length) errors.push('カテゴリーを選択してください');
  if ((v.status === 'rejected' || v.status === 'suspended') && !v.review_note) errors.push('差し戻し・公開停止にするときは運営メモに理由を書いてください');
  if (!errors.length) {
    const key = await uploadIfAny(c, b, 'image', errors);
    if (key) v.image_key = key;
  }
  return { v, errors };
}

/** 願いと代表画像の対応を入れ直す文を返す */
const relationStatements = (db: D1Database, id: number, v: FormValues, imageChanged: boolean) => [
  db.prepare('DELETE FROM listing_wishes WHERE listing_id = ?').bind(id),
  ...v.wishIds.map((w) => db.prepare('INSERT INTO listing_wishes (listing_id, wish_id) SELECT ?, id FROM wishes WHERE id = ?').bind(id, w)),
  ...(imageChanged && v.image_key ? [db.prepare('DELETE FROM listing_images WHERE listing_id = ?').bind(id), db.prepare('INSERT INTO listing_images (listing_id, key, sort_order) VALUES (?, ?, 0)').bind(id, v.image_key)] : []),
];

listings.get('/new', (c) => formPage(c, '出品を追加', '/listings/new', BLANK, null));

listings.post('/new', async (c) => {
  const { v, errors } = await readForm(c, (await c.req.parseBody()) as Body, null);
  if (errors.length) return formPage(c, '出品を追加', '/listings/new', v, null, errors);
  const now = nowIso();
  const res = await c.env.DB.prepare(
    `INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, review_note, is_featured, featured_order, published_at, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  )
    .bind(v.seller_id, v.category_id, v.type, v.title, v.description, v.price, v.image_key, JSON.stringify(v.details), v.notes, v.status, v.review_note, v.is_featured, v.featured_order, v.status === 'published' ? now : null, now, now)
    .run();
  const id = Number(res.meta.last_row_id);
  await c.env.DB.batch(relationStatements(c.env.DB, id, v, true));
  return back(c, `/listings/${id}`, 'created');
});

const find = (db: D1Database, id: number) => db.prepare('SELECT * FROM listings WHERE id = ?').bind(id).first<Listing>();

listings.get('/:id{[0-9]+}', async (c) => {
  const id = Number(c.req.param('id'));
  const row = await find(c.env.DB, id);
  if (!row) return back(c, '/listings', 'notfound');
  const { results } = await c.env.DB.prepare('SELECT wish_id FROM listing_wishes WHERE listing_id = ?').bind(id).all<{ wish_id: number }>();
  return formPage(c, '出品を編集', `/listings/${id}`, { ...row, details: parseDetails(row.details), wishIds: results.map((r) => r.wish_id) }, row);
});

listings.post('/:id{[0-9]+}', async (c) => {
  const id = Number(c.req.param('id'));
  const row = await find(c.env.DB, id);
  if (!row) return back(c, '/listings', 'notfound');
  const body = (await c.req.parseBody()) as Body;
  const { v, errors } = await readForm(c, body, row);
  if (errors.length) return formPage(c, '出品を編集', `/listings/${id}`, v, row, errors);
  // 審査の結果（公開・差し戻し・公開停止）は記録し、会員の出品者に知らせる
  if (v.status !== row.status && (v.status === 'published' || v.status === 'rejected' || v.status === 'suspended')) {
    const owner = await c.env.DB.prepare('SELECT user_id FROM sellers WHERE id = ?').bind(v.seller_id).first<{ user_id: number | null }>();
    await logAdmin(c, `出品を${STATUS_LABEL[v.status]}に`, 'listing', id, v.review_note || v.title);
    const note =
      v.status === 'published'
        ? { title: `「${v.title}」が公開されました`, body: '審査が完了し、サイトに公開されました。', link: `/items/${id}` }
        : v.status === 'rejected'
          ? { title: `「${v.title}」は差し戻しになりました`, body: `運営から: ${v.review_note}\n内容を直して、もう一度審査に出してください。`, link: `/seller/listings/${id}` }
          : { title: `「${v.title}」の公開を停止しました`, body: `運営から: ${v.review_note}`, link: `/seller/listings/${id}` };
    await notify(c, owner?.user_id, { kind: 'review', ...note });
  }
  const isDemo = flag(body, 'is_demo');
  const now = nowIso();
  // 初めて公開にしたときだけ公開日時を入れる（新着の並びに使う）
  const publishedAt = row.published_at ?? (v.status === 'published' ? now : null);
  await c.env.DB.batch([
    c.env.DB.prepare(
      `UPDATE listings SET seller_id = ?, category_id = ?, type = ?, title = ?, description = ?, price = ?, image_key = ?, details = ?, notes = ?,
              status = ?, review_note = ?, is_featured = ?, featured_order = ?, is_demo = ?, published_at = ?, updated_at = ? WHERE id = ?`
    ).bind(v.seller_id, v.category_id, v.type, v.title, v.description, v.price, v.image_key, JSON.stringify(v.details), v.notes, v.status, v.review_note, v.is_featured, v.featured_order, isDemo, publishedAt, now, id),
    ...relationStatements(c.env.DB, id, v, v.image_key !== row.image_key),
  ]);
  return back(c, `/listings/${id}`, 'saved');
});

listings.post('/:id{[0-9]+}/delete', async (c) => {
  const id = Number(c.req.param('id'));
  const used = await c.env.DB.prepare('SELECT 1 AS x FROM purchase_requests WHERE listing_id = ? LIMIT 1').bind(id).first();
  // 購入希望が付いた出品は記録を残すため削除させない（公開停止で対応する）
  if (used) return back(c, '/listings', 'inuse');
  await c.env.DB.prepare('DELETE FROM listings WHERE id = ?').bind(id).run();
  return back(c, '/listings', 'deleted');
});
