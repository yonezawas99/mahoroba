// 公開サイトのルート（ログイン不要のページ）。会員まわりは routes/member.tsx
import { Hono } from 'hono';
import type { Context } from 'hono';
import type { AppEnv } from '../env';
import { cfg } from '../env';
import type { ListingType, Sort } from '../lib/market';
import { LISTING_TYPES, SORTS, listCards, listSellers, loadListing, loadSeller, loadTaxonomy, loadTop } from '../lib/market';
import type { ListView } from '../views/site/browse';
import { CategoriesPage, ItemPage, ListPage, SellerPage, SellersPage, WishesPage } from '../views/site/browse';
import type { ColumnCategory } from '../lib/column';
import { COLUMN_CATEGORIES, listColumns, loadAuthor, loadColumn } from '../lib/column';
import { ColumnArticlePage, ColumnAuthorPage, ColumnListPage } from '../views/site/column';
import { PAGES, StaticPage } from '../views/site/pages';
import { NotFoundPage, TopPage } from '../views/site/top';

export const site = new Hono<AppEnv>();
type C = Context<AppEnv>;

export const html = async (node: unknown) => '<!DOCTYPE html>' + String(await node);

// 公開ページは全員に同じ内容なのでエッジにキャッシュし、アクセスのたびに D1 を引かない
// （ログイン状態で変わる表示は入れない。管理画面での変更は最大 TTL 秒で反映される）
const TTL_SEC = 120;
async function cached(c: C, render: () => Promise<string | null>, ttl = TTL_SEC): Promise<Response> {
  const url = new URL(c.req.url);
  // キーワード検索は組み合わせが無限にあるのでキャッシュしない
  const usable = !url.searchParams.has('q');
  const key = new Request(url.toString());
  if (usable) {
    const hit = await caches.default.match(key);
    if (hit) return hit;
  }
  const body = await render();
  if (body === null) return notFound(c);
  const res = new Response(body, { headers: { 'Content-Type': 'text/html; charset=UTF-8', 'Cache-Control': usable ? `public, max-age=0, s-maxage=${ttl}` : 'no-store' } });
  if (usable) c.executionCtx.waitUntil(caches.default.put(key, res.clone()));
  return res;
}

/**
 * 出品が変わったときに、新着が並ぶページのキャッシュを消す（すぐ新着に出るようにする）。
 * 消えるのは処理した拠点のキャッシュだけで、ほかの拠点は最大 TTL 秒で入れ替わる
 */
export function purgeListingPages(c: C, listingId?: number): void {
  const origin = new URL(c.req.url).origin;
  const paths = ['/', '/explore', '/explore?sort=new', ...(listingId ? [`/items/${listingId}`] : [])];
  c.executionCtx.waitUntil(Promise.all(paths.map((p) => caches.default.delete(new Request(origin + p)))));
}

/** コラムの記事が変わったときに、コラムのページのキャッシュを消す（処理した拠点の分だけ。ほかは最大 1 時間で入れ替わる） */
export function purgeColumnPages(c: C, slugs: string[], authorSlugs: string[] = []): void {
  const origin = new URL(c.req.url).origin;
  const paths = ['/column', '/sitemap.xml', ...Object.keys(COLUMN_CATEGORIES).map((k) => `/column/category/${k}`), ...slugs.map((x) => `/column/${x}`), ...authorSlugs.map((x) => `/column/authors/${x}`)];
  c.executionCtx.waitUntil(Promise.all(paths.map((p) => caches.default.delete(new Request(origin + p)))));
}

export const notFound = async (c: { env: AppEnv['Bindings']; req: { url: string } }) =>
  new Response(await html(<NotFoundPage conf={cfg(c.env)} path={new URL(c.req.url).pathname} />), { status: 404, headers: { 'Content-Type': 'text/html; charset=UTF-8', 'Cache-Control': 'no-store' } });

site.get('/', (c) => cached(c, async () => html(<TopPage conf={cfg(c.env)} data={await loadTop(c.env.DB)} />)));

/** 一覧ページの共通の入力（キーワード・形式・並び順・ページ送り） */
const listInput = (c: C) => {
  const type = c.req.query('type') || '';
  const sort = c.req.query('sort') || '';
  return {
    q: (c.req.query('q') || '').trim().slice(0, 80),
    type: ((LISTING_TYPES as readonly string[]).includes(type) ? type : '') as ListingType | '',
    sort: (sort in SORTS ? sort : 'new') as Sort,
    cursor: c.req.query('after') || '',
  };
};

site.get('/explore', (c) =>
  cached(c, async () => {
    const i = listInput(c);
    const [{ categories }, list] = await Promise.all([loadTaxonomy(c.env.DB), listCards(c.env.DB, { q: i.q, type: i.type || undefined, sort: i.sort, cursor: i.cursor })]);
    const v: ListView = {
      path: '/explore',
      title: '商品・サービスを探す',
      crumbs: [{ label: '探す' }],
      ...i,
      chips: categories.filter((x) => x.parent_id === null).map((x) => ({ href: `/categories/${x.slug}`, label: x.name, current: false })),
      items: list.items,
      next: list.next,
    };
    return html(<ListPage conf={cfg(c.env)} v={v} />);
  })
);

site.get('/categories', (c) => cached(c, async () => html(<CategoriesPage conf={cfg(c.env)} categories={(await loadTaxonomy(c.env.DB)).categories} />)));

site.get('/categories/:slug{[a-z0-9-]{1,60}}', (c) =>
  cached(c, async () => {
    const { categories } = await loadTaxonomy(c.env.DB);
    const cat = categories.find((x) => x.slug === c.req.param('slug'));
    if (!cat) return null;
    const parent = cat.parent_id === null ? cat : categories.find((x) => x.id === cat.parent_id)!;
    const children = categories.filter((x) => x.parent_id === parent.id);
    const i = listInput(c);
    // 大カテゴリーは配下の小カテゴリーすべてを対象にする
    const ids = cat.parent_id === null ? children.map((x) => x.id) : [cat.id];
    const list = ids.length ? await listCards(c.env.DB, { q: i.q, categoryIds: ids, type: i.type || undefined, sort: i.sort, cursor: i.cursor }) : { items: [], next: null };
    const v: ListView = {
      path: `/categories/${cat.slug}`,
      title: cat.name,
      lead: cat.description || undefined,
      crumbs: [{ href: '/categories', label: 'カテゴリー' }, ...(cat.parent_id === null ? [] : [{ href: `/categories/${parent.slug}`, label: parent.name }]), { label: cat.name }],
      ...i,
      chips: [{ href: `/categories/${parent.slug}`, label: 'すべて', current: cat.id === parent.id }, ...children.map((x) => ({ href: `/categories/${x.slug}`, label: x.name, current: x.id === cat.id }))],
      items: list.items,
      next: list.next,
    };
    return html(<ListPage conf={cfg(c.env)} v={v} />);
  })
);

site.get('/wishes', (c) => cached(c, async () => html(<WishesPage conf={cfg(c.env)} wishes={(await loadTaxonomy(c.env.DB)).wishes} />)));

site.get('/wishes/:slug{[a-z0-9-]{1,60}}', (c) =>
  cached(c, async () => {
    const { wishes } = await loadTaxonomy(c.env.DB);
    const wish = wishes.find((x) => x.slug === c.req.param('slug'));
    if (!wish) return null;
    const i = listInput(c);
    const list = await listCards(c.env.DB, { q: i.q, wishId: wish.id, type: i.type || undefined, sort: i.sort, cursor: i.cursor });
    const v: ListView = {
      path: `/wishes/${wish.slug}`,
      title: wish.name,
      lead: `「${wish.name}」に関する商品・サービス`,
      crumbs: [{ href: '/wishes', label: '願いから探す' }, { label: wish.name }],
      ...i,
      chips: wishes.map((x) => ({ href: `/wishes/${x.slug}`, label: x.name, current: x.id === wish.id })),
      items: list.items,
      next: list.next,
    };
    return html(<ListPage conf={cfg(c.env)} v={v} />);
  })
);

site.get('/items/:id{[0-9]{1,10}}', (c) =>
  cached(c, async () => {
    const d = await loadListing(c.env.DB, Number(c.req.param('id')));
    return d ? html(<ItemPage conf={cfg(c.env)} d={d} />) : null;
  })
);

site.get('/sellers', (c) => cached(c, async () => html(<SellersPage conf={cfg(c.env)} sellers={await listSellers(c.env.DB)} />)));

site.get('/sellers/:id{[0-9]{1,10}}', (c) =>
  cached(c, async () => {
    const id = Number(c.req.param('id'));
    const seller = await loadSeller(c.env.DB, id);
    if (!seller) return null;
    const list = await listCards(c.env.DB, { sellerId: id, cursor: c.req.query('after') || '' });
    return html(<SellerPage conf={cfg(c.env)} seller={seller} items={list.items} next={list.next} />);
  })
);

// 固定ページ（本文はコード内。1 時間キャッシュ）
for (const path of Object.keys(PAGES)) {
  site.get(path, (c) => cached(c, async () => html(<StaticPage conf={cfg(c.env)} path={path} />), 3600));
}

// ============================================================
// コラム（docs/コラム設計.md）。全員に同じ内容なので 1 時間キャッシュする
// ============================================================
const COLUMN_TTL = 3600;

site.get('/column', (c) => cached(c, async () => html(<ColumnListPage conf={cfg(c.env)} items={await listColumns(c.env.DB)} />), COLUMN_TTL));

site.get('/column/category/:slug{[a-z]{1,20}}', (c) =>
  cached(
    c,
    async () => {
      const slug = c.req.param('slug');
      if (!(slug in COLUMN_CATEGORIES)) return null;
      const category = slug as ColumnCategory;
      return html(<ColumnListPage conf={cfg(c.env)} items={await listColumns(c.env.DB, { category })} category={category} />);
    },
    COLUMN_TTL
  )
);

site.get('/column/authors/:slug{[a-z0-9-]{1,60}}', (c) =>
  cached(
    c,
    async () => {
      const author = await loadAuthor(c.env.DB, c.req.param('slug'));
      if (!author) return null;
      return html(<ColumnAuthorPage conf={cfg(c.env)} author={author} items={await listColumns(c.env.DB, { authorId: author.id })} />);
    },
    COLUMN_TTL
  )
);

/** 記事の下に出す出品（同じ分野の新着 4 件）と、同じ分野のほかの記事 */
export async function columnExtras(db: D1Database, category: ColumnCategory, slug: string) {
  const { categories } = await loadTaxonomy(db);
  const parent = categories.find((x) => x.parent_id === null && x.slug === category);
  const ids = parent ? categories.filter((x) => x.parent_id === parent.id).map((x) => x.id) : [];
  const [listings, related] = await Promise.all([category !== 'guide' && !ids.length ? { items: [] } : listCards(db, { categoryIds: ids, limit: 4 }), listColumns(db, { category, exceptSlug: slug, limit: 3 })]);
  return { listings: listings.items, related };
}

site.get('/column/:slug{[a-z0-9-]{1,60}}', (c) =>
  cached(
    c,
    async () => {
      const d = await loadColumn(c.env.DB, { slug: c.req.param('slug') });
      if (!d) return null;
      const x = await columnExtras(c.env.DB, d.col.category, d.col.slug);
      return html(<ColumnArticlePage conf={cfg(c.env)} d={d} listings={x.listings} related={x.related} />);
    },
    COLUMN_TTL
  )
);

// robots.txt。公開前（SITE_INDEXABLE ≠ '1'）は全体を止めるが、Search Console がサイトマップを読めるよう /sitemap.xml だけ許可する
site.get('/robots.txt', (c) => {
  const conf = cfg(c.env);
  const body = conf.indexable
    ? `User-agent: *\nDisallow: /mahoroba_admin\n\nSitemap: ${conf.siteUrl}/sitemap.xml\n`
    : `User-agent: *\nAllow: /sitemap.xml\nDisallow: /\n\nSitemap: ${conf.siteUrl}/sitemap.xml\n`;
  return c.text(body, 200, { 'Cache-Control': 'public, max-age=3600' });
});

// サイトマップ（検索エンジン向け。公開中のページだけを並べる）
site.get('/sitemap.xml', async (c) => {
  const key = new Request(c.req.url);
  const hit = await caches.default.match(key);
  if (hit) return hit;
  const base = cfg(c.env).siteUrl;
  const db = c.env.DB;
  const [cats, wishes, cols, authors, items, sellers] = await db.batch<{ loc: string; lastmod: string | null }>([
    db.prepare("SELECT '/categories/' || slug AS loc, NULL AS lastmod FROM categories WHERE is_active = 1 ORDER BY sort_order, id LIMIT 200"),
    db.prepare("SELECT '/wishes/' || slug AS loc, NULL AS lastmod FROM wishes WHERE is_active = 1 ORDER BY sort_order, id LIMIT 50"),
    db.prepare("SELECT '/column/' || slug AS loc, COALESCE(modified_at, published_at) AS lastmod FROM columns WHERE status = 'published' ORDER BY published_at DESC LIMIT 1000"),
    db.prepare("SELECT '/column/authors/' || slug AS loc, NULL AS lastmod FROM column_authors ORDER BY id LIMIT 50"),
    db.prepare("SELECT '/items/' || l.id AS loc, l.published_at AS lastmod FROM listings l JOIN sellers s ON s.id = l.seller_id WHERE l.status = 'published' AND s.status = 'active' ORDER BY l.published_at DESC LIMIT 2000"),
    db.prepare("SELECT '/sellers/' || id AS loc, NULL AS lastmod FROM sellers WHERE status = 'active' ORDER BY id LIMIT 1000"),
  ]);
  const fixed = ['/', '/explore', '/categories', '/wishes', '/sellers', '/column', ...Object.keys(COLUMN_CATEGORIES).map((k) => `/column/category/${k}`), ...Object.keys(PAGES)].map((loc) => ({ loc, lastmod: null as string | null }));
  const rows = [...fixed, ...cols.results, ...authors.results, ...cats.results, ...wishes.results, ...items.results, ...sellers.results];
  const xml =
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    rows.map((r) => `<url><loc>${base}${r.loc}</loc>${r.lastmod ? `<lastmod>${r.lastmod.slice(0, 10)}</lastmod>` : ''}</url>`).join('\n') +
    '\n</urlset>\n';
  const res = new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=UTF-8', 'Cache-Control': `public, max-age=0, s-maxage=${COLUMN_TTL}` } });
  c.executionCtx.waitUntil(caches.default.put(key, res.clone()));
  return res;
});
