// /mahoroba_admin 配下のルート（ログイン・ダッシュボード・パスワード・メディア）。各管理機能は src/routes/admin/*.tsx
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
import { Csrf, LoginPage, PostButton, Row, dateJst } from '../views/admin';
import type { Body, C } from './admin/common';
import { adminPage, back, str } from './admin/common';
import { inbox } from './admin/inbox';
import { listings } from './admin/listings';
import { sellers } from './admin/sellers';
import { taxonomy } from './admin/taxonomy';
import { users } from './admin/users';
import { wants } from './admin/wants';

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

const loginHtml = async (c: C, error?: string) => {
  const { siteName, turnstileSiteKey } = cfg(c.env);
  return c.html('<!DOCTYPE html>' + String(await (<LoginPage siteName={siteName} siteKey={turnstileSiteKey} error={error} />)), error ? 401 : 200);
};

// ---- 未ログインで使うルート ----
admin.get('/login', async (c) => ((await loadSession(c)) ? c.redirect(`${ADMIN_BASE}/`) : loginHtml(c)));

admin.post('/login', async (c) => {
  if (!sameOrigin(c)) return loginHtml(c, '不正なリクエストです。');
  const body = (await c.req.parseBody()) as Body;
  // Turnstile は必須（未設定なら常に失敗）
  if (!(await verifyTurnstile(c.env.TURNSTILE_SECRET_KEY, str(body, 'cf-turnstile-response', 4096), clientIp(c.req.raw)))) {
    return loginHtml(c, 'BOT 判定に失敗しました。もう一度お試しください。');
  }
  const password = typeof body.password === 'string' ? body.password : '';
  const result = await attemptLogin(c, str(body, 'username', 64), password);
  if (!result.ok) return loginHtml(c, result.reason === 'locked' ? 'ログイン試行回数が上限に達しました。15分後にお試しください。' : 'ユーザー名またはパスワードが違います。');
  await createSession(c, result.user.id);
  return c.redirect(result.user.must_change_password ? `${ADMIN_BASE}/password` : `${ADMIN_BASE}/`);
});

admin.post('/logout', async (c) => {
  const loaded = await loadSession(c);
  if (loaded) {
    const body = (await c.req.parseBody()) as Body;
    if (!sameOrigin(c) || !timingSafeEqual(str(body, '_csrf', 128), loaded.session.csrf_token)) return c.text('不正なリクエストです。', 403);
  }
  await destroySession(c);
  return c.redirect(`${ADMIN_BASE}/login`);
});

// ---- 以下は要ログイン。更新系は CSRF 検証 ----
admin.use('*', requireAuth, requireCsrf);

admin.route('/listings', listings);
admin.route('/sellers', sellers);
admin.route('/users', users);
admin.route('/', taxonomy);
admin.route('/', inbox);
admin.route('/wants', wants);

// ---- ダッシュボード ----
const dashboard = async (c: C) => {
  const e = c.env;
  const conf = cfg(e);
  const n = await e.DB.prepare(
    `SELECT (SELECT COUNT(*) FROM listings WHERE status = 'pending')   AS pending,
            (SELECT COUNT(*) FROM listings WHERE status = 'published') AS published,
            (SELECT COUNT(*) FROM listings WHERE is_demo = 1)          AS demo,
            (SELECT COUNT(*) FROM sellers)                             AS sellers,
            (SELECT COUNT(*) FROM users)                               AS users,
            (SELECT COUNT(*) FROM purchase_requests WHERE status = 'requested') AS requests,
            (SELECT COUNT(*) FROM reports  WHERE status = 'open')      AS reports,
            (SELECT COUNT(*) FROM contacts WHERE status = 'open')      AS contacts`
  ).first<Record<string, number>>();
  const stats = [
    { label: '審査待ちの出品', value: n?.pending ?? 0, href: '/listings?status=pending', alert: true },
    { label: '公開中の出品', value: n?.published ?? 0, href: '/listings?status=published' },
    { label: '出品者', value: n?.sellers ?? 0, href: '/sellers' },
    { label: '会員', value: n?.users ?? 0, href: '/users' },
    { label: '新しい購入希望', value: n?.requests ?? 0, href: '/requests?status=requested' },
    { label: '未対応の通報', value: n?.reports ?? 0, href: '/reports', alert: true },
    { label: '未対応のお問い合わせ', value: n?.contacts ?? 0, href: '/contacts', alert: true },
  ];
  return adminPage(
    c,
    'ダッシュボード',
    <>
      <div class="stat-grid">
        {stats.map((s) => (
          <a class={`stat${s.alert && s.value > 0 ? ' stat--alert' : ''}`} href={`${ADMIN_BASE}${s.href}`}>
            <span class="stat__value">{s.value}</span>
            <span class="stat__label">{s.label}</span>
          </a>
        ))}
      </div>
      {(n?.demo ?? 0) > 0 && <p class="notice notice--info">サンプル（内容・画像が仮）の出品が {n?.demo} 件あります。実際の内容・写真に差し替えたら、出品の編集画面で「サンプル」の印を外してください。</p>}
    </>
  );
};

admin.get('/', (c) => dashboard(c));

// ---- 設定（設定状況の確認とテストメール。ふだん見るものではないのでダッシュボードとは分ける） ----
const settingsPage = (c: C, errors?: string[]) => {
  const e = c.env;
  const conf = cfg(e);
  const status = [
    { label: 'TURNSTILE_SITE_KEY', ok: !!e.TURNSTILE_SITE_KEY, note: '' },
    { label: 'TURNSTILE_SECRET_KEY', ok: !!e.TURNSTILE_SECRET_KEY, note: '' },
    { label: 'AWS_SES_ACCESS_KEY_ID / AWS_SES_SECRET_ACCESS_KEY', ok: sesConfigured(e), note: '' },
    { label: 'AWS_SES_REGION', ok: !!e.AWS_SES_REGION, note: conf.sesRegion },
    { label: 'MAIL_FROM', ok: !!e.MAIL_FROM, note: conf.mailFrom },
    { label: 'SITE_URL', ok: !!e.SITE_URL, note: conf.siteUrl },
    { label: 'IMAGE_BASE_URL', ok: !!e.IMAGE_BASE_URL, note: conf.imageBaseUrl },
    { label: 'SITE_INDEXABLE（検索エンジンへの掲載）', ok: conf.indexable, note: conf.indexable ? '掲載を許可' : '掲載しない（公開前）' },
  ];
  return adminPage(
    c,
    '設定',
    <>
      <section class="panel">
        <h2 class="panel__title">設定状況</h2>
        <p class="hint">値は Cloudflare ダッシュボードの「変数とシークレット」で登録します。</p>
        <table class="table">
          <tbody>
            {status.map((s) => (
              <tr>
                <th>{s.label}</th>
                <td>{s.ok ? <span class="badge badge--ok">設定済み</span> : s.note ? <span class="badge badge--muted">既定値</span> : <span class="badge badge--ng">未設定</span>}</td>
                <td>{s.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <section class="panel">
        <h2 class="panel__title">テストメール送信（SES）</h2>
        <form method="post" action={`${ADMIN_BASE}/mail-test`} class="inline-fields">
          <Csrf token={c.get('session').csrf_token} />
          <input type="email" name="to" placeholder="宛先メールアドレス" value={c.get('user').email} maxlength={254} required />
          <button type="submit" class="btn btn--primary">
            送信
          </button>
        </form>
      </section>
    </>,
    { errors, status: errors ? 400 : 200 }
  );
};

admin.get('/settings', (c) => settingsPage(c));

admin.post('/mail-test', async (c) => {
  const to = str((await c.req.parseBody()) as Body, 'to', 254);
  const { siteName } = cfg(c.env);
  const result = isValidEmail(to)
    ? await sendMail(c.env, { to: [to], subject: `【${siteName}】テストメール`, text: `${siteName} 管理画面からのテストメールです。\n送信日時: ${nowIso()}\n` })
    : { ok: false, error: 'メールアドレスの形式が正しくありません' };
  return result.ok ? back(c, '/settings', 'mail') : settingsPage(c, [`送信に失敗しました: ${result.error}`]);
});

// ---- パスワード変更 ----
const passwordPage = (c: C, errors?: string[]) =>
  adminPage(
    c,
    'パスワード変更',
    <>
      {!!c.get('user').must_change_password && <p class="notice notice--error">初回ログインのため、パスワードを変更してください。</p>}
      <form method="post" action={`${ADMIN_BASE}/password`} class="form panel">
        <Csrf token={c.get('session').csrf_token} />
        <Row label="現在のパスワード" required>
          <input type="password" name="current_password" autocomplete="current-password" maxlength={128} required />
        </Row>
        <Row label="新しいパスワード" required hint="12文字以上・英大文字／英小文字／数字／記号をすべて含む・8種類以上の文字。ユーザー名、推測しやすい語、同じ文字の3連続、連番やキーボード並びは使えません。">
          <input type="password" name="new_password" autocomplete="new-password" minlength={12} maxlength={128} required />
        </Row>
        <Row label="新しいパスワード（確認）" required>
          <input type="password" name="new_password2" autocomplete="new-password" minlength={12} maxlength={128} required />
        </Row>
        <div class="form__actions">
          <button type="submit" class="btn btn--primary">
            変更する
          </button>
        </div>
      </form>
    </>,
    { errors, status: errors ? 400 : 200 }
  );

admin.get('/password', (c) => passwordPage(c));

admin.post('/password', async (c) => {
  const body = (await c.req.parseBody()) as Body;
  const raw = (k: string) => (typeof body[k] === 'string' ? (body[k] as string) : '');
  const me = c.get('user');
  const np = raw('new_password');
  const errors: string[] = [];
  const row = await c.env.DB.prepare('SELECT password_hash FROM admin_users WHERE id = ?').bind(me.id).first<{ password_hash: string }>();
  if (!row || !(await verifyPassword(raw('current_password').slice(0, 128), row.password_hash))) errors.push('現在のパスワードが違います');
  if (np !== raw('new_password2')) errors.push('新しいパスワードが一致しません');
  errors.push(...validatePasswordPolicy(np, me.username));
  if (row && np.length <= 128 && (await verifyPassword(np, row.password_hash))) errors.push('現在と同じパスワードは使用できません');
  if (errors.length) return passwordPage(c, errors);

  const now = nowIso();
  await c.env.DB.prepare('UPDATE admin_users SET password_hash = ?, must_change_password = 0, password_changed_at = ?, updated_at = ? WHERE id = ?')
    .bind(await hashPassword(np), now, now, me.id)
    .run();
  await revokeOtherSessions(c.env.DB, me.id, c.get('session').id);
  return back(c, '/', 'pw');
});

// ---- メディア（画像） ----
const imagesPage = async (c: C, errors?: string[]) => {
  const before = Number(c.req.query('before')) || undefined;
  const { rows, nextBefore } = await listImages(c.env.DB, before);
  const base = cfg(c.env).imageBaseUrl;
  const csrf = c.get('session').csrf_token;
  return adminPage(
    c,
    'メディア',
    <>
      <form method="post" action={`${ADMIN_BASE}/images`} enctype="multipart/form-data" class="panel inline-fields">
        <Csrf token={csrf} />
        <input type="file" name="file" accept="image/jpeg,image/png,image/gif,image/webp" required />
        <button type="submit" class="btn btn--primary">
          アップロード
        </button>
        <p class="hint">JPEG / PNG / GIF / WebP・10MB まで。{base} から配信されます。</p>
      </form>
      <ul class="media-grid">
        {rows.map((r) => {
          const url = `${base}/${r.key}`;
          return (
            <li class="media">
              <a href={url} target="_blank" rel="noopener">
                <img src={url} alt={r.original_name} loading="lazy" />
              </a>
              <input type="text" value={url} readonly aria-label="画像の URL" />
              <small>
                {r.original_name}（{Math.ceil(r.size / 1024)} KB・{dateJst(r.created_at)}）
              </small>
              <PostButton action={`/images/${r.id}/delete`} csrf={csrf} label="削除" kind="danger" confirm="この画像を削除します。使用中の出品では表示されなくなります。よろしいですか？" />
            </li>
          );
        })}
      </ul>
      {rows.length === 0 && <p class="empty">画像はまだありません。</p>}
      {nextBefore && (
        <p class="pager">
          <a class="btn btn--outline btn--sm" href={`${ADMIN_BASE}/images?before=${nextBefore}`}>
            次のページ
          </a>
        </p>
      )}
    </>,
    { errors, status: errors ? 400 : 200 }
  );
};

admin.get('/images', (c) => imagesPage(c));

admin.post('/images', async (c) => {
  const file = ((await c.req.parseBody()) as Body).file;
  if (!(file instanceof File)) return imagesPage(c, ['ファイルを選択してください']);
  const result = await saveImage(c.env, file, c.get('user').id);
  return result.ok ? back(c, '/images', 'up') : imagesPage(c, [result.error]);
});

admin.post('/images/:id{[0-9]+}/delete', async (c) => {
  await deleteImage(c.env, Number(c.req.param('id')));
  return back(c, '/images', 'deleted');
});
