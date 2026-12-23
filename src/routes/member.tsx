// 会員まわりのルート: ログイン / 登録 / メール確認 / 再設定 / マイページ / お気に入り / 購入希望 / お問い合わせ / 通報
// - 更新系は Origin の一致で CSRF を防ぐ（Cookie は SameSite=Lax）。公開ページをキャッシュするためトークンは埋め込まない
// - ここのページは人によって内容が変わるので、すべて no-store
import { Hono } from 'hono';
import type { Context } from 'hono';
import type { AppEnv } from '../env';
import { cfg } from '../env';
import { translateTexts } from '../lib/i18n';
import { isLocked, recordAttempt, sameOrigin } from '../lib/auth';
import type { CardListing } from '../lib/market';
import { REPORT_REASONS, yen } from '../lib/market';
import type { Member } from '../lib/member';
import { cleanBody, overDailyLimit, requestThread } from '../lib/messages';
import { notify } from '../lib/notify';
import { acceptOffer, declineOffer, requestOffers } from '../lib/offers';
import { adminEmails, checkToken, createMemberSession, destroyMemberSession, issueToken, loadMember, memberPasswordErrors } from '../lib/member';
import { hashPassword, verifyPassword } from '../lib/password';
import { sendMail } from '../lib/ses';
import { verifyTurnstile } from '../lib/turnstile';
import { clientIp, isValidEmail, nowIso } from '../lib/util';
import type { AccountCounts, RequestRow } from '../views/site/member';
import {
  AccountPage,
  ContactPage,
  FavoritesPage,
  LeavePage,
  LoginPage,
  MessagePage,
  ProfilePage,
  ReportPage,
  RequestDetailPage,
  RequestNewPage,
  RequestsPage,
  ResetPage,
  ResetRequestPage,
  SettingsPage,
  requestOpen,
  SignupPage,
} from '../views/site/member';
import { JapanOnlyPage } from '../views/site/top';
import { html, notFound } from './site';

export const member = new Hono<AppEnv>();
export type C = Context<AppEnv>;
export type Body = Record<string, string | File>;

export const page = async (c: C, node: unknown, status: 200 | 400 | 403 | 404 = 200) => {
  c.header('Cache-Control', 'no-store');
  return c.html(await html(node), status);
};
/** 表示中の言語に訳して会員にメールを送る */
async function mailMember(c: C, to: string, subject: string, text: string) {
  const [s, t] = await translateTexts(c.env.DB, c.env.LANG, [subject, text]);
  return sendMail(c.env, { to: [to], subject: s, text: t });
}
export const str = (b: Body, k: string, max = 2000): string => (typeof b[k] === 'string' ? (b[k] as string).trim().slice(0, max) : '');
/** ログイン後の戻り先。サイト内のパスだけを許す */
const safeNext = (s: string | undefined): string => (s && /^\/[A-Za-z0-9\-_/?=&%.~]*$/.test(s) && !s.startsWith('//') ? s.slice(0, 200) : '/account');
const turnstileOk = (c: C, b: Body) => verifyTurnstile(c.env.TURNSTILE_SECRET_KEY, str(b, 'cf-turnstile-response', 2048), clientIp(c.req.raw));
const DUMMY_HASH = 'pbkdf2-sha256$100000$AAAAAAAAAAAAAAAAAAAAAA==$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=';

// 更新系はすべて自サイトからの送信に限る
export const originGuard = async (c: C, next: () => Promise<void>) => {
  if (c.req.method !== 'GET' && c.req.method !== 'HEAD' && !sameOrigin(c)) return c.text('不正なリクエストです。画面を再読み込みしてやり直してください。', 403);
  await next();
};
member.use('*', originGuard);

/** 要ログインのページ。未ログインならログイン画面へ（戻り先つき） */
export async function need(c: C): Promise<Member | Response> {
  const me = await loadMember(c);
  if (me) return me;
  const url = new URL(c.req.url);
  const next = c.req.method === 'GET' ? url.pathname + url.search : c.req.header('Referer') ? new URL(c.req.header('Referer')!).pathname : '/account';
  return c.redirect(`/login?next=${encodeURIComponent(next)}`);
}

async function sendVerifyMail(c: C, userId: number, email: string) {
  const conf = cfg(c.env);
  const token = await issueToken(c.env.DB, userId, 'verify', 60 * 24);
  return mailMember(c, email, `【${conf.siteName}】メールアドレスの確認`, `${conf.siteName} にご登録いただきありがとうございます。\n下のリンクを開いて、メールアドレスの確認を完了してください（24 時間有効）。\n\n${conf.siteUrl}/verify?token=${token}\n\nお心当たりがない場合は、このメールを破棄してください。`);
}

// ---------- ログイン・登録 ----------
member.get('/login', async (c) => {
  const next = safeNext(c.req.query('next'));
  return (await loadMember(c)) ? c.redirect(next) : page(c, <LoginPage conf={cfg(c.env)} next={next} />);
});

member.post('/login', async (c) => {
  const b = (await c.req.parseBody()) as Body;
  const next = safeNext(str(b, 'next', 200));
  const email = str(b, 'email', 254).toLowerCase();
  const password = typeof b.password === 'string' ? b.password : '';
  const fail = (msg: string) => page(c, <LoginPage conf={cfg(c.env)} next={next} email={email} errors={[msg]} />, 400);
  if (!(await turnstileOk(c, b))) return fail('確認に失敗しました。もう一度お試しください。');
  const ip = clientIp(c.req.raw);
  const key = `m:${email}`.slice(0, 64);
  if (await isLocked(c.env.DB, ip, key)) return fail('ログインの失敗が続いたため、しばらく時間をおいてからお試しください。');
  const row = email && password.length <= 128 ? await c.env.DB.prepare('SELECT id, password_hash, status FROM users WHERE email = ? AND deleted_at IS NULL').bind(email).first<{ id: number; password_hash: string; status: string }>() : null;
  const ok = await verifyPassword(password, row?.password_hash || DUMMY_HASH);
  await recordAttempt(c.env.DB, ip, key, !!row && ok);
  if (!row || !ok) return fail('メールアドレスまたはパスワードが違います。');
  // 利用停止は、本人（パスワードが合っている人）にだけ伝える
  if (row.status !== 'active') return fail('このアカウントは利用を停止しています。お心当たりがない場合は、お問い合わせフォームからご連絡ください。');
  await c.env.DB.prepare('UPDATE users SET last_login_at = ?, lang = ? WHERE id = ?').bind(nowIso(), c.env.LANG || '', row.id).run();
  await createMemberSession(c, row.id);
  return c.redirect(next);
});

member.post('/logout', async (c) => {
  await destroyMemberSession(c);
  return c.redirect('/');
});

member.get('/signup', async (c) => ((await loadMember(c)) ? c.redirect('/account') : page(c, <SignupPage conf={cfg(c.env)} next={safeNext(c.req.query('next'))} />)));

member.post('/signup', async (c) => {
  const b = (await c.req.parseBody()) as Body;
  const next = safeNext(str(b, 'next', 200));
  const v = { email: str(b, 'email', 254).toLowerCase(), display_name: str(b, 'display_name', 30) };
  const password = typeof b.password === 'string' ? b.password : '';
  const errors: string[] = [];
  if (!isValidEmail(v.email)) errors.push('メールアドレスを正しく入力してください');
  if (!v.display_name) errors.push('表示名を入力してください');
  errors.push(...memberPasswordErrors(password, v.email));
  if (!str(b, 'agree', 5)) errors.push('利用規約とプライバシーポリシーへの同意が必要です');
  if (!errors.length && !(await turnstileOk(c, b))) errors.push('確認に失敗しました。もう一度お試しください。');
  if (!errors.length && (await c.env.DB.prepare('SELECT 1 AS x FROM users WHERE email = ?').bind(v.email).first())) errors.push('このメールアドレスは登録できません。登録済みの場合はログインしてください。');
  if (errors.length) return page(c, <SignupPage conf={cfg(c.env)} next={next} v={v} errors={errors} />, 400);
  const res = await c.env.DB.prepare('INSERT INTO users (email, password_hash, display_name, lang) VALUES (?, ?, ?, ?)')
    .bind(v.email, await hashPassword(password), v.display_name, c.env.LANG || '')
    .run();
  const id = Number(res.meta.last_row_id);
  await createMemberSession(c, id);
  c.executionCtx.waitUntil(sendVerifyMail(c, id, v.email));
  return c.redirect(next === '/account' ? '/account?m=welcome' : next);
});

member.get('/verify', async (c) => {
  const userId = await checkToken(c.env.DB, c.req.query('token') || '', 'verify', true);
  if (!userId) return page(c, <MessagePage conf={cfg(c.env)} path="/verify" title="リンクが無効です" text="リンクの有効期限が切れているか、すでに使われています。マイページから確認メールをもう一度お送りください。" link={{ href: '/account', label: 'マイページへ' }} />, 400);
  await c.env.DB.prepare('UPDATE users SET email_verified_at = COALESCE(email_verified_at, ?), updated_at = ? WHERE id = ?').bind(nowIso(), nowIso(), userId).run();
  return page(c, <MessagePage conf={cfg(c.env)} path="/verify" title="メールアドレスを確認しました" text="ありがとうございます。購入希望を送れるようになりました。" link={{ href: '/explore', label: '商品・サービスを探す' }} />);
});

member.post('/verify/resend', async (c) => {
  const me = await need(c);
  if (me instanceof Response) return me;
  if (!me.email_verified_at) {
    // 連続で送らせない（直前 2 分以内に送っていれば、送ったことにして戻す）
    const recent = await c.env.DB.prepare("SELECT 1 AS x FROM user_tokens WHERE user_id = ? AND purpose = 'verify' AND created_at > ?").bind(me.id, new Date(Date.now() - 120000).toISOString()).first();
    if (!recent) await sendVerifyMail(c, me.id, me.email);
  }
  return c.redirect('/account?m=sent');
});

// ---------- パスワード再設定 ----------
member.get('/password/reset', (c) => page(c, <ResetRequestPage conf={cfg(c.env)} />));

member.post('/password/reset', async (c) => {
  const b = (await c.req.parseBody()) as Body;
  if (!(await turnstileOk(c, b))) return page(c, <ResetRequestPage conf={cfg(c.env)} errors={['確認に失敗しました。もう一度お試しください。']} />, 400);
  const email = str(b, 'email', 254).toLowerCase();
  const conf = cfg(c.env);
  const row = isValidEmail(email) ? await c.env.DB.prepare("SELECT id FROM users WHERE email = ? AND status = 'active'").bind(email).first<{ id: number }>() : null;
  if (row) {
    const token = await issueToken(c.env.DB, row.id, 'reset', 60);
    c.executionCtx.waitUntil(
      mailMember(c, email, `【${conf.siteName}】パスワードの再設定`, `下のリンクから新しいパスワードを設定してください（1 時間有効）。\n\n${conf.siteUrl}/password/new?token=${token}\n\nお心当たりがない場合は、このメールを破棄してください。`)
    );
  }
  // 登録の有無は画面に出さない
  return page(c, <MessagePage conf={conf} path="/password/reset" title="メールを送信しました" text="登録のあるメールアドレスの場合、再設定用のリンクをお送りしました。届かない場合は、迷惑メールフォルダもご確認ください。" />);
});

const invalidReset = (c: C) => page(c, <MessagePage conf={cfg(c.env)} path="/password/new" title="リンクが無効です" text="リンクの有効期限が切れているか、すでに使われています。" link={{ href: '/password/reset', label: 'もう一度送る' }} />, 400);

member.get('/password/new', async (c) => {
  const token = c.req.query('token') || '';
  return (await checkToken(c.env.DB, token, 'reset', false)) ? page(c, <ResetPage conf={cfg(c.env)} token={token} />) : invalidReset(c);
});

member.post('/password/new', async (c) => {
  const b = (await c.req.parseBody()) as Body;
  const token = str(b, 'token', 64);
  const password = typeof b.password === 'string' ? b.password : '';
  const userId = await checkToken(c.env.DB, token, 'reset', false);
  if (!userId) return invalidReset(c);
  const user = await c.env.DB.prepare('SELECT email FROM users WHERE id = ?').bind(userId).first<{ email: string }>();
  const errors = memberPasswordErrors(password, user?.email || '');
  if (errors.length) return page(c, <ResetPage conf={cfg(c.env)} token={token} errors={errors} />, 400);
  await checkToken(c.env.DB, token, 'reset', true);
  // 再設定できた = メールを受け取れているので確認済みにし、ほかの端末のログインは切る
  await c.env.DB.batch([
    c.env.DB.prepare('UPDATE users SET password_hash = ?, email_verified_at = COALESCE(email_verified_at, ?), updated_at = ? WHERE id = ?').bind(await hashPassword(password), nowIso(), nowIso(), userId),
    c.env.DB.prepare('DELETE FROM user_sessions WHERE user_id = ?').bind(userId),
  ]);
  return page(c, <MessagePage conf={cfg(c.env)} path="/password/new" title="パスワードを変更しました" text="新しいパスワードでログインしてください。" link={{ href: '/login', label: 'ログイン' }} />);
});

// ---------- マイページ ----------
export const NOTICE: Record<string, string> = { sentmsg: 'メッセージを送りました。', notify: '通知の設定を保存しました。', welcome: '会員登録が完了しました。確認メールをお送りしましたので、メール内のリンクを開いてください。', sent: '確認メールを送信しました。', saved: '保存しました。', pw: 'パスワードを変更しました。', requested: '購入希望を送りました。', cancelled: '購入希望を取り消しました。', offerok: 'オファーを受けました。', offerno: 'オファーを見送りました。', offerbad: 'このオファーは、期限切れか取り下げのため受けられません。' };

member.get('/account', async (c) => {
  const me = await need(c);
  if (me instanceof Response) return me;
  const sid = me.seller_id ?? 0;
  const counts = await c.env.DB.prepare(
    `SELECT (SELECT COUNT(*) FROM purchase_requests WHERE buyer_id = ?) AS requests,
            (SELECT COUNT(*) FROM favorites WHERE user_id = ?) AS favorites,
            (SELECT COUNT(*) FROM purchase_requests WHERE seller_id = ? AND status = 'requested') AS seller_requests,
            (SELECT COUNT(*) FROM listings WHERE seller_id = ?) AS listings`
  )
    .bind(me.id, me.id, sid, sid)
    .first<AccountCounts>();
  return page(c, <AccountPage conf={cfg(c.env)} me={me} notice={NOTICE[c.req.query('m') || '']} counts={counts ?? { requests: 0, favorites: 0, seller_requests: 0, listings: 0 }} />);
});

member.get('/account/profile', async (c) => {
  const me = await need(c);
  return me instanceof Response ? me : page(c, <ProfilePage conf={cfg(c.env)} me={me} notice={NOTICE[c.req.query('m') || '']} />);
});

member.post('/account/profile', async (c) => {
  const me = await need(c);
  if (me instanceof Response) return me;
  const name = str((await c.req.parseBody()) as Body, 'display_name', 30);
  if (!name) return page(c, <ProfilePage conf={cfg(c.env)} me={me} errors={['表示名を入力してください']} />, 400);
  await c.env.DB.prepare('UPDATE users SET display_name = ?, updated_at = ? WHERE id = ?').bind(name, nowIso(), me.id).run();
  return c.redirect('/account/profile?m=saved');
});

member.get('/account/settings', async (c) => {
  const me = await need(c);
  return me instanceof Response ? me : page(c, <SettingsPage conf={cfg(c.env)} me={me} notice={NOTICE[c.req.query('m') || '']} />);
});

member.post('/account/settings', async (c) => {
  const me = await need(c);
  if (me instanceof Response) return me;
  const b = (await c.req.parseBody()) as Body;
  const current = typeof b.current === 'string' ? b.current : '';
  const password = typeof b.password === 'string' ? b.password : '';
  const row = await c.env.DB.prepare('SELECT password_hash FROM users WHERE id = ?').bind(me.id).first<{ password_hash: string }>();
  const errors = (await verifyPassword(current, row?.password_hash ?? DUMMY_HASH)) ? memberPasswordErrors(password, me.email) : ['現在のパスワードが違います'];
  if (errors.length) return page(c, <SettingsPage conf={cfg(c.env)} me={me} errors={errors} />, 400);
  await c.env.DB.batch([
    c.env.DB.prepare('UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?').bind(await hashPassword(password), nowIso(), me.id),
    c.env.DB.prepare('DELETE FROM user_sessions WHERE user_id = ? AND id <> ?').bind(me.id, me.session_id),
  ]);
  return c.redirect('/account/settings?m=pw');
});

member.post('/account/notify', async (c) => {
  const me = await need(c);
  if (me instanceof Response) return me;
  const on = str((await c.req.parseBody()) as Body, 'mail_notify', 5) ? 1 : 0;
  await c.env.DB.prepare('UPDATE users SET mail_notify = ?, updated_at = ? WHERE id = ?').bind(on, nowIso(), me.id).run();
  return c.redirect('/account/settings?m=notify');
});

// ---------- 退会 ----------
member.get('/account/leave', async (c) => {
  const me = await need(c);
  return me instanceof Response ? me : page(c, <LeavePage conf={cfg(c.env)} me={me} />);
});

member.post('/account/leave', async (c) => {
  const me = await need(c);
  if (me instanceof Response) return me;
  const b = (await c.req.parseBody()) as Body;
  const row = await c.env.DB.prepare('SELECT password_hash FROM users WHERE id = ?').bind(me.id).first<{ password_hash: string }>();
  const errors: string[] = [];
  if (!(await verifyPassword(typeof b.current === 'string' ? b.current : '', row?.password_hash || DUMMY_HASH))) errors.push('パスワードが違います');
  if (!str(b, 'confirm', 5)) errors.push('確認のチェックを入れてください');
  if (errors.length) return page(c, <LeavePage conf={cfg(c.env)} me={me} errors={errors} />, 400);
  const now = nowIso();
  const db = c.env.DB;
  // 行は消さない（購入希望・メッセージの記録を保つ）。個人情報を消し、ログインできないようにする
  await db.batch([
    db.prepare("UPDATE users SET email = ?, display_name = '退会した会員', password_hash = '', status = 'suspended', suspended_reason = '退会', suspended_at = ?, deleted_at = ?, updated_at = ? WHERE id = ?").bind(`deleted-${me.id}@invalid`, now, now, now, me.id),
    db.prepare("UPDATE sellers SET status = 'suspended', suspended_reason = '退会', updated_at = ? WHERE user_id = ?").bind(now, me.id),
    db.prepare("UPDATE purchase_requests SET status = 'cancelled', updated_at = ? WHERE buyer_id = ? AND status = 'requested'").bind(now, me.id),
    db.prepare("UPDATE offers SET status = 'declined', responded_at = ? WHERE buyer_id = ? AND status = 'offered'").bind(now, me.id),
    db.prepare('DELETE FROM user_sessions WHERE user_id = ?').bind(me.id),
    db.prepare('DELETE FROM user_tokens WHERE user_id = ?').bind(me.id),
    db.prepare('DELETE FROM favorites WHERE user_id = ?').bind(me.id),
    db.prepare('DELETE FROM notifications WHERE user_id = ?').bind(me.id),
  ]);
  await destroyMemberSession(c);
  return page(c, <MessagePage conf={cfg(c.env)} path="/account/leave" title="退会しました" text="ご利用ありがとうございました。" link={{ href: '/', label: 'トップへ戻る' }} />);
});

// ---------- お気に入り ----------
const CARD = `SELECT l.id, l.title, l.price, l.type, l.image_key, l.published_at, COALESCE(p.name, c.name) AS category_name,
        s.id AS seller_id, s.name AS seller_name, s.specialty AS seller_specialty, s.avatar_key AS seller_avatar_key, s.theme AS seller_theme
   FROM favorites f JOIN listings l ON l.id = f.listing_id JOIN sellers s ON s.id = l.seller_id JOIN categories c ON c.id = l.category_id LEFT JOIN categories p ON p.id = c.parent_id`;

member.get('/favorites', async (c) => {
  const me = await need(c);
  if (me instanceof Response) return me;
  const { results } = await c.env.DB.prepare(`${CARD} WHERE f.user_id = ? AND l.status = 'published' AND s.status = 'active' ORDER BY f.created_at DESC LIMIT 100`).bind(me.id).all<CardListing>();
  return page(c, <FavoritesPage conf={cfg(c.env)} me={me} items={results} />);
});

member.post('/favorites/toggle', async (c) => {
  const b = (await c.req.parseBody()) as Body;
  const id = Number(str(b, 'listing_id', 12));
  const me = await loadMember(c);
  if (!me) return c.redirect(`/login?next=${encodeURIComponent(Number.isInteger(id) && id > 0 ? `/items/${id}` : '/favorites')}`);
  if (Number.isInteger(id) && id > 0) {
    const del = await c.env.DB.prepare('DELETE FROM favorites WHERE user_id = ? AND listing_id = ?').bind(me.id, id).run();
    if (!del.meta.changes) {
      // 1 人 200 件まで。存在しない出品は入らない（SELECT で絞る）
      await c.env.DB.prepare("INSERT OR IGNORE INTO favorites (user_id, listing_id) SELECT ?, id FROM listings WHERE id = ? AND status = 'published' AND (SELECT COUNT(*) FROM favorites WHERE user_id = ?) < 200")
        .bind(me.id, id, me.id)
        .run();
    }
  }
  return c.redirect('/favorites');
});

// ---------- 購入希望（決済なし。購入の意思を伝える仮の申し込み） ----------
// オファーを受けてできた購入希望は、価格をオファーのものにする
const REQ = `SELECT r.id, r.status, r.message, r.created_at, l.id AS listing_id, l.title, COALESCE(o.price, l.price) AS price, o.body AS offer_body, l.image_key, s.name AS seller_name,
        EXISTS (SELECT 1 FROM offers w WHERE w.request_id = r.id AND w.status = 'offered' AND w.expires_at > strftime('%Y-%m-%dT%H:%M:%fZ','now')) AS has_offer
   FROM purchase_requests r JOIN listings l ON l.id = r.listing_id JOIN sellers s ON s.id = r.seller_id LEFT JOIN offers o ON o.id = r.offer_id`;
type Item = { id: number; type: string; title: string; price: number; image_key: string | null; seller_id: number; seller_name: string; is_managed: number; seller_user_id: number | null };
const findItem = (db: D1Database, id: number) =>
  db
    .prepare("SELECT l.id, l.type, l.title, l.price, l.image_key, s.id AS seller_id, s.name AS seller_name, s.is_managed, s.user_id AS seller_user_id FROM listings l JOIN sellers s ON s.id = l.seller_id WHERE l.id = ? AND l.status = 'published' AND s.status = 'active'")
    .bind(id)
    .first<Item>();

member.get('/requests', async (c) => {
  const me = await need(c);
  if (me instanceof Response) return me;
  const before = Number(c.req.query('before'));
  const { results } = await c.env.DB.prepare(`${REQ} WHERE r.buyer_id = ? AND r.id < ? ORDER BY r.id DESC LIMIT 21`)
    .bind(me.id, Number.isInteger(before) && before > 0 ? before : Number.MAX_SAFE_INTEGER)
    .all<RequestRow>();
  const rows = results.slice(0, 20);
  return page(c, <RequestsPage conf={cfg(c.env)} me={me} rows={rows} next={results.length > 20 ? rows[rows.length - 1].id : null} />);
});

member.get('/requests/new', async (c) => {
  const me = await need(c);
  if (me instanceof Response) return me;
  const item = await findItem(c.env.DB, Number(c.req.query('item')));
  if (!item) return notFound(c);
  // 物販は海外へ配送しないため、日本語以外のページからは申し込めない
  if (item.type === 'goods' && c.env.LANG) return page(c, <JapanOnlyPage conf={cfg(c.env)} path="/requests/new" />, 400);
  if (!me.email_verified_at) return page(c, <MessagePage conf={cfg(c.env)} path="/requests/new" title="メールアドレスの確認が必要です" text="購入希望を送るには、登録時にお送りしたメールのリンクを開いて、メールアドレスの確認を完了してください。" link={{ href: '/account', label: 'マイページへ' }} />);
  return page(c, <RequestNewPage conf={cfg(c.env)} item={item} />);
});

member.post('/requests/new', async (c) => {
  const me = await need(c);
  if (me instanceof Response) return me;
  const b = (await c.req.parseBody()) as Body;
  const item = await findItem(c.env.DB, Number(str(b, 'listing_id', 12)));
  if (!item) return notFound(c);
  // 物販は海外へ配送しないため、日本語以外のページからは申し込めない
  if (item.type === 'goods' && c.env.LANG) return page(c, <JapanOnlyPage conf={cfg(c.env)} path="/requests/new" />, 400);
  if (!me.email_verified_at) return c.redirect(`/requests/new?item=${item.id}`);
  if (item.seller_user_id === me.id) return page(c, <RequestNewPage conf={cfg(c.env)} item={item} errors={['ご自身の出品には購入希望を送れません。']} />, 400);
  const message = str(b, 'message', 1000);
  const stat = await c.env.DB.prepare("SELECT (SELECT id FROM purchase_requests WHERE buyer_id = ? AND listing_id = ? AND status = 'requested' LIMIT 1) AS dup, (SELECT COUNT(*) FROM purchase_requests WHERE buyer_id = ? AND created_at > ?) AS today")
    .bind(me.id, item.id, me.id, new Date(Date.now() - 86400000).toISOString())
    .first<{ dup: number | null; today: number }>();
  if (stat?.dup) return c.redirect(`/requests/${stat.dup}`);
  if ((stat?.today ?? 0) >= 10) return page(c, <RequestNewPage conf={cfg(c.env)} item={item} message={message} errors={['1 日に送れる購入希望は 10 件までです。時間をおいてからお試しください。']} />, 400);
  const res = await c.env.DB.prepare('INSERT INTO purchase_requests (listing_id, buyer_id, seller_id, message) VALUES (?, ?, ?, ?)').bind(item.id, me.id, item.seller_id, message).run();
  const id = Number(res.meta.last_row_id);
  const conf = cfg(c.env);
  // 会員の出品者には通知する。運営代行の出品者の分は、下の管理者あてメールで運営が受け取る
  await notify(c, item.seller_user_id, { kind: 'request', title: `「${item.title}」に購入希望が届きました`, body: `${me.display_name} さんから購入希望が届きました。内容を確認して、承諾または辞退をお選びください。`, link: `/seller/requests/${id}` });
  const summary = `商品・サービス: ${item.title}\n出品者: ${item.seller_name}\n価格: ${yen(item.price)}\n伝えた内容:\n${message || '（なし）'}`;
  c.executionCtx.waitUntil(
    Promise.all([
      mailMember(c, me.email, `【${conf.siteName}】購入希望を受け付けました`, `${me.display_name} 様\n\n購入希望を受け付けました。内容を確認のうえ、ご連絡します。\n現在は先行公開中のため、お支払いは発生しません。\n\n${summary}\n\n${conf.siteUrl}/requests/${id}`),
      adminEmails(c.env.DB).then((to) =>
        to.length
          ? sendMail(c.env, { to, replyTo: me.email, subject: `【${conf.siteName} 管理】購入希望が届きました${item.is_managed ? '（運営代行）' : ''}`, text: `購入希望者: ${me.display_name} <${me.email}>\n${summary}\n\n${conf.siteUrl}/mahoroba_admin/requests/${id}` })
          : null
      ),
    ])
  );
  return c.redirect(`/requests/${id}?m=requested`);
});

member.get('/requests/:id{[0-9]{1,10}}', async (c) => {
  const me = await need(c);
  if (me instanceof Response) return me;
  const r = await c.env.DB.prepare(`${REQ} WHERE r.id = ? AND r.buyer_id = ?`).bind(Number(c.req.param('id')), me.id).first<RequestRow>();
  return r ? page(c, <RequestDetailPage conf={cfg(c.env)} me={me} r={r} msgs={await requestThread(c.env.DB, r.id)} offers={await requestOffers(c.env.DB, r.id)} notice={NOTICE[c.req.query('m') || '']} />) : notFound(c);
});

// 購入希望者 → 出品者へのメッセージ
member.post('/requests/:id{[0-9]{1,10}}/messages', async (c) => {
  const me = await need(c);
  if (me instanceof Response) return me;
  const db = c.env.DB;
  const r = await db.prepare(`${REQ.replace('s.name AS seller_name', 's.name AS seller_name, s.user_id AS seller_user_id, s.is_managed')} WHERE r.id = ? AND r.buyer_id = ?`).bind(Number(c.req.param('id')), me.id).first<RequestRow & { seller_user_id: number | null; is_managed: number }>();
  if (!r) return notFound(c);
  const body = cleanBody(((await c.req.parseBody()) as Body).body);
  const errors: string[] = [];
  if (!requestOpen(r.status)) errors.push('この購入希望は終了しているため、メッセージは送れません。');
  else if (!body) errors.push('メッセージを入力してください');
  else if (await overDailyLimit(db, me.id)) errors.push('1 日に送れるメッセージの上限に達しました。時間をおいてからお試しください。');
  if (errors.length || !body) return page(c, <RequestDetailPage conf={cfg(c.env)} me={me} r={r} msgs={await requestThread(db, r.id)} offers={await requestOffers(db, r.id)} errors={errors} />, 400);
  await db.prepare("INSERT INTO messages (request_id, sender, author_user_id, body) VALUES (?, 'buyer', ?, ?)").bind(r.id, me.id, body).run();
  await notify(c, r.seller_user_id, { kind: 'message', title: `${me.display_name} さんからメッセージが届きました`, body: `「${r.title}」の購入希望について`, link: `/seller/requests/${r.id}#thread` });
  if (!r.seller_user_id || r.is_managed) {
    const conf = cfg(c.env);
    c.executionCtx.waitUntil(adminEmails(db).then((to) => (to.length ? sendMail(c.env, { to, subject: `【${conf.siteName} 管理】購入希望 #${r.id} にメッセージが届きました`, text: `${me.display_name} さんから「${r.title}」（${r.seller_name}）についてメッセージが届きました。\n\n${body}\n\n${conf.siteUrl}/mahoroba_admin/requests/${r.id}` }) : null)));
  }
  return c.redirect(`/requests/${r.id}?m=sentmsg#thread`);
});

member.post('/requests/:id{[0-9]{1,10}}/cancel', async (c) => {
  const me = await need(c);
  if (me instanceof Response) return me;
  const id = Number(c.req.param('id'));
  const res = await c.env.DB.prepare("UPDATE purchase_requests SET status = 'cancelled', updated_at = ? WHERE id = ? AND buyer_id = ? AND status = 'requested'").bind(nowIso(), id, me.id).run();
  if (res.meta.changes) {
    const row = await c.env.DB.prepare('SELECT l.title, s.user_id FROM purchase_requests r JOIN listings l ON l.id = r.listing_id JOIN sellers s ON s.id = r.seller_id WHERE r.id = ?').bind(id).first<{ title: string; user_id: number | null }>();
    await notify(c, row?.user_id, { kind: 'request', title: `「${row?.title}」の購入希望が取り消されました`, link: `/seller/requests/${id}` });
  }
  return c.redirect(`/requests/${id}?m=cancelled`);
});

// ---------- 専用オファーへの返事 ----------
const findOffer = (db: D1Database, id: number, buyerId: number) =>
  db
    .prepare('SELECT o.id, o.request_id, o.price, l.title, l.type, s.name AS seller_name, s.user_id AS seller_user_id, s.is_managed FROM offers o JOIN listings l ON l.id = o.listing_id JOIN sellers s ON s.id = o.seller_id WHERE o.id = ? AND o.buyer_id = ?')
    .bind(id, buyerId)
    .first<{ id: number; request_id: number; price: number; title: string; type: string; seller_name: string; seller_user_id: number | null; is_managed: number }>();

for (const act of ['accept', 'decline'] as const) {
  member.post(`/offers/:id{[0-9]{1,10}}/${act}`, async (c) => {
    const me = await need(c);
    if (me instanceof Response) return me;
    const db = c.env.DB;
    const o = await findOffer(db, Number(c.req.param('id')), me.id);
    if (!o) return notFound(c);
    const yes = act === 'accept';
    // 物販は海外へ配送しないため、日本語以外のページからは受けられない
    if (yes && o.type === 'goods' && c.env.LANG) return page(c, <JapanOnlyPage conf={cfg(c.env)} path={`/requests/${o.request_id}`} />, 400);
    const res = yes ? await acceptOffer(db, me.id, o.id) : null;
    const done = yes ? !!res?.isNew : await declineOffer(db, me.id, o.id);
    const to = res?.requestId ?? o.request_id;
    if (done) {
      const title = `${me.display_name} さんが専用オファーを${yes ? '受けました' : '見送りました'}`;
      await notify(c, o.seller_user_id, { kind: 'request', title, body: `商品・サービス: ${o.title}\n価格: ${yen(o.price)}`, link: `/seller/requests/${to}` });
      if (!o.seller_user_id || o.is_managed) {
        const conf = cfg(c.env);
        c.executionCtx.waitUntil(adminEmails(db).then((mails) => (mails.length ? sendMail(c.env, { to: mails, subject: `【${conf.siteName} 管理】${title}`, text: `商品・サービス: ${o.title}\n出品者: ${o.seller_name}\n価格: ${yen(o.price)}\n\n${conf.siteUrl}/mahoroba_admin/requests/${to}` }) : null)));
      }
    }
    return c.redirect(`/requests/${to}?m=${yes ? (res ? 'offerok' : 'offerbad') : 'offerno'}`);
  });
}

// ---------- お問い合わせ ----------
const SUBJECT_PRESET: Record<string, string> = { seller: '出品について' };

member.get('/contact', async (c) => {
  const me = await loadMember(c);
  return page(c, <ContactPage conf={cfg(c.env)} v={{ name: me?.display_name || '', email: me?.email || '', subject: SUBJECT_PRESET[c.req.query('subject') || ''] || '', body: '' }} />);
});

member.post('/contact', async (c) => {
  const b = (await c.req.parseBody()) as Body;
  const v = { name: str(b, 'name', 60), email: str(b, 'email', 254), subject: str(b, 'subject', 100), body: str(b, 'body', 3000) };
  const errors: string[] = [];
  if (!v.name) errors.push('お名前を入力してください');
  if (!isValidEmail(v.email)) errors.push('メールアドレスを正しく入力してください');
  if (!v.subject) errors.push('件名を入力してください');
  if (!v.body) errors.push('内容を入力してください');
  if (!errors.length && !(await turnstileOk(c, b))) errors.push('確認に失敗しました。もう一度お試しください。');
  if (errors.length) return page(c, <ContactPage conf={cfg(c.env)} v={v} errors={errors} />, 400);
  const res = await c.env.DB.prepare('INSERT INTO contacts (name, email, subject, body) VALUES (?, ?, ?, ?)').bind(v.name, v.email, v.subject, v.body).run();
  const conf = cfg(c.env);
  c.executionCtx.waitUntil(
    adminEmails(c.env.DB).then((to) =>
      to.length ? sendMail(c.env, { to, replyTo: v.email, subject: `【${conf.siteName} 管理】お問い合わせ: ${v.subject}`, text: `${v.name} <${v.email}>\n\n${v.body}\n\n${conf.siteUrl}/mahoroba_admin/contacts/${res.meta.last_row_id}` }) : null
    )
  );
  return page(c, <MessagePage conf={conf} path="/contact" title="送信しました" text="お問い合わせありがとうございます。内容を確認のうえ、メールでご連絡します。" link={{ href: '/', label: 'トップへ戻る' }} />);
});

// ---------- 通報 ----------
const reportItem = (db: D1Database, id: number) => db.prepare("SELECT id, title FROM listings WHERE id = ? AND status = 'published'").bind(id).first<{ id: number; title: string }>();

member.get('/report', async (c) => {
  const item = await reportItem(c.env.DB, Number(c.req.query('item')));
  return item ? page(c, <ReportPage conf={cfg(c.env)} item={item} />) : notFound(c);
});

member.post('/report', async (c) => {
  const b = (await c.req.parseBody()) as Body;
  const item = await reportItem(c.env.DB, Number(str(b, 'listing_id', 12)));
  if (!item) return notFound(c);
  const reason = str(b, 'reason', 40);
  const errors: string[] = [];
  if (!(REPORT_REASONS as readonly string[]).includes(reason)) errors.push('理由を選んでください');
  if (!errors.length && !(await turnstileOk(c, b))) errors.push('確認に失敗しました。もう一度お試しください。');
  if (errors.length) return page(c, <ReportPage conf={cfg(c.env)} item={item} errors={errors} />, 400);
  const me = await loadMember(c);
  await c.env.DB.prepare("INSERT INTO reports (reporter_id, target_type, target_id, reason, detail) VALUES (?, 'listing', ?, ?, ?)")
    .bind(me?.id ?? null, item.id, reason, str(b, 'detail', 1000))
    .run();
  return page(c, <MessagePage conf={cfg(c.env)} path="/report" title="通報を受け付けました" text="お知らせいただきありがとうございます。運営が内容を確認します。" link={{ href: `/items/${item.id}`, label: '出品のページへ戻る' }} />);
});
