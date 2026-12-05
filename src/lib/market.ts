// マーケットプレイスの定数・型・公開ページ用のクエリ
import type { Cfg } from '../env';

export const LISTING_TYPES = ['goods', 'delivery', 'session'] as const;
export type ListingType = (typeof LISTING_TYPES)[number];
export const TYPE_LABEL: Record<ListingType, string> = { goods: '商品', delivery: '鑑定・納品', session: '実施サービス' };
export const TYPE_LONG_LABEL: Record<ListingType, string> = { goods: '物販型（商品を発送）', delivery: '納品型サービス（結果を納品）', session: '実施型サービス（実施して完了報告）' };

export const LISTING_STATUSES = ['draft', 'pending', 'published', 'paused', 'rejected', 'suspended'] as const;
export type ListingStatus = (typeof LISTING_STATUSES)[number];
export const STATUS_LABEL: Record<ListingStatus, string> = { draft: '下書き', pending: '審査待ち', published: '公開中', paused: '出品停止', rejected: '差し戻し', suspended: '公開停止' };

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
};
export type TopCategory = { slug: string; name: string; description: string; image_key: string | null };
export type TopWish = { slug: string; name: string; icon: string; image_key: string | null };
export type TopSeller = { id: number; name: string; reading: string; specialty: string; bio: string; avatar_key: string | null };

const CARD_SELECT = `SELECT l.id, l.title, l.price, l.type, l.image_key,
        COALESCE(p.name, c.name) AS category_name,
        s.id AS seller_id, s.name AS seller_name, s.specialty AS seller_specialty, s.avatar_key AS seller_avatar_key
   FROM listings l
   JOIN sellers s ON s.id = l.seller_id
   JOIN categories c ON c.id = l.category_id
   LEFT JOIN categories p ON p.id = c.parent_id`;

/** トップページに出すデータをまとめて取得する（1 往復。どのクエリもインデックスで引ける件数だけ読む） */
export async function loadTop(db: D1Database) {
  const [categories, wishes, featured, latest, sellers] = await db.batch([
    db.prepare('SELECT slug, name, description, image_key FROM categories WHERE parent_id IS NULL AND is_active = 1 ORDER BY sort_order, id LIMIT 8'),
    db.prepare('SELECT slug, name, icon, image_key FROM wishes WHERE is_active = 1 ORDER BY sort_order, id LIMIT 12'),
    db.prepare(`${CARD_SELECT} WHERE l.status = 'published' AND l.is_featured = 1 AND s.status = 'active' ORDER BY l.featured_order, l.id LIMIT 8`),
    db.prepare(`${CARD_SELECT} WHERE l.status = 'published' AND s.status = 'active' ORDER BY l.published_at DESC LIMIT 16`),
    db.prepare("SELECT id, name, reading, specialty, bio, avatar_key FROM sellers WHERE is_featured = 1 AND status = 'active' ORDER BY featured_order, id LIMIT 4"),
  ]);
  return {
    categories: categories.results as TopCategory[],
    wishes: wishes.results as TopWish[],
    featured: featured.results as CardListing[],
    // 「おすすめ」に出したものは「新着」から外す（同じカードが 2 回並ばないようにする）
    latest: (latest.results as CardListing[]).filter((l) => !(featured.results as CardListing[]).some((f) => f.id === l.id)).slice(0, 8),
    sellers: sellers.results as TopSeller[],
  };
}
export type TopData = Awaited<ReturnType<typeof loadTop>>;
