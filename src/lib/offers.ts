// 専用オファー: 出品者が購入希望のやり取りの中で、自分の出品を相手 1 人だけに個別の価格で提案する
// - 受けると、その価格の新しい購入希望（承諾済み）ができる。代金の授受はしない
// - 見送られたあとは、相手からメッセージが来るまで次を送れない（繰り返しの勧誘の禁止）
import type { ListingType } from './market';
import { cleanBody } from './messages';
import { digits, nowIso } from './util';

export type Offer = { id: number; listing_id: number; title: string; type: ListingType; price: number; body: string; status: 'offered' | 'accepted' | 'declined' | 'withdrawn'; expires_at: string; created_at: string; new_request_id: number | null };
export type OfferListing = { id: number; title: string; price: number };
export type OfferValues = { listing_id: number; price: string; days: number; body: string };

export const OFFER_DAYS = [3, 7, 14];
export const OFFER_BODY_MAX = 1000;
/** 出品者 1 人が 24 時間に送れる件数 */
const OFFERS_PER_DAY = 20;

const LABEL: Record<Offer['status'], string> = { offered: '返事待ち', accepted: '成立', declined: '見送り', withdrawn: '取り下げ' };
export const offerLive = (o: Offer): boolean => o.status === 'offered' && o.expires_at > nowIso();
export const offerLabel = (o: Offer): string => (o.status === 'offered' && !offerLive(o) ? '期限切れ' : LABEL[o.status]);
/** 日本時間の日付（2026年12月31日） */
export const offerDate = (iso: string): string => {
  const d = new Date(new Date(iso).getTime() + 9 * 3600000);
  return `${d.getUTCFullYear()}年${d.getUTCMonth() + 1}月${d.getUTCDate()}日`;
};
/** 辞退・キャンセルになった購入希望からは送れない。完了したものからは送れる */
export const canOffer = (requestStatus: string): boolean => !['declined', 'cancelled'].includes(requestStatus);

export async function requestOffers(db: D1Database, requestId: number): Promise<Offer[]> {
  const { results } = await db
    .prepare(
      `SELECT o.id, o.listing_id, l.title, l.type, o.price, o.body, o.status, o.expires_at, o.created_at, n.id AS new_request_id
         FROM offers o JOIN listings l ON l.id = o.listing_id LEFT JOIN purchase_requests n ON n.offer_id = o.id
        WHERE o.request_id = ? ORDER BY o.id DESC LIMIT 20`
    )
    .bind(requestId)
    .all<Offer>();
  return results;
}

/** オファーに使える出品（自分の公開中のもの） */
export async function offerListings(db: D1Database, sellerId: number): Promise<OfferListing[]> {
  const { results } = await db.prepare("SELECT id, title, price FROM listings WHERE seller_id = ? AND status = 'published' ORDER BY price DESC, id DESC LIMIT 200").bind(sellerId).all<OfferListing>();
  return results;
}

export function readOffer(b: Record<string, unknown>): OfferValues {
  const s = (k: string) => (typeof b[k] === 'string' ? (b[k] as string).trim() : '');
  return { listing_id: Number(s('listing_id')) || 0, price: digits(s('price').slice(0, 20)), days: Number(s('days')) || 7, body: (cleanBody(b.body) ?? '').slice(0, OFFER_BODY_MAX) };
}

/** オファーを作る。送れないときは理由を返す */
export async function createOffer(db: D1Database, req: { id: number; seller_id: number; status: string }, v: OfferValues, adminId: number | null): Promise<{ title: string; expires_at: string } | { errors: string[] }> {
  const price = Number(v.price || NaN);
  const errors: string[] = [];
  if (!canOffer(req.status)) return { errors: ['辞退・キャンセルになった購入希望には、オファーを送れません。'] };
  if (!Number.isInteger(price) || price < 100 || price > 9999999) errors.push('価格は 100〜9,999,999 円の整数で入力してください');
  if (!OFFER_DAYS.includes(v.days)) errors.push('有効期限を選んでください');
  if (!v.body) errors.push('オファーの内容を入力してください');
  const now = nowIso();
  const [l, s] = await db.batch([
    db.prepare("SELECT title FROM listings WHERE id = ? AND seller_id = ? AND status = 'published'").bind(v.listing_id, req.seller_id),
    db
      .prepare(
        `SELECT (SELECT COUNT(*) FROM offers WHERE seller_id = ? AND created_at > ?) AS today,
                EXISTS (SELECT 1 FROM offers WHERE request_id = ? AND status = 'offered' AND expires_at > ?) AS live,
                EXISTS (SELECT 1 FROM offers d WHERE d.request_id = ? AND d.status = 'declined'
                         AND NOT EXISTS (SELECT 1 FROM messages m WHERE m.request_id = d.request_id AND m.sender = 'buyer' AND m.created_at > d.responded_at)) AS refused,
                EXISTS (SELECT 1 FROM purchase_requests r JOIN users u ON u.id = r.buyer_id WHERE r.id = ? AND u.status = 'active' AND u.deleted_at IS NULL) AS buyer_ok`
      )
      .bind(req.seller_id, new Date(Date.now() - 86400000).toISOString(), req.id, now, req.id, req.id),
  ]);
  const title = (l.results as { title: string }[])[0]?.title;
  const st = (s.results as { today: number; live: number; refused: number; buyer_ok: number }[])[0];
  if (!title) errors.push('オファーする出品を選んでください');
  if (!st?.buyer_ok) errors.push('相手の会員が利用を終了しているため、オファーを送れません。');
  else if (st.live) errors.push('返事待ちのオファーがあります。内容を変えるときは、取り下げてから送り直してください。');
  else if (st.refused) errors.push('前のオファーが見送られています。相手からメッセージが届くまで、次のオファーは送れません。');
  else if (st.today >= OFFERS_PER_DAY) errors.push('1 日に送れるオファーの上限に達しました。時間をおいてからお試しください。');
  if (errors.length || !title) return { errors };
  // 期限は、日本時間で N 日後の終わりまで
  const expires = new Date(new Date(new Date(Date.now() + 9 * 3600000 + v.days * 86400000).toISOString().slice(0, 10) + 'T23:59:59+09:00').getTime()).toISOString();
  // 二重送信されても、返事待ちは 1 件だけにする
  const res = await db
    .prepare(
      `INSERT INTO offers (request_id, listing_id, seller_id, buyer_id, price, body, expires_at, author_admin_id, created_at)
       SELECT r.id, ?, r.seller_id, r.buyer_id, ?, ?, ?, ?, ? FROM purchase_requests r
        WHERE r.id = ? AND r.seller_id = ? AND NOT EXISTS (SELECT 1 FROM offers WHERE request_id = r.id AND status = 'offered' AND expires_at > ?)`
    )
    .bind(v.listing_id, price, v.body, expires, adminId, now, req.id, req.seller_id, now)
    .run();
  return res.meta.changes ? { title, expires_at: expires } : { errors: ['返事待ちのオファーがあります。内容を変えるときは、取り下げてから送り直してください。'] };
}

/** 出品者がオファーを取り下げる。取り下げたら true */
export async function withdrawOffer(db: D1Database, sellerId: number, requestId: number, offerId: number): Promise<boolean> {
  const res = await db.prepare("UPDATE offers SET status = 'withdrawn', responded_at = ? WHERE id = ? AND request_id = ? AND seller_id = ? AND status = 'offered'").bind(nowIso(), offerId, requestId, sellerId).run();
  return res.meta.changes > 0;
}

export async function declineOffer(db: D1Database, buyerId: number, offerId: number): Promise<boolean> {
  const res = await db.prepare("UPDATE offers SET status = 'declined', responded_at = ? WHERE id = ? AND buyer_id = ? AND status = 'offered'").bind(nowIso(), offerId, buyerId).run();
  return res.meta.changes > 0;
}

/**
 * オファーを受ける。承諾済みの購入希望を 1 件作り、その id を返す（受けられないときは null）。
 * もとの購入希望が同じ出品でまだ「申込」のときは、二重にならないよう取り消す
 */
export async function acceptOffer(db: D1Database, buyerId: number, offerId: number): Promise<{ requestId: number; isNew: boolean } | null> {
  const now = nowIso();
  const [upd] = await db.batch([
    db
      .prepare(
        `UPDATE offers SET status = 'accepted', responded_at = ? WHERE id = ? AND buyer_id = ? AND status = 'offered' AND expires_at > ?
            AND EXISTS (SELECT 1 FROM listings l JOIN sellers s ON s.id = l.seller_id WHERE l.id = offers.listing_id AND l.status = 'published' AND s.status = 'active')`
      )
      .bind(now, offerId, buyerId, now),
    db
      .prepare(
        `INSERT INTO purchase_requests (listing_id, buyer_id, seller_id, status, offer_id)
         SELECT o.listing_id, o.buyer_id, o.seller_id, 'accepted', o.id FROM offers o
          WHERE o.id = ? AND o.buyer_id = ? AND o.status = 'accepted' AND NOT EXISTS (SELECT 1 FROM purchase_requests r WHERE r.offer_id = o.id)`
      )
      .bind(offerId, buyerId),
    db
      .prepare(
        `UPDATE purchase_requests SET status = 'cancelled', updated_at = ? WHERE status = 'requested' AND buyer_id = ?
            AND EXISTS (SELECT 1 FROM offers o WHERE o.id = ? AND o.status = 'accepted' AND o.request_id = purchase_requests.id AND o.listing_id = purchase_requests.listing_id)`
      )
      .bind(now, buyerId, offerId),
  ]);
  const row = await db.prepare('SELECT id FROM purchase_requests WHERE offer_id = ? AND buyer_id = ?').bind(offerId, buyerId).first<{ id: number }>();
  return row ? { requestId: row.id, isNew: upd.meta.changes > 0 } : null;
}
