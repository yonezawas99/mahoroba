// 管理画面のビュー（hono/jsx SSR。インラインスクリプトは使わない = CSP で禁止している）
import type { Child, FC } from 'hono/jsx';
import type { AdminUser } from '../env';
import type { ImageRow } from '../lib/images';
import { ADMIN_BASE } from '../lib/auth';

export type Flash = { type: 'success' | 'error'; text: string };

const Shell: FC<{ title: string; siteName: string; turnstile?: boolean; children?: Child }> = ({ title, siteName, turnstile, children }) => (
  <html lang="ja">
    <head>
      <meta charset="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <meta name="robots" content="noindex, nofollow" />
      <title>{`${title} | ${siteName} 管理`}</title>
      <link rel="stylesheet" href="/assets/admin.css" />
      {turnstile && <script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer></script>}
    </head>
    <body>{children}</body>
  </html>
);

const Messages: FC<{ flash?: Flash; errors?: string[] }> = ({ flash, errors }) => (
  <>
    {flash && <p class={`msg ${flash.type}`}>{flash.text}</p>}
    {errors && errors.length > 0 && (
      <ul class="msg error">
        {errors.map((e) => (
          <li>{e}</li>
        ))}
      </ul>
    )}
  </>
);

export const LoginPage: FC<{ siteName: string; siteKey: string; error?: string }> = ({ siteName, siteKey, error }) => (
  <Shell title="ログイン" siteName={siteName} turnstile>
    <main class="login">
      <h1>{siteName} 管理</h1>
      {error && <p class="msg error">{error}</p>}
      {!siteKey && <p class="msg error">TURNSTILE_SITE_KEY が未設定のためログインできません。</p>}
      <form method="post" action={`${ADMIN_BASE}/login`}>
        <label>
          ユーザー名
          <input type="text" name="username" autocomplete="username" maxlength={64} required autofocus />
        </label>
        <label>
          パスワード
          <input type="password" name="password" autocomplete="current-password" maxlength={128} required />
        </label>
        <div class="cf-turnstile" data-sitekey={siteKey}></div>
        <button type="submit">ログイン</button>
      </form>
    </main>
  </Shell>
);

type PageProps = { siteName: string; me: AdminUser; csrf: string; flash?: Flash; errors?: string[] };

const Page: FC<PageProps & { title: string; children?: Child }> = ({ title, siteName, me, csrf, flash, errors, children }) => (
  <Shell title={title} siteName={siteName}>
    <header class="bar">
      <strong>{siteName} 管理</strong>
      <nav>
        <a href={`${ADMIN_BASE}/`}>ダッシュボード</a>
        <a href={`${ADMIN_BASE}/images`}>画像</a>
        <a href={`${ADMIN_BASE}/password`}>パスワード変更</a>
      </nav>
      <form method="post" action={`${ADMIN_BASE}/logout`}>
        <input type="hidden" name="_csrf" value={csrf} />
        <span>{me.display_name || me.username}</span>
        <button type="submit" class="link">ログアウト</button>
      </form>
    </header>
    <main>
      <h1>{title}</h1>
      <Messages flash={flash} errors={errors} />
      {children}
    </main>
  </Shell>
);

export type ConfigStatus = { label: string; ok: boolean; note?: string }[];

export const DashboardPage: FC<PageProps & { status: ConfigStatus }> = (p) => (
  <Page title="ダッシュボード" {...p}>
    <section>
      <h2>設定状況</h2>
      <table>
        <tbody>
          {p.status.map((s) => (
            <tr>
              <th>{s.label}</th>
              <td class={s.ok ? 'ok' : s.note ? '' : 'ng'}>{s.ok ? '設定済み' : s.note ? '既定値を使用' : '未設定'}</td>
              <td>{s.note || ''}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
    <section>
      <h2>テストメール送信（SES）</h2>
      <form method="post" action={`${ADMIN_BASE}/mail-test`} class="inline">
        <input type="hidden" name="_csrf" value={p.csrf} />
        <input type="email" name="to" placeholder="宛先メールアドレス" value={p.me.email} maxlength={254} required />
        <button type="submit">送信</button>
      </form>
    </section>
  </Page>
);

export const PasswordPage: FC<PageProps & { force: boolean }> = (p) => (
  <Page title="パスワード変更" {...p}>
    {p.force && <p class="msg error">初回ログインのため、パスワードを変更してください。</p>}
    <form method="post" action={`${ADMIN_BASE}/password`} class="stack">
      <input type="hidden" name="_csrf" value={p.csrf} />
      <label>
        現在のパスワード
        <input type="password" name="current_password" autocomplete="current-password" maxlength={128} required />
      </label>
      <label>
        新しいパスワード
        <input type="password" name="new_password" autocomplete="new-password" minlength={12} maxlength={128} required />
      </label>
      <label>
        新しいパスワード（確認）
        <input type="password" name="new_password2" autocomplete="new-password" minlength={12} maxlength={128} required />
      </label>
      <p class="hint">12文字以上・英大文字／英小文字／数字／記号をすべて含む・8種類以上の文字。ユーザー名、推測しやすい語、同じ文字の3連続、連番やキーボード並びは使えません。</p>
      <button type="submit">変更する</button>
    </form>
  </Page>
);

export const ImagesPage: FC<PageProps & { rows: ImageRow[]; nextBefore: number | null; imageBaseUrl: string }> = (p) => (
  <Page title="画像" {...p}>
    <form method="post" action={`${ADMIN_BASE}/images`} enctype="multipart/form-data" class="inline">
      <input type="hidden" name="_csrf" value={p.csrf} />
      <input type="file" name="file" accept="image/jpeg,image/png,image/gif,image/webp" required />
      <button type="submit">アップロード</button>
    </form>
    <p class="hint">JPEG / PNG / GIF / WebP・10MB まで。{p.imageBaseUrl} から配信されます。</p>
    <ul class="images">
      {p.rows.map((r) => {
        const url = `${p.imageBaseUrl}/${r.key}`;
        return (
          <li>
            <a href={url} target="_blank" rel="noopener">
              <img src={url} alt={r.original_name} loading="lazy" />
            </a>
            <input type="text" value={url} readonly />
            <small>
              {r.original_name}（{Math.ceil(r.size / 1024)} KB）
            </small>
            <form method="post" action={`${ADMIN_BASE}/images/${r.id}/delete`}>
              <input type="hidden" name="_csrf" value={p.csrf} />
              <button type="submit" class="link danger">削除</button>
            </form>
          </li>
        );
      })}
    </ul>
    {p.rows.length === 0 && <p>画像はまだありません。</p>}
    {p.nextBefore && <a href={`${ADMIN_BASE}/images?before=${p.nextBefore}`}>次へ</a>}
  </Page>
);
