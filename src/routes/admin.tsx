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
import { REQUEST_STATUS, STATUS_LABEL } from '../lib/market';
import type { ListingStatus } from '../lib/market';
import { Badge, Csrf, LoginPage, PostButton, Row, dateJst } from '../views/admin';
import type { Body, C } from './admin/common';
import { adminPage, back, str } from './admin/common';
import { admins } from './admin/admins';
import { columns } from './admin/columns';
import { inbox } from './admin/inbox';
import { listings } from './admin/listings';
import { moderation } from './admin/moderation';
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
admin.route('/columns', columns);
admin.route('/admins', admins);
admin.route('/', moderation);

// ---- ダッシュボード ----
const dashboard = async (c: C) => {
  const db = c.env.DB;
  const d1 = new Date(Date.now() - 86400000).toISOString();
  const d7 = new Date(Date.now() - 7 * 86400000).toISOString();
  const d30 = new Date(Date.now() - 30 * 86400000).toISOString();
  const [nQ, periodQ, statusQ, reqQ, userQ, pendingQ, busyQ, topQ] = await db.batch([
    db.prepare(
      `SELECT (SELECT COUNT(*) FROM listings WHERE status = 'suspended') AS stopped,
              (SELECT COUNT(*) FROM sellers WHERE listing_blocked = 1)   AS blocked,
              (SELECT COUNT(*) FROM listings WHERE status = 'published') AS published,
              (SELECT COUNT(*) FROM listings WHERE is_demo = 1)          AS demo,
              (SELECT COUNT(*) FROM sellers)                             AS sellers,
              (SELECT COUNT(*) FROM sellers WHERE user_id IS NOT NULL)   AS member_sellers,
              (SELECT COUNT(*) FROM users WHERE deleted_at IS NULL)      AS users,
              (SELECT COUNT(*) FROM users WHERE status = 'suspended' AND deleted_at IS NULL) AS suspended,
              (SELECT COUNT(*) FROM users WHERE support_pending = 1)     AS support,
              (SELECT COUNT(*) FROM purchase_requests WHERE status = 'requested') AS requests,
              (SELECT COUNT(*) FROM reports  WHERE status = 'open')      AS reports,
              (SELECT COUNT(*) FROM contacts WHERE status = 'open')      AS contacts`
    ),
    // 期間ごとの件数（直近 24 時間 / 7 日 / 30 日）。30 日分だけを読んで数える
    db
      .prepare(
        `SELECT 'users' AS k, COALESCE(SUM(created_at > ?), 0) AS d1, COALESCE(SUM(created_at > ?), 0) AS d7, COUNT(*) AS d30 FROM users WHERE created_at > ?
         UNION ALL SELECT 'requests', COALESCE(SUM(created_at > ?), 0), COALESCE(SUM(created_at > ?), 0), COUNT(*) FROM purchase_requests WHERE created_at > ?
         UNION ALL SELECT 'listings', COALESCE(SUM(created_at > ?), 0), COALESCE(SUM(created_at > ?), 0), COUNT(*) FROM listings WHERE created_at > ?
         UNION ALL SELECT 'messages', COALESCE(SUM(created_at > ?), 0), COALESCE(SUM(created_at > ?), 0), COUNT(*) FROM messages WHERE created_at > ?
         UNION ALL SELECT 'favorites', COALESCE(SUM(created_at > ?), 0), COALESCE(SUM(created_at > ?), 0), COUNT(*) FROM favorites WHERE created_at > ?`
      )
      .bind(d1, d7, d30, d1, d7, d30, d1, d7, d30, d1, d7, d30, d1, d7, d30),
    db.prepare('SELECT status, COUNT(*) AS n FROM listings GROUP BY status'),
    db.prepare('SELECT r.id, r.status, r.created_at, l.title, u.display_name AS buyer_name, s.name AS seller_name, s.is_managed FROM purchase_requests r JOIN listings l ON l.id = r.listing_id JOIN users u ON u.id = r.buyer_id JOIN sellers s ON s.id = r.seller_id ORDER BY r.id DESC LIMIT 6'),
    db.prepare('SELECT u.id, u.email, u.display_name, u.email_verified_at, u.created_at FROM users u WHERE u.deleted_at IS NULL ORDER BY u.id DESC LIMIT 6'),
    // 審査なしで公開されるため、会員の出品のうち最近公開・更新されたものを確認用に出す
    db.prepare("SELECT l.id, l.title, l.updated_at, s.name AS seller_name FROM listings l JOIN sellers s ON s.id = l.seller_id WHERE l.status = 'published' AND s.is_managed = 0 ORDER BY l.updated_at DESC LIMIT 10"),
    // 24 時間の出品が多い出品者（大量出品の確認用）
    db.prepare('SELECT s.id, s.name, s.listing_blocked, COUNT(*) AS n FROM listings l JOIN sellers s ON s.id = l.seller_id WHERE l.created_at > ? GROUP BY s.id ORDER BY n DESC, s.id DESC LIMIT 6').bind(d1),
    db.prepare(
      `SELECT l.id, l.title, s.name AS seller_name, (SELECT COUNT(*) FROM favorites f WHERE f.listing_id = l.id) AS favorites, (SELECT COUNT(*) FROM purchase_requests r WHERE r.listing_id = l.id) AS requests
         FROM listings l JOIN sellers s ON s.id = l.seller_id WHERE l.status = 'published' ORDER BY requests DESC, favorites DESC, l.id DESC LIMIT 6`
    ),
  ]);
  const n = (nQ.results as Record<string, number>[])[0] || {};
  const period = Object.fromEntries((periodQ.results as { k: string; d1: number; d7: number; d30: number }[]).map((r) => [r.k, r]));
  const byStatus = Object.fromEntries((statusQ.results as { status: string; n: number }[]).map((r) => [r.status, r.n]));
  const requests = reqQ.results as { id: number; status: string; created_at: string; title: string; buyer_name: string; seller_name: string; is_managed: number }[];
  const newUsers = userQ.results as { id: number; email: string; display_name: string; email_verified_at: string | null; created_at: string }[];
  const pending = pendingQ.results as { id: number; title: string; updated_at: string; seller_name: string }[];
  const busy = busyQ.results as { id: number; name: string; listing_blocked: number; n: number }[];
  const top = topQ.results as { id: number; title: string; seller_name: string; favorites: number; requests: number }[];
  const todo = [
    { label: '新しい購入希望', value: n.requests ?? 0, href: '/requests?status=requested' },
    { label: '未返信のメッセージ', value: n.support ?? 0, href: '/messages' },
    { label: '未対応の通報', value: n.reports ?? 0, href: '/reports' },
    { label: '未対応のお問い合わせ', value: n.contacts ?? 0, href: '/contacts' },
  ];
  const totals = [
    { label: '公開中の出品', value: n.published ?? 0, href: '/listings?status=published' },
    { label: '出品者', value: n.sellers ?? 0, href: '/sellers', sub: `うち会員 ${n.member_sellers ?? 0}` },
    { label: '会員', value: n.users ?? 0, href: '/users', sub: `利用停止 ${n.suspended ?? 0}` },
  ];
  const PERIOD: [string, string][] = [
    ['users', '会員登録'],
    ['requests', '購入希望'],
    ['listings', '出品の登録'],
    ['messages', 'メッセージ'],
    ['favorites', 'お気に入り'],
  ];
  return adminPage(
    c,
    'ダッシュボード',
    <>
      <h2 class="dash-title">対応が必要なもの</h2>
      <div class="stat-grid">
        {todo.map((s) => (
          <a class={`stat${s.value > 0 ? ' stat--alert' : ''}`} href={`${ADMIN_BASE}${s.href}`}>
            <span class="stat__value">{s.value}</span>
            <span class="stat__label">{s.label}</span>
          </a>
        ))}
      </div>
      <h2 class="dash-title">全体</h2>
      <div class="stat-grid">
        {totals.map((s) => (
          <a class="stat" href={`${ADMIN_BASE}${s.href}`}>
            <span class="stat__value">{s.value}</span>
            <span class="stat__label">{s.label}</span>
            {s.sub && <span class="stat__sub">{s.sub}</span>}
          </a>
        ))}
      </div>
      {(n.demo ?? 0) > 0 && <p class="notice notice--info">サンプル（内容・画像が仮）の出品が {n.demo} 件あります。実際の内容・写真に差し替えたら、出品の編集画面で「サンプル」の印を外してください。</p>}

      <div class="dash-grid">
        <section class="panel">
          <h2 class="panel__title">最近の動き</h2>
          <table class="table">
            <thead>
              <tr>
                <th></th>
                <th class="col-num">24 時間</th>
                <th class="col-num">7 日</th>
                <th class="col-num">30 日</th>
              </tr>
            </thead>
            <tbody>
              {PERIOD.map(([k, label]) => (
                <tr>
                  <th>{label}</th>
                  <td class="col-num">{period[k]?.d1 ?? 0}</td>
                  <td class="col-num">{period[k]?.d7 ?? 0}</td>
                  <td class="col-num">{period[k]?.d30 ?? 0}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section class="panel">
          <h2 class="panel__title">出品の状態</h2>
          <table class="table">
            <tbody>
              {(Object.keys(STATUS_LABEL) as ListingStatus[]).map((k) => (
                <tr>
                  <th>
                    <a href={`${ADMIN_BASE}/listings?status=${k}`}>{STATUS_LABEL[k]}</a>
                  </th>
                  <td class="col-num">{byStatus[k] ?? 0}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section class="panel">
          <h2 class="panel__title">新しい購入希望</h2>
          {requests.length ? (
            <ul class="dash-list">
              {requests.map((r) => (
                <li>
                  <a href={`${ADMIN_BASE}/requests/${r.id}`}>{r.title}</a>
                  <Badge kind={r.status}>{REQUEST_STATUS[r.status] || r.status}</Badge>
                  {!!r.is_managed && <Badge kind="managed">運営代行</Badge>}
                  <small>
                    {r.buyer_name} → {r.seller_name}・{dateJst(r.created_at)}
                  </small>
                </li>
              ))}
            </ul>
          ) : (
            <p class="empty">まだありません。</p>
          )}
        </section>

        <section class="panel">
          <h2 class="panel__title">会員の出品（公開中・更新の新しい順）</h2>
          {pending.length ? (
            <ul class="dash-list">
              {pending.map((l) => (
                <li>
                  <a href={`${ADMIN_BASE}/listings/${l.id}`}>{l.title}</a>
                  <small>
                    {l.seller_name}・{dateJst(l.updated_at)}
                  </small>
                </li>
              ))}
            </ul>
          ) : (
            <p class="empty">会員の出品はまだありません。</p>
          )}
          <p class="hint">
            問題のある出品は、編集画面で状態を「公開停止」にします。公開停止中 {n.stopped ?? 0} 件・新規出品を止めている出品者 {n.blocked ?? 0} 名
          </p>
        </section>

        <section class="panel">
          <h2 class="panel__title">24 時間の出品が多い出品者</h2>
          {busy.length ? (
            <ul class="dash-list">
              {busy.map((s) => (
                <li>
                  <a href={`${ADMIN_BASE}/sellers/${s.id}`}>{s.name}</a>
                  <small>
                    {s.n} 件{s.listing_blocked ? '・新規出品を停止中' : ''}
                  </small>
                </li>
              ))}
            </ul>
          ) : (
            <p class="empty">24 時間以内の出品はありません。</p>
          )}
          <p class="hint">出品者の編集画面で、新規出品の停止・上限の変更・出品の一括停止ができます。</p>
        </section>

        <section class="panel">
          <h2 class="panel__title">新しい会員</h2>
          {newUsers.length ? (
            <ul class="dash-list">
              {newUsers.map((u) => (
                <li>
                  <a href={`${ADMIN_BASE}/users/${u.id}`}>{u.display_name || u.email}</a>
                  {!u.email_verified_at && <Badge kind="muted">メール未確認</Badge>}
                  <small>
                    {u.email}・{dateJst(u.created_at)}
                  </small>
                </li>
              ))}
            </ul>
          ) : (
            <p class="empty">まだいません。</p>
          )}
        </section>

        <section class="panel">
          <h2 class="panel__title">反応の多い出品</h2>
          <table class="table">
            <thead>
              <tr>
                <th>出品</th>
                <th class="col-num">購入希望</th>
                <th class="col-num">お気に入り</th>
              </tr>
            </thead>
            <tbody>
              {top.map((l) => (
                <tr>
                  <td>
                    <a href={`${ADMIN_BASE}/listings/${l.id}`}>{l.title}</a>
                    <br />
                    <small>{l.seller_name}</small>
                  </td>
                  <td class="col-num">{l.requests}</td>
                  <td class="col-num">{l.favorites}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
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
