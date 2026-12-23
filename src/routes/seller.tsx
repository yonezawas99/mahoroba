// 出品者メニュー（登録・プロフィール・出品の管理・届いた購入希望）と、メッセージ・通知のルート
// - 会員まわりと同じく no-store。更新系は Origin の一致で CSRF を防ぐ
// - 出品は必ず「自分の出品者 id のもの」だけを読み書きする（WHERE seller_id = ? を外さない）
import { Hono } from 'hono';
import type { AppEnv } from '../env';
import { cfg } from '../env';
import { saveImage } from '../lib/images';
import type { ListingStatus, ListingType } from '../lib/market';
import { DETAIL_FIELDS, LISTING_TYPES, REQUEST_STATUS, loadTaxonomy, themeOf, yen } from '../lib/market';
import type { Member } from '../lib/member';
import { adminEmails, loadMember } from '../lib/member';
import { cleanBody, overDailyLimit, requestThread, supportThread } from '../lib/messages';
import { notify } from '../lib/notify';
import type { OfferValues } from '../lib/offers';
import { createOffer, offerDate, offerListings, readOffer, requestOffers, withdrawOffer } from '../lib/offers';
import { sendMail } from '../lib/ses';
import { digits, nowIso } from '../lib/util';
import { MessagePage, requestOpen } from '../views/site/member';
import type { AnnouncementRow, ListingValues, MyListing, NotificationRow, SellerRequestRow, SellerValues, ThreadRow } from '../views/site/seller';
import {
  MAX_LISTING_IMAGES,
  MessagesPage,
  NotificationsPage,
  SELLER_NEXT,
  SellerGuidePage,
  SellerHomePage,
  SellerListingFormPage,
  SellerListingsPage,
  SellerProfilePage,
  SellerRequestDetailPage,
  SellerRequestsPage,
  SellerStartPage,
  SellerSuspendedPage,
  SellerTypePage,
  SupportPage,
} from '../views/site/seller';
import type { C } from './member';
import { NOTICE as MEMBER_NOTICE, need, originGuard, page, str } from './member';
import { notFound, purgeListingPages } from './site';

export const seller = new Hono<AppEnv>();
seller.use('*', originGuard);

type MultiBody = Record<string, string | File | (string | File)[]>;
const MEMBER_IMAGE_BYTES = 5 * 1024 * 1024;
const NOTICE: Record<string, string> = {
  ...MEMBER_NOTICE,
  registered: '出品者として登録しました。さっそく出品してみましょう。',
  draft: '下書きとして保存しました。',
  submitted: '公開しました。',
  updated: '更新しました。',
  paused: '出品を止めました。',
  resumed: '出品を再開しました。',
  deleted: '削除しました。',
  status: '状態を更新しました。',
  offered: 'オファーを送りました。',
  withdrawn: 'オファーを取り下げました。',
};
const notice = (c: C) => NOTICE[c.req.query('m') || ''];

/** 運営あての通知メール（応答は待たせない） */
function mailAdmins(c: C, subject: string, text: string) {
  const conf = cfg(c.env);
  c.executionCtx.waitUntil(adminEmails(c.env.DB).then((to) => (to.length ? sendMail(c.env, { to, subject: `【${conf.siteName} 管理】${subject}`, text: `${text}\n\n${conf.siteUrl}/mahoroba_admin` }) : null)));
}

type SellerRow = SellerValues & { id: number; status: 'active' | 'suspended'; suspended_reason: string; listing_limit: number; daily_limit: number; listing_blocked: number; listing_blocked_reason: string };

/** 新しい出品を止められているときの案内 */
const blockedText = (s: SellerRow) => `運営が新しい出品を止めています。${s.listing_blocked_reason ? `理由: ${s.listing_blocked_reason}` : ''}`;

/** 出品者メニュー用。未ログイン → ログイン、未登録 → 登録画面、利用停止 → 案内 */
async function needSeller(c: C): Promise<{ me: Member; seller: SellerRow } | Response> {
  const me = await need(c);
  if (me instanceof Response) return me;
  if (!me.seller_id) return c.redirect('/seller/start');
  const row = await c.env.DB.prepare('SELECT id, name, reading, specialty, bio, avatar_key, theme, status, suspended_reason, listing_limit, daily_limit, listing_blocked, listing_blocked_reason FROM sellers WHERE id = ? AND user_id = ?').bind(me.seller_id, me.id).first<SellerRow>();
  if (!row) return c.redirect('/seller/start');
  if (row.status !== 'active') return page(c, <SellerSuspendedPage conf={cfg(c.env)} me={me} reason={row.suspended_reason} />, 403);
  return { me, seller: row };
}

// ============================================================
// 出品者登録・プロフィール
// ============================================================
const BLANK_SELLER: SellerValues = { name: '', reading: '', specialty: '', bio: '', avatar_key: null, theme: 'fuji' };

async function readSeller(c: C, b: MultiBody, current: SellerValues): Promise<{ v: SellerValues; errors: string[] }> {
  const s = b as Record<string, string | File>;
  const v: SellerValues = { name: str(s, 'name', 40), reading: str(s, 'reading', 40), specialty: str(s, 'specialty', 40), bio: str(s, 'bio', 2000), avatar_key: current.avatar_key, theme: themeOf(str(s, 'theme', 20)) };
  const errors: string[] = [];
  if (!v.name) errors.push('出品者名を入力してください');
  if (!v.specialty) errors.push('専門分野を入力してください');
  if (v.bio.length < 20) errors.push('自己紹介を 20 字以上で入力してください');
  const f = b.avatar;
  if (!errors.length && f instanceof File && f.size > 0) {
    const r = await saveImage(c.env, f, null, MEMBER_IMAGE_BYTES);
    if (r.ok) v.avatar_key = r.key;
    else errors.push(r.error);
  }
  return { v, errors };
}

seller.get('/seller/start', async (c) => {
  const me = await loadMember(c);
  const conf = cfg(c.env);
  if (!me) return page(c, <SellerGuidePage conf={conf} />);
  if (me.seller_id) return c.redirect('/seller');
  if (!me.email_verified_at) return page(c, <MessagePage conf={conf} path="/seller/start" title="メールアドレスの確認が必要です" text="出品をはじめるには、登録時にお送りしたメールのリンクを開いて、メールアドレスの確認を完了してください。" link={{ href: '/account', label: 'マイページへ' }} />);
  return page(c, <SellerStartPage conf={conf} me={me} v={{ ...BLANK_SELLER, name: me.display_name }} />);
});

seller.post('/seller/start', async (c) => {
  const me = await need(c);
  if (me instanceof Response) return me;
  if (me.seller_id) return c.redirect('/seller');
  if (!me.email_verified_at) return c.redirect('/seller/start');
  const b = (await c.req.parseBody()) as MultiBody;
  const { v, errors } = await readSeller(c, b, BLANK_SELLER);
  if (!str(b as Record<string, string | File>, 'agree', 5)) errors.push('出品ガイドラインと利用規約への同意が必要です');
  if (errors.length) return page(c, <SellerStartPage conf={cfg(c.env)} me={me} v={v} errors={errors} />, 400);
  // user_id は UNIQUE。二重送信されても 1 人 1 つしか作られない
  await c.env.DB.prepare('INSERT OR IGNORE INTO sellers (user_id, name, reading, specialty, bio, avatar_key, theme, is_managed) VALUES (?, ?, ?, ?, ?, ?, ?, 0)').bind(me.id, v.name, v.reading, v.specialty, v.bio, v.avatar_key, v.theme).run();
  mailAdmins(c, '出品者の登録がありました', `出品者名: ${v.name}\n専門分野: ${v.specialty}\n会員: ${me.display_name}`);
  return c.redirect('/seller?m=registered');
});

seller.get('/seller', async (c) => {
  const s = await needSeller(c);
  if (s instanceof Response) return s;
  const db = c.env.DB;
  const [byStatus, n] = await db.batch([
    db.prepare('SELECT status, COUNT(*) AS n FROM listings WHERE seller_id = ? GROUP BY status').bind(s.seller.id),
    db
      .prepare(
        `SELECT (SELECT COUNT(*) FROM purchase_requests WHERE seller_id = ? AND status = 'requested') AS new_requests,
                (SELECT COUNT(*) FROM purchase_requests WHERE seller_id = ? AND status IN ('accepted','in_progress','delivered')) AS open_requests,
                (SELECT COUNT(*) FROM favorites f JOIN listings l ON l.id = f.listing_id WHERE l.seller_id = ?) AS favorites`
      )
      .bind(s.seller.id, s.seller.id, s.seller.id),
  ]);
  const counts = Object.fromEntries((byStatus.results as { status: string; n: number }[]).map((r) => [r.status, r.n]));
  const row = (n.results as { new_requests: number; open_requests: number; favorites: number }[])[0];
  return page(c, <SellerHomePage conf={cfg(c.env)} me={s.me} notice={notice(c)} home={{ name: s.seller.name, counts, newRequests: row?.new_requests ?? 0, openRequests: row?.open_requests ?? 0, favorites: row?.favorites ?? 0 }} />);
});

seller.get('/seller/profile', async (c) => {
  const s = await needSeller(c);
  return s instanceof Response ? s : page(c, <SellerProfilePage conf={cfg(c.env)} me={s.me} v={s.seller} notice={notice(c)} />);
});

seller.post('/seller/profile', async (c) => {
  const s = await needSeller(c);
  if (s instanceof Response) return s;
  const { v, errors } = await readSeller(c, (await c.req.parseBody()) as MultiBody, s.seller);
  if (errors.length) return page(c, <SellerProfilePage conf={cfg(c.env)} me={s.me} v={v} errors={errors} />, 400);
  await c.env.DB.prepare('UPDATE sellers SET name = ?, reading = ?, specialty = ?, bio = ?, avatar_key = ?, theme = ?, updated_at = ? WHERE id = ? AND user_id = ?').bind(v.name, v.reading, v.specialty, v.bio, v.avatar_key, v.theme, nowIso(), s.seller.id, s.me.id).run();
  return c.redirect('/seller/profile?m=saved');
});

// ============================================================
// 出品の管理
// ============================================================
seller.get('/seller/listings', async (c) => {
  const s = await needSeller(c);
  if (s instanceof Response) return s;
  const { results } = await c.env.DB.prepare(
    `SELECT l.id, l.title, l.price, l.type, l.status, l.image_key, l.review_note, l.updated_at,
            (SELECT COUNT(*) FROM favorites f WHERE f.listing_id = l.id) AS favorites,
            (SELECT COUNT(*) FROM purchase_requests r WHERE r.listing_id = l.id) AS requests
       FROM listings l WHERE l.seller_id = ? ORDER BY l.id DESC LIMIT ?`
  )
    .bind(s.seller.id, LIST_MAX)
    .all<MyListing>();
  const e = c.req.query('e');
  const errors = e === 'limit' ? [`出品できるのは ${s.seller.listing_limit} 件までです。不要な出品を削除するか、運営へのメッセージでご相談ください。`] : e === 'daily' ? [`新しく出品できるのは 24 時間に ${s.seller.daily_limit} 件までです。時間をおいてからお試しください。`] : e === 'blocked' ? [blockedText(s.seller)] : s.seller.listing_blocked ? [blockedText(s.seller)] : undefined;
  return page(c, <SellerListingsPage conf={cfg(c.env)} me={s.me} rows={results} notice={notice(c)} errors={errors} />);
});

const LIST_MAX = 200;

type ListingRow = { id: number; type: ListingType; title: string; category_id: number; price: number; description: string; notes: string; details: string; status: ListingStatus; review_note: string; image_key: string | null };

const parseDetails = (json: string): Record<string, string> => {
  try {
    return Object.fromEntries(Object.entries(JSON.parse(json) as Record<string, unknown>).map(([k, v]) => [k, String(v ?? '')]));
  } catch {
    return {};
  }
};

/** 自分の出品を 1 件読む（他人の出品は見つからない扱い） */
async function loadMine(db: D1Database, sellerId: number, id: number): Promise<{ row: ListingRow; v: ListingValues } | null> {
  const [l, images, wishes] = await db.batch([
    db.prepare('SELECT id, type, title, category_id, price, description, notes, details, status, review_note, image_key FROM listings WHERE id = ? AND seller_id = ?').bind(id, sellerId),
    db.prepare('SELECT li.id, li.key FROM listing_images li JOIN listings l ON l.id = li.listing_id WHERE li.listing_id = ? AND l.seller_id = ? ORDER BY li.sort_order, li.id LIMIT 10').bind(id, sellerId),
    db.prepare('SELECT lw.wish_id FROM listing_wishes lw JOIN listings l ON l.id = lw.listing_id WHERE lw.listing_id = ? AND l.seller_id = ?').bind(id, sellerId),
  ]);
  const row = (l.results as ListingRow[])[0];
  if (!row) return null;
  const imgs = images.results as { id: number; key: string }[];
  return {
    row,
    v: {
      id: row.id,
      type: row.type,
      title: row.title,
      category_id: row.category_id,
      price: row.price,
      description: row.description,
      notes: row.notes,
      details: parseDetails(row.details),
      wishIds: (wishes.results as { wish_id: number }[]).map((w) => w.wish_id),
      // 代表画像だけが入っている古いデータ（管理画面で登録したもの）も 1 枚目として扱う
      images: imgs.length ? imgs : row.image_key ? [{ id: 0, key: row.image_key }] : [],
      status: row.status,
      review_note: row.review_note,
    },
  };
}

/** フォームを読み取る。画像のアップロードは、ほかの入力に誤りが無いときだけ行う */
async function readListing(c: C, b: MultiBody, type: ListingType, current: ListingValues | null, submit: boolean) {
  const s = b as Record<string, string | File>;
  const errors: string[] = [];
  const details: Record<string, string> = {};
  for (const f of DETAIL_FIELDS[type]) {
    const val = str(s, `d_${f.key}`, 200);
    if (val) details[f.key] = val;
  }
  const price = Number(digits(str(s, 'price', 20)) || '0');
  const v: ListingValues = {
    id: current?.id,
    type,
    title: str(s, 'title', 80),
    category_id: Number(str(s, 'category_id', 12)) || 0,
    price: Number.isInteger(price) ? price : -1,
    description: str(s, 'description', 5000),
    notes: str(s, 'notes', 2000),
    details,
    wishIds: Object.keys(b)
      .filter((k) => /^wish_[0-9]{1,9}$/.test(k))
      .map((k) => Number(k.slice(5))),
    images: current?.images ?? [],
    status: current?.status,
    review_note: current?.review_note,
  };
  if (!v.title) errors.push('タイトルを入力してください');
  if (v.wishIds.length > 3) errors.push('願い・目的は 3 つまでにしてください');
  const cat = await c.env.DB.prepare('SELECT id FROM categories WHERE id = ? AND parent_id IS NOT NULL AND is_active = 1').bind(v.category_id).first();
  if (!cat) errors.push('カテゴリーを選択してください');
  if (submit) {
    if (v.price < 100 || v.price > 9999999) errors.push('価格は 100〜9,999,999 円の整数で入力してください');
    if (v.description.length < 30) errors.push('説明文を 30 字以上で入力してください');
  } else if (v.price < 0 || v.price > 9999999) errors.push('価格は 9,999,999 円以下の整数で入力してください');

  const removeIds = new Set(
    Object.keys(b)
      .filter((k) => /^remove_[0-9]{1,12}$/.test(k))
      .map((k) => Number(k.slice(7)))
  );
  const kept = v.images.filter((im) => !removeIds.has(im.id));
  const raw = b.images;
  const files = (Array.isArray(raw) ? raw : [raw]).filter((f): f is File => f instanceof File && f.size > 0);
  if (kept.length + files.length > MAX_LISTING_IMAGES) errors.push(`画像は ${MAX_LISTING_IMAGES} 枚までです`);
  if (submit && kept.length + files.length === 0) errors.push('画像を 1 枚以上登録してください');
  const removed = v.images.filter((im) => removeIds.has(im.id));
  if (errors.length) return { v, errors, removed: [] as typeof removed, imagesChanged: false };
  const added: { id: number; key: string }[] = [];
  for (const f of files) {
    const r = await saveImage(c.env, f, null, MEMBER_IMAGE_BYTES);
    if (r.ok) added.push({ id: 0, key: r.key });
    else errors.push(r.error);
  }
  v.images = [...kept, ...added];
  return { v, errors, removed, imagesChanged: removed.length > 0 || added.length > 0 };
}

/** 画像と願いの対応を入れ直す文 */
const relationStatements = (db: D1Database, id: number, v: ListingValues) => [
  db.prepare('DELETE FROM listing_wishes WHERE listing_id = ?').bind(id),
  ...v.wishIds.slice(0, 3).map((w) => db.prepare('INSERT OR IGNORE INTO listing_wishes (listing_id, wish_id) SELECT ?, id FROM wishes WHERE id = ? AND is_active = 1').bind(id, w)),
  db.prepare('DELETE FROM listing_images WHERE listing_id = ?').bind(id),
  ...v.images.map((im, i) => db.prepare('INSERT INTO listing_images (listing_id, key, sort_order) VALUES (?, ?, ?)').bind(id, im.key, i)),
];

const isType = (s: string): s is ListingType => (LISTING_TYPES as readonly string[]).includes(s);
const formPage = async (c: C, me: Member, v: ListingValues, errors?: string[]) => {
  const tax = await loadTaxonomy(c.env.DB);
  return page(c, <SellerListingFormPage conf={cfg(c.env)} me={me} v={v} categories={tax.categories} wishes={tax.wishes} notice={notice(c)} errors={errors} />, errors ? 400 : 200);
};
const blankListing = (type: ListingType): ListingValues => ({ type, title: '', category_id: 0, price: 0, description: '', notes: '', details: {}, wishIds: [], images: [] });

seller.get('/seller/listings/new', async (c) => {
  const s = await needSeller(c);
  if (s instanceof Response) return s;
  const type = c.req.query('type') || '';
  // 物販は海外へ配送しないため、日本語以外のページからは出品できない
  return isType(type) && !(type === 'goods' && c.env.LANG) ? formPage(c, s.me, blankListing(type)) : page(c, <SellerTypePage conf={cfg(c.env)} me={s.me} />);
});

seller.post('/seller/listings/new', async (c) => {
  const s = await needSeller(c);
  if (s instanceof Response) return s;
  const type = c.req.query('type') || '';
  if (!isType(type) || (type === 'goods' && c.env.LANG)) return c.redirect('/seller/listings/new');
  const db = c.env.DB;
  // 大量出品への対策: 運営による停止・出品数の上限・24 時間あたりの上限
  if (s.seller.listing_blocked) return c.redirect('/seller/listings?e=blocked');
  const count = await db
    .prepare('SELECT COUNT(*) AS n, COALESCE(SUM(created_at > ?), 0) AS recent FROM listings WHERE seller_id = ?')
    .bind(new Date(Date.now() - 86400000).toISOString(), s.seller.id)
    .first<{ n: number; recent: number }>();
  if ((count?.n ?? 0) >= s.seller.listing_limit) return c.redirect('/seller/listings?e=limit');
  if ((count?.recent ?? 0) >= s.seller.daily_limit) return c.redirect('/seller/listings?e=daily');
  const b = (await c.req.parseBody({ all: true })) as MultiBody;
  const submit = str(b as Record<string, string | File>, 'act', 10) !== 'draft';
  const { v, errors } = await readListing(c, b, type, null, submit);
  if (errors.length) return formPage(c, s.me, v, errors);
  const now = nowIso();
  const res = await db
    .prepare('INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, published_at, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
    .bind(s.seller.id, v.category_id, v.type, v.title, v.description, v.price, v.images[0]?.key ?? null, JSON.stringify(v.details), v.notes, submit ? 'published' : 'draft', submit ? now : null, now, now)
    .run();
  const id = Number(res.meta.last_row_id);
  await db.batch(relationStatements(db, id, v));
  if (submit) mailAdmins(c, '新しい出品が公開されました', `出品者: ${s.seller.name}\nタイトル: ${v.title}\n確認: ${cfg(c.env).siteUrl}/mahoroba_admin/listings/${id}`);
  if (submit) purgeListingPages(c, id);
  return c.redirect(`/seller/listings?m=${submit ? 'submitted' : 'draft'}`);
});

seller.get('/seller/listings/:id{[0-9]{1,10}}', async (c) => {
  const s = await needSeller(c);
  if (s instanceof Response) return s;
  const mine = await loadMine(c.env.DB, s.seller.id, Number(c.req.param('id')));
  return mine ? formPage(c, s.me, mine.v) : notFound(c);
});

seller.post('/seller/listings/:id{[0-9]{1,10}}', async (c) => {
  const s = await needSeller(c);
  if (s instanceof Response) return s;
  const db = c.env.DB;
  const id = Number(c.req.param('id'));
  const mine = await loadMine(db, s.seller.id, id);
  if (!mine) return notFound(c);
  const { row } = mine;
  if (row.status === 'suspended') return formPage(c, s.me, mine.v, ['この出品は運営が公開を停止しているため、変更できません。']);
  const b = (await c.req.parseBody({ all: true })) as MultiBody;
  const wasLive = row.status === 'published' || row.status === 'paused';
  const submit = wasLive || str(b as Record<string, string | File>, 'act', 10) !== 'draft';
  // 新しい出品を止められている間は、下書きを公開にできない
  if (submit && !wasLive && s.seller.listing_blocked) return formPage(c, s.me, mine.v, [blockedText(s.seller)]);
  const { v, errors, removed } = await readListing(c, b, row.type, mine.v, submit);
  if (errors.length) return formPage(c, s.me, v, errors);
  const details = JSON.stringify(v.details);
  // 審査は行わない。公開中・停止中はそのまま、下書きは公開になる
  const status: ListingStatus = !submit ? 'draft' : wasLive ? row.status : 'published';
  const now = nowIso();
  await db.batch([
    db
      .prepare('UPDATE listings SET category_id = ?, title = ?, description = ?, price = ?, image_key = ?, details = ?, notes = ?, status = ?, published_at = COALESCE(published_at, ?), updated_at = ? WHERE id = ? AND seller_id = ?')
      .bind(v.category_id, v.title, v.description, v.price, v.images[0]?.key ?? null, details, v.notes, status, status === 'published' ? now : null, now, id, s.seller.id),
    ...relationStatements(db, id, v),
  ]);
  // 外した画像は R2 からも消す（サイト同梱のサンプル画像は対象外）
  const gone = removed.map((r) => r.key).filter((k) => !k.startsWith('/'));
  if (gone.length) c.executionCtx.waitUntil(Promise.all([c.env.IMAGES.delete(gone), ...gone.map((k) => db.prepare('DELETE FROM images WHERE key = ?').bind(k).run())]));
  if (status === 'published' && !wasLive) mailAdmins(c, '新しい出品が公開されました', `出品者: ${s.seller.name}\nタイトル: ${v.title}\n確認: ${cfg(c.env).siteUrl}/mahoroba_admin/listings/${id}`);
  const m = status === 'draft' ? 'draft' : wasLive ? 'updated' : 'submitted';
  purgeListingPages(c, id);
  return c.redirect(`/seller/listings?m=${m}`);
});

// 出品を止める / 再開する（公開したことのある出品だけが行き来できる）
for (const [path, from, to, m] of [
  ['pause', 'published', 'paused', 'paused'],
  ['resume', 'paused', 'published', 'resumed'],
] as const) {
  seller.post(`/seller/listings/:id{[0-9]{1,10}}/${path}`, async (c) => {
    const s = await needSeller(c);
    if (s instanceof Response) return s;
    await c.env.DB.prepare('UPDATE listings SET status = ?, updated_at = ? WHERE id = ? AND seller_id = ? AND status = ?').bind(to, nowIso(), Number(c.req.param('id')), s.seller.id, from).run();
    purgeListingPages(c, Number(c.req.param('id')));
    return c.redirect(`/seller/listings?m=${m}`);
  });
}

seller.post('/seller/listings/:id{[0-9]{1,10}}/delete', async (c) => {
  const s = await needSeller(c);
  if (s instanceof Response) return s;
  const db = c.env.DB;
  const id = Number(c.req.param('id'));
  const mine = await loadMine(db, s.seller.id, id);
  if (!mine) return notFound(c);
  // 購入希望が付いた出品・運営が停止した出品は記録を残す
  const res = await db.prepare("DELETE FROM listings WHERE id = ? AND seller_id = ? AND status <> 'suspended' AND NOT EXISTS (SELECT 1 FROM purchase_requests r WHERE r.listing_id = listings.id)").bind(id, s.seller.id).run();
  if (res.meta.changes) {
    const gone = mine.v.images.map((im) => im.key).filter((k) => !k.startsWith('/'));
    if (gone.length) c.executionCtx.waitUntil(Promise.all([c.env.IMAGES.delete(gone), ...gone.map((k) => db.prepare('DELETE FROM images WHERE key = ?').bind(k).run())]));
  }
  purgeListingPages(c, id);
  return c.redirect(`/seller/listings${res.meta.changes ? '?m=deleted' : ''}`);
});

// ============================================================
// 届いた購入希望（出品者側）
// ============================================================
const SREQ = `SELECT r.id, r.status, r.message, r.created_at, r.buyer_id, l.id AS listing_id, l.title, COALESCE(o.price, l.price) AS price, o.body AS offer_body, l.image_key, u.display_name AS buyer_name
   FROM purchase_requests r JOIN listings l ON l.id = r.listing_id JOIN users u ON u.id = r.buyer_id LEFT JOIN offers o ON o.id = r.offer_id`;
type SReq = SellerRequestRow & { buyer_id: number };

seller.get('/seller/requests', async (c) => {
  const s = await needSeller(c);
  if (s instanceof Response) return s;
  const status = c.req.query('status') || '';
  const filtered = status in REQUEST_STATUS;
  const before = Number(c.req.query('before'));
  const binds: (string | number)[] = [s.seller.id, Number.isInteger(before) && before > 0 ? before : Number.MAX_SAFE_INTEGER];
  if (filtered) binds.push(status);
  const { results } = await c.env.DB.prepare(`${SREQ} WHERE r.seller_id = ? AND r.id < ? ${filtered ? 'AND r.status = ?' : ''} ORDER BY r.id DESC LIMIT 21`)
    .bind(...binds)
    .all<SReq>();
  const rows = results.slice(0, 20);
  return page(c, <SellerRequestsPage conf={cfg(c.env)} me={s.me} rows={rows} status={filtered ? status : ''} next={results.length > 20 ? rows[rows.length - 1].id : null} />);
});

const offerProps = async (db: D1Database, sellerId: number, requestId: number, v?: OfferValues) => {
  const [offers, listings] = await Promise.all([requestOffers(db, requestId), offerListings(db, sellerId)]);
  return { offers, listings, v };
};

const findSReq = (db: D1Database, sellerId: number, id: number) => db.prepare(`${SREQ} WHERE r.id = ? AND r.seller_id = ?`).bind(id, sellerId).first<SReq>();

seller.get('/seller/requests/:id{[0-9]{1,10}}', async (c) => {
  const s = await needSeller(c);
  if (s instanceof Response) return s;
  const r = await findSReq(c.env.DB, s.seller.id, Number(c.req.param('id')));
  return r ? page(c, <SellerRequestDetailPage conf={cfg(c.env)} me={s.me} r={r} msgs={await requestThread(c.env.DB, r.id)} offer={await offerProps(c.env.DB, s.seller.id, r.id)} notice={notice(c)} />) : notFound(c);
});

seller.post('/seller/requests/:id{[0-9]{1,10}}/status', async (c) => {
  const s = await needSeller(c);
  if (s instanceof Response) return s;
  const r = await findSReq(c.env.DB, s.seller.id, Number(c.req.param('id')));
  if (!r) return notFound(c);
  const to = str((await c.req.parseBody()) as Record<string, string | File>, 'status', 20);
  if (!(SELLER_NEXT[r.status] || []).includes(to)) return c.redirect(`/seller/requests/${r.id}`);
  // 状態が読んだときのままのときだけ進める（二重送信・同時操作で飛ばさない）
  const res = await c.env.DB.prepare('UPDATE purchase_requests SET status = ?, updated_at = ? WHERE id = ? AND seller_id = ? AND status = ?').bind(to, nowIso(), r.id, s.seller.id, r.status).run();
  if (res.meta.changes) await notify(c, r.buyer_id, { kind: 'request', title: `「${r.title}」の購入希望が「${REQUEST_STATUS[to]}」になりました`, body: `出品者: ${s.seller.name}`, link: `/requests/${r.id}` });
  return c.redirect(`/seller/requests/${r.id}?m=status`);
});

seller.post('/seller/requests/:id{[0-9]{1,10}}/messages', async (c) => {
  const s = await needSeller(c);
  if (s instanceof Response) return s;
  const db = c.env.DB;
  const r = await findSReq(db, s.seller.id, Number(c.req.param('id')));
  if (!r) return notFound(c);
  const body = cleanBody(((await c.req.parseBody()) as Record<string, string | File>).body);
  const errors: string[] = [];
  if (!requestOpen(r.status)) errors.push('この購入希望は終了しているため、メッセージは送れません。');
  else if (!body) errors.push('メッセージを入力してください');
  else if (await overDailyLimit(db, s.me.id)) errors.push('1 日に送れるメッセージの上限に達しました。時間をおいてからお試しください。');
  if (errors.length || !body) return page(c, <SellerRequestDetailPage conf={cfg(c.env)} me={s.me} r={r} msgs={await requestThread(db, r.id)} offer={await offerProps(db, s.seller.id, r.id)} errors={errors} />, 400);
  await db.prepare("INSERT INTO messages (request_id, sender, author_user_id, body) VALUES (?, 'seller', ?, ?)").bind(r.id, s.me.id, body).run();
  await notify(c, r.buyer_id, { kind: 'message', title: `${s.seller.name} さんからメッセージが届きました`, body: `「${r.title}」の購入希望について`, link: `/requests/${r.id}#thread` });
  return c.redirect(`/seller/requests/${r.id}?m=sentmsg#thread`);
});

// 専用オファー: 送る / 取り下げる
seller.post('/seller/requests/:id{[0-9]{1,10}}/offers', async (c) => {
  const s = await needSeller(c);
  if (s instanceof Response) return s;
  const db = c.env.DB;
  const r = await findSReq(db, s.seller.id, Number(c.req.param('id')));
  if (!r) return notFound(c);
  const v = readOffer(await c.req.parseBody());
  const res = await createOffer(db, { id: r.id, seller_id: s.seller.id, status: r.status }, v, null);
  if ('errors' in res) return page(c, <SellerRequestDetailPage conf={cfg(c.env)} me={s.me} r={r} msgs={await requestThread(db, r.id)} offer={await offerProps(db, s.seller.id, r.id, v)} errors={res.errors} />, 400);
  await notify(c, r.buyer_id, { kind: 'request', title: `${s.seller.name} さんから専用オファーが届きました`, body: `商品・サービス: ${res.title}\n価格: ${yen(Number(v.price))}\n有効期限: ${offerDate(res.expires_at)}`, link: `/requests/${r.id}#offers` });
  return c.redirect(`/seller/requests/${r.id}?m=offered#offers`);
});

seller.post('/seller/requests/:id{[0-9]{1,10}}/offers/:offer{[0-9]{1,10}}/withdraw', async (c) => {
  const s = await needSeller(c);
  if (s instanceof Response) return s;
  const r = await findSReq(c.env.DB, s.seller.id, Number(c.req.param('id')));
  if (!r) return notFound(c);
  const ok = await withdrawOffer(c.env.DB, s.seller.id, r.id, Number(c.req.param('offer')));
  if (ok) await notify(c, r.buyer_id, { kind: 'request', title: `${s.seller.name} さんが専用オファーを取り下げました`, link: `/requests/${r.id}#offers` });
  return c.redirect(`/seller/requests/${r.id}${ok ? '?m=withdrawn' : ''}#offers`);
});

// ============================================================
// メッセージ・通知
// ============================================================
seller.get('/messages', async (c) => {
  const me = await need(c);
  if (me instanceof Response) return me;
  const db = c.env.DB;
  const [threads, support] = await db.batch([
    db
      .prepare(
        `SELECT r.id AS request_id, r.status, l.title,
                CASE WHEN r.buyer_id = ? THEN s.name ELSE u.display_name END AS partner,
                CASE WHEN r.buyer_id = ? THEN 0 ELSE 1 END AS as_seller,
                m.body AS last_body, m.created_at AS last_at, m.sender AS last_sender
           FROM purchase_requests r
           JOIN listings l ON l.id = r.listing_id JOIN sellers s ON s.id = r.seller_id JOIN users u ON u.id = r.buyer_id
           JOIN messages m ON m.id = (SELECT MAX(id) FROM messages WHERE request_id = r.id)
          WHERE r.buyer_id = ? OR r.seller_id = ?
          ORDER BY m.id DESC LIMIT 50`
      )
      .bind(me.id, me.id, me.id, me.seller_id ?? 0),
    db.prepare('SELECT body AS last_body, created_at AS last_at FROM messages WHERE user_id = ? AND request_id IS NULL ORDER BY id DESC LIMIT 1').bind(me.id),
  ]);
  return page(c, <MessagesPage conf={cfg(c.env)} me={me} rows={threads.results as ThreadRow[]} support={(support.results as { last_body: string; last_at: string }[])[0] ?? null} />);
});

seller.get('/messages/support', async (c) => {
  const me = await need(c);
  return me instanceof Response ? me : page(c, <SupportPage conf={cfg(c.env)} me={me} msgs={await supportThread(c.env.DB, me.id)} notice={notice(c)} />);
});

seller.post('/messages/support', async (c) => {
  const me = await need(c);
  if (me instanceof Response) return me;
  const db = c.env.DB;
  const body = cleanBody(((await c.req.parseBody()) as Record<string, string | File>).body);
  const errors: string[] = [];
  if (!body) errors.push('メッセージを入力してください');
  else if (await overDailyLimit(db, me.id)) errors.push('1 日に送れるメッセージの上限に達しました。時間をおいてからお試しください。');
  if (errors.length || !body) return page(c, <SupportPage conf={cfg(c.env)} me={me} msgs={await supportThread(db, me.id)} errors={errors} />, 400);
  await db.batch([
    db.prepare("INSERT INTO messages (user_id, sender, author_user_id, body) VALUES (?, 'user', ?, ?)").bind(me.id, me.id, body),
    db.prepare('UPDATE users SET support_pending = 1 WHERE id = ?').bind(me.id),
  ]);
  const conf = cfg(c.env);
  c.executionCtx.waitUntil(adminEmails(db).then((to) => (to.length ? sendMail(c.env, { to, subject: `【${conf.siteName} 管理】会員からメッセージが届きました`, text: `${me.display_name} さんから運営あてのメッセージが届きました。\n\n${body}\n\n${conf.siteUrl}/mahoroba_admin/users/${me.id}` }) : null)));
  return c.redirect('/messages/support?m=sentmsg#thread');
});

seller.get('/notifications', async (c) => {
  const me = await need(c);
  if (me instanceof Response) return me;
  const db = c.env.DB;
  const [list, ann] = await db.batch([
    db.prepare('SELECT id, kind, title, body, link, read_at, created_at FROM notifications WHERE user_id = ? ORDER BY id DESC LIMIT 50').bind(me.id),
    db.prepare(`SELECT id, title, body, created_at FROM announcements WHERE is_published = 1 AND (audience = 'all' OR ? = 1) ORDER BY id DESC LIMIT 10`).bind(me.seller_id ? 1 : 0),
  ]);
  // 開いた時点で既読にする（表示は開く前の状態のまま。古い通知は 200 件を超えた分を消す）
  if (me.unread > 0) {
    await db.batch([
      db.prepare('UPDATE notifications SET read_at = ? WHERE user_id = ? AND read_at IS NULL').bind(nowIso(), me.id),
      db.prepare('DELETE FROM notifications WHERE user_id = ? AND id <= (SELECT id FROM notifications WHERE user_id = ? ORDER BY id DESC LIMIT 1 OFFSET 200)').bind(me.id, me.id),
    ]);
  }
  return page(c, <NotificationsPage conf={cfg(c.env)} me={{ ...me, unread: 0 }} rows={list.results as NotificationRow[]} announcements={ann.results as AnnouncementRow[]} />);
});
