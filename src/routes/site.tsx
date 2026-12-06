// 公開サイトのルート（ログイン不要のページ）。会員まわりは routes/member.tsx
import { Hono } from 'hono';
import type { Context } from 'hono';
import type { AppEnv } from '../env';
import { cfg } from '../env';
import type { ListingType, Sort } from '../lib/market';
import { LISTING_TYPES, SORTS, listCards, listSellers, loadListing, loadSeller, loadTaxonomy, loadTop } from '../lib/market';
import type { ListView } from '../views/site/browse';
import { CategoriesPage, ItemPage, ListPage, SellerPage, SellersPage, WishesPage } from '../views/site/browse';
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
