// 分類の管理: カテゴリー（2 階層）と願い（検索軸）
import { Hono } from 'hono';
import type { AppEnv } from '../../env';
import { cfg } from '../../env';
import { ADMIN_BASE } from '../../lib/auth';
import { imageUrl, WISH_ICONS } from '../../lib/market';
import { Badge, Csrf, PostButton, Row, Thumb } from '../../views/admin';
import type { Body, C } from './common';
import { adminPage, back, flag, int, slugOk, str, uploadIfAny } from './common';

export const taxonomy = new Hono<AppEnv>();

// ============================================================
// カテゴリー
// ============================================================
type Category = { id: number; parent_id: number | null; slug: string; name: string; description: string; image_key: string | null; sort_order: number; is_active: number };
type CatValues = Omit<Category, 'id'>;
const CAT_BLANK: CatValues = { parent_id: null, slug: '', name: '', description: '', image_key: null, sort_order: 0, is_active: 1 };

const allCategories = async (db: D1Database) =>
  (await db.prepare('SELECT c.*, (SELECT COUNT(*) FROM listings l WHERE l.category_id = c.id) AS listing_count FROM categories c ORDER BY c.sort_order, c.id').all<Category & { listing_count: number }>()).results;

const CategoryForm = (c: C, action: string, v: CatValues, parents: Category[], submit: string) => (
  <form method="post" action={`${ADMIN_BASE}${action}`} enctype="multipart/form-data" class="form panel">
    <Csrf token={c.get('session').csrf_token} />
    <Row label="名前" required>
      <input type="text" name="name" value={v.name} maxlength={40} required />
    </Row>
    <Row label="スラッグ" required hint="URL に使う半角英小文字・数字・ハイフン（例: tarot）">
      <input type="text" name="slug" value={v.slug} maxlength={60} required pattern="[a-z0-9]+(-[a-z0-9]+)*" />
    </Row>
    <Row label="親カテゴリー" hint="大カテゴリーにする場合は「なし」。出品は小カテゴリーに登録します。">
      <select name="parent_id">
        <option value="">なし（大カテゴリー）</option>
        {parents.map((p) => (
          <option value={p.id} selected={p.id === v.parent_id}>
            {p.name}
          </option>
        ))}
      </select>
    </Row>
    <Row label="説明" hint="大カテゴリーのカードに表示します。">
      <input type="text" name="description" value={v.description} maxlength={100} class="input--wide" />
    </Row>
    <Row label="画像" hint="大カテゴリーのカードに表示します。">
      {imageUrl(cfg(c.env), v.image_key) && <img class="preview" src={imageUrl(cfg(c.env), v.image_key)!} alt="" />}
      <input type="file" name="image" accept="image/jpeg,image/png,image/gif,image/webp" />
    </Row>
    <Row label="表示順">
      <input type="number" name="sort_order" value={v.sort_order} min={0} max={9999} class="input--num" />
    </Row>
    <label class="check">
      <input type="checkbox" name="is_active" value="1" checked={!!v.is_active} />
      公開ページに表示する
    </label>
    <div class="form__actions">
      <button type="submit" class="btn btn--primary">
        {submit}
      </button>
    </div>
  </form>
);

const categoriesPage = async (c: C, v: CatValues = CAT_BLANK, errors?: string[]) => {
  const rows = await allCategories(c.env.DB);
  const parents = rows.filter((r) => r.parent_id === null);
  const conf = cfg(c.env);
  const csrf = c.get('session').csrf_token;
  const line = (r: Category & { listing_count: number }, child: boolean) => (
    <tr class={child ? 'is-child' : 'is-parent'}>
      <td class="col-thumb">{!child && <Thumb src={imageUrl(conf, r.image_key)} />}</td>
      <td class="col-title">
        <a class="row-title" href={`${ADMIN_BASE}/categories/${r.id}`}>
          {child ? '— ' : ''}
          {r.name}
        </a>
        {!r.is_active && <Badge kind="muted">非表示</Badge>}
        <div class="row-actions">
          <a href={`${ADMIN_BASE}/categories/${r.id}`}>編集</a>
          <PostButton action={`/categories/${r.id}/delete`} csrf={csrf} label="削除" kind="link-danger" confirm={`「${r.name}」を削除します。よろしいですか？`} />
        </div>
      </td>
      <td data-label="スラッグ">{r.slug}</td>
      <td class="col-num" data-label="表示順">
        {r.sort_order}
      </td>
      <td class="col-num" data-label="出品数">
        {child ? r.listing_count : ''}
      </td>
    </tr>
  );
  return adminPage(
    c,
    'カテゴリー',
    <div class="split">
      <div class="split__form">
        <h2 class="split__title">カテゴリーを追加</h2>
        {CategoryForm(c, '/categories', v, parents, '追加する')}
      </div>
      <div class="split__list">
        <table class="table table--list">
          <thead>
            <tr>
              <th class="col-thumb"></th>
              <th>名前</th>
              <th>スラッグ</th>
              <th class="col-num">表示順</th>
              <th class="col-num">出品数</th>
            </tr>
          </thead>
          <tbody>{parents.map((p) => [line(p, false), ...rows.filter((r) => r.parent_id === p.id).map((ch) => line(ch, true))])}</tbody>
        </table>
      </div>
    </div>,
    { errors, status: errors ? 400 : 200 }
  );
};

async function readCategory(c: C, b: Body, current: Category | null): Promise<{ v: CatValues; errors: string[] }> {
  const errors: string[] = [];
  const parent = int(b, 'parent_id');
  const v: CatValues = {
    parent_id: parent > 0 ? parent : null,
    slug: str(b, 'slug', 60).toLowerCase(),
    name: str(b, 'name', 40),
    description: str(b, 'description', 100),
    image_key: current?.image_key ?? null,
    sort_order: Math.min(9999, Math.max(0, int(b, 'sort_order'))),
    is_active: flag(b, 'is_active'),
  };
  if (!v.name) errors.push('名前を入力してください');
  if (!slugOk(v.slug)) errors.push('スラッグは半角英小文字・数字・ハイフンで入力してください');
  const db = c.env.DB;
  if (await db.prepare('SELECT 1 AS x FROM categories WHERE slug = ? AND id <> ?').bind(v.slug, current?.id ?? 0).first()) errors.push('このスラッグは既に使われています');
  if (v.parent_id !== null) {
    // 2 階層まで: 親は大カテゴリーに限る。子を持つカテゴリーを別の親の下へは移せない
    if (!(await db.prepare('SELECT 1 AS x FROM categories WHERE id = ? AND parent_id IS NULL AND id <> ?').bind(v.parent_id, current?.id ?? 0).first())) errors.push('親カテゴリーが正しくありません');
    if (current && (await db.prepare('SELECT 1 AS x FROM categories WHERE parent_id = ? LIMIT 1').bind(current.id).first())) errors.push('小カテゴリーを持つカテゴリーは、他のカテゴリーの下に移せません');
  } else if (current && (await db.prepare('SELECT 1 AS x FROM listings WHERE category_id = ? LIMIT 1').bind(current.id).first())) {
    errors.push('出品が登録されているカテゴリーは大カテゴリーにできません');
  }
  if (!errors.length) {
    const key = await uploadIfAny(c, b, 'image', errors);
    if (key) v.image_key = key;
  }
  return { v, errors };
}

taxonomy.get('/categories', (c) => categoriesPage(c));

taxonomy.post('/categories', async (c) => {
  const { v, errors } = await readCategory(c, (await c.req.parseBody()) as Body, null);
  if (errors.length) return categoriesPage(c, v, errors);
  await c.env.DB.prepare('INSERT INTO categories (parent_id, slug, name, description, image_key, sort_order, is_active) VALUES (?, ?, ?, ?, ?, ?, ?)')
    .bind(v.parent_id, v.slug, v.name, v.description, v.image_key, v.sort_order, v.is_active)
    .run();
  return back(c, '/categories', 'created');
});

const categoryEdit = async (c: C, row: Category, v: CatValues, errors?: string[]) => {
  const parents = (await allCategories(c.env.DB)).filter((r) => r.parent_id === null && r.id !== row.id);
  return adminPage(c, 'カテゴリーを編集', CategoryForm(c, `/categories/${row.id}`, v, parents, '更新する'), { errors, status: errors ? 400 : 200 });
};
const findCategory = (db: D1Database, id: number) => db.prepare('SELECT * FROM categories WHERE id = ?').bind(id).first<Category>();

taxonomy.get('/categories/:id{[0-9]+}', async (c) => {
  const row = await findCategory(c.env.DB, Number(c.req.param('id')));
  return row ? categoryEdit(c, row, row) : back(c, '/categories', 'notfound');
});

taxonomy.post('/categories/:id{[0-9]+}', async (c) => {
  const row = await findCategory(c.env.DB, Number(c.req.param('id')));
  if (!row) return back(c, '/categories', 'notfound');
  const { v, errors } = await readCategory(c, (await c.req.parseBody()) as Body, row);
  if (errors.length) return categoryEdit(c, row, v, errors);
  await c.env.DB.prepare('UPDATE categories SET parent_id = ?, slug = ?, name = ?, description = ?, image_key = ?, sort_order = ?, is_active = ? WHERE id = ?')
    .bind(v.parent_id, v.slug, v.name, v.description, v.image_key, v.sort_order, v.is_active, row.id)
    .run();
  return back(c, '/categories', 'saved');
});

taxonomy.post('/categories/:id{[0-9]+}/delete', async (c) => {
  const id = Number(c.req.param('id'));
  const db = c.env.DB;
  const [child, used] = await db.batch([db.prepare('SELECT 1 AS x FROM categories WHERE parent_id = ? LIMIT 1').bind(id), db.prepare('SELECT 1 AS x FROM listings WHERE category_id = ? LIMIT 1').bind(id)]);
  if (child.results.length || used.results.length) return back(c, '/categories', 'inuse');
  await db.prepare('DELETE FROM categories WHERE id = ?').bind(id).run();
  return back(c, '/categories', 'deleted');
});

// ============================================================
// 願い
// ============================================================
type Wish = { id: number; slug: string; name: string; icon: string; image_key: string | null; sort_order: number; is_active: number };
type WishValues = Omit<Wish, 'id'>;
const WISH_BLANK: WishValues = { slug: '', name: '', icon: 'heart', image_key: null, sort_order: 0, is_active: 1 };
const ICON_LABEL: Record<string, string> = { heart: 'ハート', ribbon: 'リボン', coin: 'コイン', key: '鍵', flower: '花', moon: '月', clover: '四つ葉', feather: '羽' };

const WishForm = (c: C, action: string, v: WishValues, submit: string) => (
  <form method="post" action={`${ADMIN_BASE}${action}`} enctype="multipart/form-data" class="form panel">
    <Csrf token={c.get('session').csrf_token} />
    <Row label="名前" required>
      <input type="text" name="name" value={v.name} maxlength={40} required />
    </Row>
    <Row label="スラッグ" required hint="URL に使う半角英小文字・数字・ハイフン（例: love）">
      <input type="text" name="slug" value={v.slug} maxlength={60} required pattern="[a-z0-9]+(-[a-z0-9]+)*" />
    </Row>
    <Row label="アイコン">
      <select name="icon">
        {WISH_ICONS.map((i) => (
          <option value={i} selected={i === v.icon}>
            {ICON_LABEL[i]}
          </option>
        ))}
      </select>
    </Row>
    <Row label="画像" hint="トップページ「願いから探す」のカードの背景です。">
      {imageUrl(cfg(c.env), v.image_key) && <img class="preview" src={imageUrl(cfg(c.env), v.image_key)!} alt="" />}
      <input type="file" name="image" accept="image/jpeg,image/png,image/gif,image/webp" />
    </Row>
    <Row label="表示順">
      <input type="number" name="sort_order" value={v.sort_order} min={0} max={9999} class="input--num" />
    </Row>
    <label class="check">
      <input type="checkbox" name="is_active" value="1" checked={!!v.is_active} />
      公開ページに表示する
    </label>
    <div class="form__actions">
      <button type="submit" class="btn btn--primary">
        {submit}
      </button>
    </div>
  </form>
);

const wishesPage = async (c: C, v: WishValues = WISH_BLANK, errors?: string[]) => {
  const { results } = await c.env.DB.prepare('SELECT w.*, (SELECT COUNT(*) FROM listing_wishes lw WHERE lw.wish_id = w.id) AS listing_count FROM wishes w ORDER BY w.sort_order, w.id').all<Wish & { listing_count: number }>();
  const conf = cfg(c.env);
  const csrf = c.get('session').csrf_token;
  return adminPage(
    c,
    '願い',
    <div class="split">
      <div class="split__form">
        <h2 class="split__title">願いを追加</h2>
        {WishForm(c, '/wishes', v, '追加する')}
      </div>
      <div class="split__list">
        <table class="table table--list">
          <thead>
            <tr>
              <th class="col-thumb"></th>
              <th>名前</th>
              <th>スラッグ</th>
              <th>アイコン</th>
              <th class="col-num">表示順</th>
              <th class="col-num">出品数</th>
            </tr>
          </thead>
          <tbody>
            {results.map((r) => (
              <tr>
                <td class="col-thumb">
                  <Thumb src={imageUrl(conf, r.image_key)} />
                </td>
                <td class="col-title">
                  <a class="row-title" href={`${ADMIN_BASE}/wishes/${r.id}`}>
                    {r.name}
                  </a>
                  {!r.is_active && <Badge kind="muted">非表示</Badge>}
                  <div class="row-actions">
                    <a href={`${ADMIN_BASE}/wishes/${r.id}`}>編集</a>
                    <PostButton action={`/wishes/${r.id}/delete`} csrf={csrf} label="削除" kind="link-danger" confirm={`「${r.name}」を削除します。出品に付けた願いからも外れます。よろしいですか？`} />
                  </div>
                </td>
                <td data-label="スラッグ">{r.slug}</td>
                <td data-label="アイコン">{ICON_LABEL[r.icon] || r.icon}</td>
                <td class="col-num" data-label="表示順">
                  {r.sort_order}
                </td>
                <td class="col-num" data-label="出品数">
                  {r.listing_count}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>,
    { errors, status: errors ? 400 : 200 }
  );
};

async function readWish(c: C, b: Body, current: Wish | null): Promise<{ v: WishValues; errors: string[] }> {
  const errors: string[] = [];
  const icon = str(b, 'icon', 20);
  const v: WishValues = {
    slug: str(b, 'slug', 60).toLowerCase(),
    name: str(b, 'name', 40),
    icon: (WISH_ICONS as readonly string[]).includes(icon) ? icon : 'heart',
    image_key: current?.image_key ?? null,
    sort_order: Math.min(9999, Math.max(0, int(b, 'sort_order'))),
    is_active: flag(b, 'is_active'),
  };
  if (!v.name) errors.push('名前を入力してください');
  if (!slugOk(v.slug)) errors.push('スラッグは半角英小文字・数字・ハイフンで入力してください');
  if (await c.env.DB.prepare('SELECT 1 AS x FROM wishes WHERE slug = ? AND id <> ?').bind(v.slug, current?.id ?? 0).first()) errors.push('このスラッグは既に使われています');
  if (!errors.length) {
    const key = await uploadIfAny(c, b, 'image', errors);
    if (key) v.image_key = key;
  }
  return { v, errors };
}

taxonomy.get('/wishes', (c) => wishesPage(c));

taxonomy.post('/wishes', async (c) => {
  const { v, errors } = await readWish(c, (await c.req.parseBody()) as Body, null);
  if (errors.length) return wishesPage(c, v, errors);
  await c.env.DB.prepare('INSERT INTO wishes (slug, name, icon, image_key, sort_order, is_active) VALUES (?, ?, ?, ?, ?, ?)').bind(v.slug, v.name, v.icon, v.image_key, v.sort_order, v.is_active).run();
  return back(c, '/wishes', 'created');
});

const findWish = (db: D1Database, id: number) => db.prepare('SELECT * FROM wishes WHERE id = ?').bind(id).first<Wish>();
const wishEdit = (c: C, row: Wish, v: WishValues, errors?: string[]) => adminPage(c, '願いを編集', WishForm(c, `/wishes/${row.id}`, v, '更新する'), { errors, status: errors ? 400 : 200 });

taxonomy.get('/wishes/:id{[0-9]+}', async (c) => {
  const row = await findWish(c.env.DB, Number(c.req.param('id')));
  return row ? wishEdit(c, row, row) : back(c, '/wishes', 'notfound');
});

taxonomy.post('/wishes/:id{[0-9]+}', async (c) => {
  const row = await findWish(c.env.DB, Number(c.req.param('id')));
  if (!row) return back(c, '/wishes', 'notfound');
  const { v, errors } = await readWish(c, (await c.req.parseBody()) as Body, row);
  if (errors.length) return wishEdit(c, row, v, errors);
  await c.env.DB.prepare('UPDATE wishes SET slug = ?, name = ?, icon = ?, image_key = ?, sort_order = ?, is_active = ? WHERE id = ?').bind(v.slug, v.name, v.icon, v.image_key, v.sort_order, v.is_active, row.id).run();
  return back(c, '/wishes', 'saved');
});

taxonomy.post('/wishes/:id{[0-9]+}/delete', async (c) => {
  await c.env.DB.prepare('DELETE FROM wishes WHERE id = ?').bind(Number(c.req.param('id'))).run();
  return back(c, '/wishes', 'deleted');
});
