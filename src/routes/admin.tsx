// /mahoroba_admin 配下のルート
import type { Context } from 'hono';
import { Hono } from 'hono';
import type { AppEnv } from '../env';
import { cfg } from '../env';
import { ADMIN_BASE, attemptLogin, requireAuth, requireCsrf, sameOrigin } from '../lib/auth';
import { deleteImage, listImages, saveImage } from '../lib/images';
import { hashPassword, validatePasswordPolicy, verifyPassword } from '../lib/password';
import { sendMail, sesConfigured } from '../lib/ses';
import { createSession, destroySession, loadSession, revokeOtherSessions } from '../lib/session';
import { verifyTurnstile } from '../lib/turnstile';
import { clientIp, isValidEmail, nowIso, timingSafeEqual } from '../lib/util';
import type { ConfigStatus, Flash } from '../views/admin';
import { DashboardPage, ImagesPage, LoginPage, PasswordPage } from '../views/admin';

type C = Context<AppEnv>;

// 処理後のメッセージはリダイレクト 先の ?m=<キー> で渡す（任意の文字列は表示しない）
const FLASH: Record<string, Flash> = {
  pw: { type: 'success', text: 'パスワードを変更しました。' },
  up: { type: 'success', text: '画像をアップロードしました。' },
  del: { type: 'success', text: '画像を削除しました。' },
  mail: { type: 'success', text: 'テストメールを送信しました。' },
};
const flashOf = (c: C): Flash | undefined => FLASH[c.req.query('m') || ''];

const render = async (c: C, node: unknown, status: 200 | 400 | 401 = 200) => c.html('<!DOCTYPE html>' + String(await node), status);

const base = (c: C) => ({ siteName: cfg(c.env).siteName, me: c.get('user'), csrf: c.get('session').csrf_token });

export const admin = new Hono<AppEnv>();

// 管理画面は検索対象外・キャッシュ禁止・他サイトへの埋め込み禁止。スクリプトは自サイトと Turnstile のみ
admin.use('*', async (c, next) => {
  await next();
  const img = cfg(c.env).imageBaseUrl;
  c.header('Cache-Control', 'no-store');
  c.header('X-Robots-Tag', 'noindex, nofollow');
  c.header('X-Frame-Options', 'DENY');
  c.header(
    'Content-Security-Policy',
    `default-src 'self'; script-src 'self' https://challenges.cloudflare.com; frame-src https://challenges.cloudflare.com; img-src 'self' data: ${img}; style-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'`
  );
});

// ---- 未ログインで使うルート ----
admin.get('/login', async (c) => {
  if (await loadSession(c)) return c.redirect(`${ADMIN_BASE}/`);
  const { siteName, turnstileSiteKey } = cfg(c.env);
  return render(c, <LoginPage siteName={siteName} siteKey={turnstileSiteKey} />);
});

admin.post('/login', async (c) => {
  const { siteName, turnstileSiteKey } = cfg(c.env);
  const fail = (error: string) => render(c, <LoginPage siteName={siteName} siteKey={turnstileSiteKey} error={error} />, 401);
  if (!sameOrigin(c)) return fail('不正なリクエストです。');
  const body = await c.req.parseBody();
  const str = (k: string) => (typeof body[k] === 'string' ? (body[k] as string) : '');
  // Turnstile は必須（未設定なら常に失敗）
  if (!(await verifyTurnstile(c.env.TURNSTILE_SECRET_KEY, str('cf-turnstile-response'), clientIp(c.req.raw)))) {
    return fail('BOT 判定に失敗しました。もう一度お試しください。');
  }
  const result = await attemptLogin(c, str('username'), str('password'));
  if (!result.ok) return fail(result.reason === 'locked' ? 'ログイン試行回数が上限に達しました。15分後にお試しください。' : 'ユーザー名またはパスワードが違います。');
  await createSession(c, result.user.id);
  return c.redirect(result.user.must_change_password ? `${ADMIN_BASE}/password` : `${ADMIN_BASE}/`);
});

admin.post('/logout', async (c) => {
  const loaded = await loadSession(c);
  if (loaded) {
    const body = await c.req.parseBody();
    const token = typeof body._csrf === 'string' ? body._csrf : '';
    if (!sameOrigin(c) || !timingSafeEqual(token, loaded.session.csrf_token)) return c.text('不正なリクエストです。', 403);
  }
  await destroySession(c);
  return c.redirect(`${ADMIN_BASE}/login`);
});

// ---- 以下は要ログイン。更新系は CSRF 検証 ----
admin.use('*', requireAuth, requireCsrf);

const statusOf = (c: C): ConfigStatus => {
  const e = c.env;
  const conf = cfg(e);
  return [
    { label: 'TURNSTILE_SITE_KEY', ok: !!e.TURNSTILE_SITE_KEY },
    { label: 'TURNSTILE_SECRET_KEY', ok: !!e.TURNSTILE_SECRET_KEY },
    { label: 'AWS_SES_ACCESS_KEY_ID / AWS_SES_SECRET_ACCESS_KEY', ok: sesConfigured(e) },
    { label: 'AWS_SES_REGION', ok: !!e.AWS_SES_REGION, note: `使用値: ${conf.sesRegion}` },
    { label: 'MAIL_FROM', ok: !!e.MAIL_FROM, note: `使用値: ${conf.mailFrom}` },
    { label: 'SITE_URL', ok: !!e.SITE_URL, note: `使用値: ${conf.siteUrl}` },
    { label: 'IMAGE_BASE_URL', ok: !!e.IMAGE_BASE_URL, note: `使用値: ${conf.imageBaseUrl}` },
  ];
};

admin.get('/', (c) => render(c, <DashboardPage {...base(c)} flash={flashOf(c)} status={statusOf(c)} />));

admin.post('/mail-test', async (c) => {
  const body = await c.req.parseBody();
  const to = typeof body.to === 'string' ? body.to.trim() : '';
  const { siteName } = cfg(c.env);
  const result = isValidEmail(to)
    ? await sendMail(c.env, { to: [to], subject: `【${siteName}】テストメール`, text: `${siteName} 管理画面からのテストメールです。\n送信日時: ${nowIso()}\n` })
    : { ok: false, error: 'メールアドレスの形式が正しくありません' };
  if (result.ok) return c.redirect(`${ADMIN_BASE}/?m=mail`);
  return render(c, <DashboardPage {...base(c)} errors={[`送信に失敗しました: ${result.error}`]} status={statusOf(c)} />, 400);
});

admin.get('/password', (c) => render(c, <PasswordPage {...base(c)} force={!!c.get('user').must_change_password} />));

admin.post('/password', async (c) => {
  const body = await c.req.parseBody();
  const str = (k: string) => (typeof body[k] === 'string' ? (body[k] as string) : '');
  const me = c.get('user');
  const session = c.get('session');
  const np = str('new_password');
  const errors: string[] = [];
  const row = await c.env.DB.prepare('SELECT password_hash FROM admin_users WHERE id = ?').bind(me.id).first<{ password_hash: string }>();
  if (!row || !(await verifyPassword(str('current_password').slice(0, 128), row.password_hash))) errors.push('現在のパスワードが違います');
  if (np !== str('new_password2')) errors.push('新しいパスワードが一致しません');
  errors.push(...validatePasswordPolicy(np, me.username));
  if (row && np.length <= 128 && (await verifyPassword(np, row.password_hash))) errors.push('現在と同じパスワードは使用できません');
  if (errors.length) return render(c, <PasswordPage {...base(c)} errors={errors} force={!!me.must_change_password} />, 400);

  const now = nowIso();
  await c.env.DB.prepare('UPDATE admin_users SET password_hash = ?, must_change_password = 0, password_changed_at = ?, updated_at = ? WHERE id = ?')
    .bind(await hashPassword(np), now, now, me.id)
    .run();
  await revokeOtherSessions(c.env.DB, me.id, session.id);
  return c.redirect(`${ADMIN_BASE}/?m=pw`);
});

const imagesPage = async (c: C, errors?: string[]) => {
  const before = Number(c.req.query('before')) || undefined;
  const { rows, nextBefore } = await listImages(c.env.DB, before);
  return render(c, <ImagesPage {...base(c)} flash={flashOf(c)} errors={errors} rows={rows} nextBefore={nextBefore} imageBaseUrl={cfg(c.env).imageBaseUrl} />, errors ? 400 : 200);
};

admin.get('/images', (c) => imagesPage(c));

admin.post('/images', async (c) => {
  const body = await c.req.parseBody();
  const file = body.file;
  if (!(file instanceof File)) return imagesPage(c, ['ファイルを選択してください']);
  const result = await saveImage(c.env, file, c.get('user').id);
  return result.ok ? c.redirect(`${ADMIN_BASE}/images?m=up`) : imagesPage(c, [result.error]);
});

admin.post('/images/:id{[0-9]+}/delete', async (c) => {
  await deleteImage(c.env, Number(c.req.param('id')));
  return c.redirect(`${ADMIN_BASE}/images?m=del`);
});
