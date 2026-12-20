// マーケットプレイスの定数・型・公開ページ用のクエリ
import type { Cfg } from '../env';
import type { Lang } from './i18n';
import { searchHashes, srcHash } from './i18n';

export const LISTING_TYPES = ['goods', 'delivery', 'session'] as const;
export type ListingType = (typeof LISTING_TYPES)[number];
export const TYPE_LABEL: Record<ListingType, string> = { goods: '商品', delivery: '鑑定・納品', session: '実施サービス' };
export const TYPE_LONG_LABEL: Record<ListingType, string> = { goods: '物販型（商品を発送）', delivery: '納品型サービス（結果を納品）', session: '実施型サービス（実施して完了報告）' };

export const LISTING_STATUSES = ['draft', 'published', 'paused', 'suspended'] as const;
export type ListingStatus = (typeof LISTING_STATUSES)[number];
export const STATUS_LABEL: Record<ListingStatus, string> = { draft: '下書き', published: '公開中', paused: '出品停止', suspended: '公開停止' };

/** 形式ごとの項目（listings.details の JSON のキーと表示名） */
export const DETAIL_FIELDS: Record<ListingType, { key: string; label: string }[]> = {
  goods: [
    { key: 'stock', label: '在庫数' },
    { key: 'condition', label: '商品状態' },
    { key: 'shipping_method', label: '配送方法' },
    { key: 'shipping_fee', label: '配送料' },
    { key: 'ship_days', label: '発送予定日数' },
  ],
  delivery: [
    { key: 'method', label: '鑑定方法' },
    { key: 'required_info', label: '必要な購入者情報' },
    { key: 'delivery_format', label: '納品形式' },
    { key: 'delivery_days', label: '納品予定日数' },
  ],
  session: [
    { key: 'method', label: '実施方法' },
    { key: 'schedule', label: '実施予定日' },
    { key: 'scope', label: '提供範囲' },
    { key: 'report_method', label: '完了報告方法' },
  ],
};

/** 願いのアイコン名（public/assets/img/icons.svg の symbol id は `wish-<名前>`） */
export const WISH_ICONS = ['heart', 'ribbon', 'coin', 'key', 'flower', 'moon', 'clover', 'feather'] as const;

/** 出品者ごとの色（sellers.theme）。見た目は public/assets/site.css の .theme-<名前> */
export const THEMES: Record<string, string> = { fuji: '藤（紫）', sakura: '桜（ピンク）', kon: '紺', sora: '空（水色）', matcha: '抹茶（緑）', kohaku: '琥珀（黄）', akane: '茜（赤）', sumi: '墨（グレー）' };
export const themeOf = (t: string | null | undefined): string => (t && t in THEMES ? t : 'fuji');

export const yen = (n: number): string => '¥' + Math.max(0, Math.trunc(n)).toLocaleString('ja-JP');

/** 画像キーを URL にする。先頭が / のものはサイト同梱の静的ファイル、それ以外は R2（画像ドメイン） */
export const imageUrl = (conf: Cfg, key: string | null | undefined): string | null => (!key ? null : key.startsWith('/') ? key : `${conf.imageBaseUrl}/${key}`);

export type CardListing = {
  id: number;
  title: string;
  price: number;
  type: ListingType;
  image_key: string | null;
  category_name: string;
  seller_id: number;
  seller_name: string;
  seller_specialty: string;
  seller_avatar_key: string | null;
  seller_theme: string;
  published_at: string | null;
};
export type TopCategory = { slug: string; name: string; description: string; image_key: string | null };
export type TopWish = { slug: string; name: string; icon: string; image_key: string | null };
export type TopSeller = { id: number; name: string; reading: string; specialty: string; bio: string; avatar_key: string | null; theme: string };

/**
 * 物販は海外へ配送しないため、日本語以外のページには出さない（申し込みも受けない）
 * lang を受け取るクエリは、日本語以外のときに下の条件を足す
 */
export const GOODS_CATEGORIES = ['stone', 'charm'];
const noGoods = (lang?: Lang | ''): string => (lang ? " AND l.type <> 'goods'" : '');

const CARD_SELECT = `SELECT l.id, l.title, l.price, l.type, l.image_key, l.published_at,
        COALESCE(p.name, c.name) AS category_name,
        s.id AS seller_id, s.name AS seller_name, s.specialty AS seller_specialty, s.avatar_key AS seller_avatar_key, s.theme AS seller_theme
   FROM listings l
   JOIN sellers s ON s.id = l.seller_id
   JOIN categories c ON c.id = l.category_id
   LEFT JOIN categories p ON p.id = c.parent_id`;

/** トップページに出すデータをまとめて取得する（1 往復。どのクエリもインデックスで引ける件数だけ読む） */
export async function loadTop(db: D1Database, lang?: Lang | '') {
  const g = noGoods(lang);
  const [categories, wishes, featured, latest, sellers] = await db.batch([
    db.prepare('SELECT slug, name, description, image_key FROM categories WHERE parent_id IS NULL AND is_active = 1 ORDER BY sort_order, id LIMIT 8'),
    db.prepare('SELECT slug, name, icon, image_key FROM wishes WHERE is_active = 1 ORDER BY sort_order, id LIMIT 12'),
    db.prepare(`${CARD_SELECT} WHERE l.status = 'published' AND l.is_featured = 1 AND s.status = 'active'${g} ORDER BY l.featured_order, l.id LIMIT 12`),
    db.prepare(`${CARD_SELECT} WHERE l.status = 'published' AND s.status = 'active'${g} ORDER BY l.published_at DESC LIMIT 16`),
    db.prepare(`SELECT id, name, reading, specialty, bio, avatar_key, theme FROM sellers s WHERE is_featured = 1 AND status = 'active'${lang ? " AND EXISTS (SELECT 1 FROM listings l WHERE l.seller_id = s.id AND l.status = 'published' AND l.type <> 'goods')" : ''} ORDER BY featured_order, id LIMIT 16`),
  ]);
  return {
    categories: (categories.results as TopCategory[]).filter((x) => !lang || !GOODS_CATEGORIES.includes(x.slug)),
    wishes: wishes.results as TopWish[],
    featured: featured.results as CardListing[],
    // 「おすすめ」に出したものは「新着」から外す（同じカードが 2 回並ばないようにする）
    latest: (latest.results as CardListing[]).filter((l) => !(featured.results as CardListing[]).some((f) => f.id === l.id)).slice(0, 8),
    sellers: sellers.results as TopSeller[],
  };
}
export type TopData = Awaited<ReturnType<typeof loadTop>>;

// ============================================================
// 一覧・詳細（公開ページ）
// ============================================================
export const LIST_PER_PAGE = 24;
export const SORTS = { new: '新着順', price_asc: '価格の安い順', price_desc: '価格の高い順' } as const;
export type Sort = keyof typeof SORTS;
export type ListFilter = { q?: string; categoryIds?: number[]; wishId?: number; type?: ListingType; sellerId?: number; sort?: Sort; cursor?: string; limit?: number; lang?: Lang | '' };

/** 公開中の出品を条件で引く。ページ送りは「前のページの最後の行より後ろ」を引く方式（OFFSET を使わない） */
export async function listCards(db: D1Database, f: ListFilter): Promise<{ items: CardListing[]; next: string | null }> {
  const where = ["l.status = 'published'", "s.status = 'active'"];
  const binds: (string | number)[] = [];
  if (f.lang) where.push("l.type <> 'goods'");
  if (f.q && f.lang) {
    // 日本語以外では、訳した名前から探す（訳文のハッシュと、出品の名前のハッシュを突き合わせる）
    const [hashes, { results: titles }] = await Promise.all([searchHashes(db, f.lang, f.q), db.prepare("SELECT id, title FROM listings WHERE status = 'published' AND type <> 'goods' ORDER BY published_at DESC LIMIT 1000").all<{ id: number; title: string }>()]);
    const ids = titles.filter((x) => hashes.has(srcHash(x.title.trim())) || x.title.toLowerCase().includes(f.q!.toLowerCase())).map((x) => x.id);
    if (!ids.length) return { items: [], next: null };
    const part = ids.slice(0, 80);
    where.push(`l.id IN (${part.map(() => '?').join(',')})`);
    binds.push(...part);
  } else if (f.q) {
    where.push("l.title LIKE ? ESCAPE '\\'");
    binds.push(`%${f.q.replace(/[\\%_]/g, (m) => '\\' + m)}%`);
  }
  if (f.categoryIds && f.categoryIds.length) {
    where.push(`l.category_id IN (${f.categoryIds.map(() => '?').join(',')})`);
    binds.push(...f.categoryIds);
  }
  if (f.wishId) {
    where.push('EXISTS (SELECT 1 FROM listing_wishes w WHERE w.listing_id = l.id AND w.wish_id = ?)');
    binds.push(f.wishId);
  }
  if (f.type) {
    where.push('l.type = ?');
    binds.push(f.type);
  }
  if (f.sellerId) {
    where.push('l.seller_id = ?');
    binds.push(f.sellerId);
  }
  const sort: Sort = f.sort && f.sort in SORTS ? f.sort : 'new';
  // 並び順は固定の 3 通りだけ（入力から SQL を組み立てない）
  const col = sort === 'new' ? 'l.published_at' : 'l.price';
  const desc = sort !== 'price_asc';
  const m = /^(.{1,40})~(\d{1,15})$/.exec(f.cursor || '');
  if (m) {
    const v: string | number = sort === 'new' ? m[1] : Number(m[1]);
    if (sort === 'new' || Number.isFinite(v)) {
      where.push(`(${col} ${desc ? '<' : '>'} ? OR (${col} = ? AND l.id ${desc ? '<' : '>'} ?))`);
      binds.push(v, v, Number(m[2]));
    }
  }
  const limit = Math.min(48, Math.max(1, f.limit ?? LIST_PER_PAGE));
  const { results } = await db
    .prepare(`${CARD_SELECT} WHERE ${where.join(' AND ')} ORDER BY ${col} ${desc ? 'DESC' : 'ASC'}, l.id ${desc ? 'DESC' : 'ASC'} LIMIT ?`)
    .bind(...binds, limit + 1)
    .all<CardListing>();
  const items = results.slice(0, limit);
  const last = items[items.length - 1];
  return { items, next: results.length > limit && last ? `${sort === 'new' ? last.published_at : last.price}~${last.id}` : null };
}

export type Category = { id: number; parent_id: number | null; slug: string; name: string; description: string; image_key: string | null };
export type Wish = { id: number; slug: string; name: string; icon: string; image_key: string | null };

/** カテゴリー（大・小）と願いをまとめて取得する（合わせて数十行） */
export async function loadTaxonomy(db: D1Database, lang?: Lang | ''): Promise<{ categories: Category[]; wishes: Wish[] }> {
  const [c, w] = await db.batch([
    db.prepare('SELECT id, parent_id, slug, name, description, image_key FROM categories WHERE is_active = 1 ORDER BY sort_order, id LIMIT 200'),
    db.prepare('SELECT id, slug, name, icon, image_key FROM wishes WHERE is_active = 1 ORDER BY sort_order, id LIMIT 50'),
  ]);
  const all = c.results as Category[];
  // 日本語以外では、物販だけの大カテゴリーとその下を外す
  const hidden = new Set(lang ? all.filter((x) => x.parent_id === null && GOODS_CATEGORIES.includes(x.slug)).map((x) => x.id) : []);
  return { categories: all.filter((x) => !hidden.has(x.id) && !hidden.has(x.parent_id ?? 0)), wishes: w.results as Wish[] };
}

export type SellerProfile = { id: number; name: string; reading: string; specialty: string; bio: string; avatar_key: string | null; theme: string; created_at: string; has_service?: number };
export type ListingDetail = {
  id: number;
  seller_id: number;
  type: ListingType;
  title: string;
  description: string;
  price: number;
  image_key: string | null;
  details: string;
  notes: string;
  is_demo: number;
  published_at: string | null;
  category_name: string;
  category_slug: string;
  parent_name: string | null;
  parent_slug: string | null;
};

/** 商品・サービス詳細に出すデータ（1 往復） */
export async function loadListing(db: D1Database, id: number, lang?: Lang | '') {
  const [l, images, wishes, seller, others] = await db.batch([
    db
      .prepare(
        `SELECT l.id, l.seller_id, l.type, l.title, l.description, l.price, l.image_key, l.details, l.notes, l.is_demo, l.published_at,
                c.name AS category_name, c.slug AS category_slug, p.name AS parent_name, p.slug AS parent_slug
           FROM listings l JOIN sellers s ON s.id = l.seller_id JOIN categories c ON c.id = l.category_id LEFT JOIN categories p ON p.id = c.parent_id
          WHERE l.id = ? AND l.status = 'published' AND s.status = 'active'`
      )
      .bind(id),
    db.prepare('SELECT key FROM listing_images WHERE listing_id = ? ORDER BY sort_order, id LIMIT 10').bind(id),
    db.prepare('SELECT w.slug, w.name FROM listing_wishes lw JOIN wishes w ON w.id = lw.wish_id WHERE lw.listing_id = ? ORDER BY w.sort_order LIMIT 12').bind(id),
    db.prepare('SELECT s.id, s.name, s.reading, s.specialty, s.bio, s.avatar_key, s.theme, s.created_at FROM sellers s WHERE s.id = (SELECT seller_id FROM listings WHERE id = ?)').bind(id),
    db.prepare(`${CARD_SELECT} WHERE l.seller_id = (SELECT seller_id FROM listings WHERE id = ?) AND l.id <> ? AND l.status = 'published' AND s.status = 'active'${noGoods(lang)} ORDER BY l.published_at DESC LIMIT 4`).bind(id, id),
  ]);
  const listing = (l.results as ListingDetail[])[0];
  const s = (seller.results as SellerProfile[])[0];
  if (!listing || !s) return null;
  return { listing, images: (images.results as { key: string }[]).map((r) => r.key), wishes: wishes.results as { slug: string; name: string }[], seller: s, others: others.results as CardListing[] };
}
export type ListingData = NonNullable<Awaited<ReturnType<typeof loadListing>>>;

export const loadSeller = (db: D1Database, id: number) =>
  // 公開中の出品が 1 件も無い出品者（登録しただけ・審査前）はページを出さない
  db
    .prepare("SELECT id, name, reading, specialty, bio, avatar_key, theme, created_at, EXISTS (SELECT 1 FROM listings l WHERE l.seller_id = s.id AND l.status = 'published' AND l.type <> 'goods') AS has_service FROM sellers s WHERE id = ? AND status = 'active' AND EXISTS (SELECT 1 FROM listings l WHERE l.seller_id = s.id AND l.status = 'published')")
    .bind(id)
    .first<SellerProfile>();

export async function listSellers(db: D1Database, lang?: Lang | ''): Promise<(SellerProfile & { listing_count: number })[]> {
  const { results } = await db
    .prepare(
      `SELECT s.id, s.name, s.reading, s.specialty, s.bio, s.avatar_key, s.theme, s.created_at,
              (SELECT COUNT(*) FROM listings l WHERE l.seller_id = s.id AND l.status = 'published'${noGoods(lang)}) AS listing_count
         FROM sellers s WHERE s.status = 'active' AND EXISTS (SELECT 1 FROM listings l WHERE l.seller_id = s.id AND l.status = 'published'${noGoods(lang)}) ORDER BY s.is_featured DESC, s.featured_order, s.id LIMIT 60`
    )
    .all<SellerProfile & { listing_count: number }>();
  return results;
}

export const REQUEST_STATUS: Record<string, string> = { requested: '申込', accepted: '承諾', in_progress: '進行中', delivered: '納品・発送済み', completed: '完了', declined: '辞退', cancelled: 'キャンセル' };
export const REPORT_REASONS = ['効果の保証・誇大な表現', '不安をあおる表現', '商品説明と内容が違う', '権利の侵害', 'その他'] as const;
