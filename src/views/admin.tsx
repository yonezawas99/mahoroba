// 管理画面の共通ビュー（hono/jsx SSR）。WordPress の管理画面に近い「左メニュー + 上部バー + 一覧表」の構成
// 見た目は public/assets/admin.css、動きは public/assets/admin.js（インラインスクリプトは CSP で禁止）
import type { Child, FC } from 'hono/jsx';
import type { AdminUser } from '../env';
import { ADMIN_BASE } from '../lib/auth';

export type Flash = { type: 'success' | 'error'; text: string };
export type NavCounts = { reports: number; contacts: number; requests: number; support: number };

const Icon: FC<{ name: string }> = ({ name }) => (
  <svg class="icon" aria-hidden="true" focusable="false">
    <use href={`/assets/img/icons.svg#${name}`} />
  </svg>
);

const Shell: FC<{ title: string; siteName: string; bodyClass: string; turnstile?: boolean; children?: Child }> = ({ title, siteName, bodyClass, turnstile, children }) => (
  <html lang="ja">
    <head>
      <meta charset="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <meta name="robots" content="noindex, nofollow" />
      <title>{`${title} | ${siteName} 管理`}</title>
      <link rel="icon" href="/assets/img/favicon.svg" type="image/svg+xml" />
      <link rel="stylesheet" href="/assets/admin.css" />
      {turnstile && <script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer></script>}
      <script src="/assets/admin.js" defer></script>
    </head>
    <body class={bodyClass}>{children}</body>
  </html>
);

export const Notices: FC<{ flash?: Flash; errors?: string[] }> = ({ flash, errors }) => (
  <>
    {flash && <p class={`notice notice--${flash.type}`}>{flash.text}</p>}
    {errors && errors.length > 0 && (
      <ul class="notice notice--error">
        {errors.map((e) => (
          <li>{e}</li>
        ))}
      </ul>
    )}
  </>
);

export const LoginPage: FC<{ siteName: string; siteKey: string; error?: string }> = ({ siteName, siteKey, error }) => (
  <Shell title="ログイン" siteName={siteName} bodyClass="login-page" turnstile>
    <main class="login">
      <h1 class="login__title">
        <Icon name="logo-moon" />
        {siteName} 管理
      </h1>
      {error && <p class="notice notice--error">{error}</p>}
      {!siteKey && <p class="notice notice--error">TURNSTILE_SITE_KEY が未設定のためログインできません。</p>}
      <form method="post" action={`${ADMIN_BASE}/login`} class="login__form">
        <label class="field">
          <span class="field__label">ユーザー名</span>
          <input type="text" name="username" autocomplete="username" maxlength={64} required autofocus />
        </label>
        <label class="field">
          <span class="field__label">パスワード</span>
          <input type="password" name="password" autocomplete="current-password" maxlength={128} required />
        </label>
        <div class="cf-turnstile" data-sitekey={siteKey}></div>
        <button type="submit" class="btn btn--primary btn--block">
          ログイン
        </button>
      </form>
    </main>
  </Shell>
);

type NavItem = { href: string; label: string; icon: string; badge?: number; children?: { href: string; label: string; badge?: number }[] };

const navItems = (n: NavCounts): NavItem[] => [
  { href: '', label: 'ダッシュボード', icon: 'a-dashboard' },
  {
    href: '/listings',
    label: '出品',
    icon: 'a-list',
    children: [
      { href: '/listings', label: '出品一覧' },
      { href: '/listings?status=suspended', label: '公開停止中' },
      { href: '/listings/new', label: '新規追加' },
    ],
  },
  { href: '/sellers', label: '出品者', icon: 'a-store' },
  { href: '/users', label: '会員', icon: 'a-users' },
  {
    href: '/messages',
    label: 'メッセージ',
    icon: 'message',
    badge: n.support,
    children: [
      { href: '/messages', label: '運営あて', badge: n.support },
      { href: '/messages/all', label: 'すべてのやり取り' },
      { href: '/announcements', label: 'お知らせ' },
    ],
  },
  {
    href: '/categories',
    label: '分類',
    icon: 'a-folder',
    children: [
      { href: '/categories', label: 'カテゴリー' },
      { href: '/wishes', label: '願い' },
    ],
  },
  {
    href: '/columns',
    label: 'コラム',
    icon: 'a-note',
    children: [
      { href: '/columns', label: '記事一覧' },
      { href: '/columns/new', label: '記事を追加' },
      { href: '/columns/authors', label: '書く人' },
    ],
  },
  { href: '/requests', label: '購入希望', icon: 'a-inbox', badge: n.requests },
  { href: '/reports', label: '通報', icon: 'a-flag', badge: n.reports },
  { href: '/contacts', label: 'お問い合わせ', icon: 'a-mail', badge: n.contacts },
  { href: '/images', label: 'メディア', icon: 'a-image' },
  { href: '/wants', label: '要望', icon: 'a-note' },
  {
    href: '/settings',
    label: '設定',
    icon: 'a-settings',
    children: [
      { href: '/settings', label: '設定状況・テストメール' },
      { href: '/admins', label: '管理ユーザー' },
      { href: '/logs', label: '操作履歴' },
      { href: '/password', label: 'パスワード変更' },
    ],
  },
];

export type LayoutProps = {
  siteName: string;
  me: AdminUser;
  csrf: string;
  counts: NavCounts;
  /** ADMIN_BASE を除いた現在のパス（例: /listings/3） */
  current: string;
  title: string;
  /** 見出し横のボタン（例: 新規追加） */
  action?: { href: string; label: string };
  flash?: Flash;
  errors?: string[];
  children?: Child;
};

export const AdminLayout: FC<LayoutProps> = ({ siteName, me, csrf, counts, current, title, action, flash, errors, children }) => {
  const isCurrent = (href: string) => (href === '' ? current === '' || current === '/' : current === href || current.startsWith(href + '/'));
  return (
    <Shell title={title} siteName={siteName} bodyClass="admin">
      <header class="admin-top">
        <button type="button" class="admin-top__menu" data-toggle="admin-side" aria-label="メニューを開閉">
          <Icon name="menu" />
        </button>
        <a class="admin-top__site" href={`${ADMIN_BASE}/`}>
          <Icon name="logo-moon" />
          {siteName}
        </a>
        <a class="admin-top__link" href="/" target="_blank" rel="noopener">
          <Icon name="a-external" />
          サイトを表示
        </a>
        <form method="post" action={`${ADMIN_BASE}/logout`} class="admin-top__user">
          <input type="hidden" name="_csrf" value={csrf} />
          <span>{me.display_name || me.username}</span>
          <button type="submit" class="admin-top__logout">
            <Icon name="a-logout" />
            ログアウト
          </button>
        </form>
      </header>
      <nav class="admin-side" id="admin-side" aria-label="管理メニュー">
        <ul class="admin-menu">
          {navItems(counts).map((item) => {
            const open = isCurrent(item.href) || (item.children || []).some((ch) => isCurrent(ch.href.split('?')[0]));
            return (
              <li class={`admin-menu__item${open ? ' is-current' : ''}`}>
                <a href={`${ADMIN_BASE}${item.href || '/'}`}>
                  <Icon name={item.icon} />
                  <span>{item.label}</span>
                  {!!item.badge && <span class="count">{item.badge}</span>}
                </a>
                {item.children && open && (
                  <ul class="admin-menu__sub">
                    {item.children.map((ch) => (
                      <li>
                        <a href={`${ADMIN_BASE}${ch.href}`}>
                          {ch.label}
                          {!!ch.badge && <span class="count">{ch.badge}</span>}
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      </nav>
      <main class="admin-main">
        <div class="admin-head">
          <h1 class="admin-head__title">{title}</h1>
          {action && (
            <a class="btn btn--outline btn--sm" href={`${ADMIN_BASE}${action.href}`}>
              {action.label}
            </a>
          )}
        </div>
        <Notices flash={flash} errors={errors} />
        {children}
      </main>
    </Shell>
  );
};

// ---- 一覧・フォームで使う部品 ----

export const Tabs: FC<{ items: { href: string; label: string; count?: number; current: boolean }[] }> = ({ items }) => (
  <ul class="subsubsub">
    {items.map((t) => (
      <li>
        <a href={`${ADMIN_BASE}${t.href}`} class={t.current ? 'is-current' : ''} aria-current={t.current ? 'page' : undefined}>
          {t.label}
          {t.count !== undefined && <span class="count">（{t.count}）</span>}
        </a>
      </li>
    ))}
  </ul>
);

export const SearchForm: FC<{ action: string; q: string; placeholder: string; hidden?: Record<string, string> }> = ({ action, q, placeholder, hidden }) => (
  <form class="list-search" method="get" action={`${ADMIN_BASE}${action}`}>
    {Object.entries(hidden || {}).map(([k, v]) => v && <input type="hidden" name={k} value={v} />)}
    <input type="search" name="q" value={q} placeholder={placeholder} maxlength={80} />
    <button type="submit" class="btn btn--outline btn--sm">
      検索
    </button>
  </form>
);

export const Pager: FC<{ nextHref: string | null }> = ({ nextHref }) =>
  nextHref ? (
    <p class="pager">
      <a class="btn btn--outline btn--sm" href={`${ADMIN_BASE}${nextHref}`}>
        次のページ
      </a>
    </p>
  ) : (
    <></>
  );

export const Badge: FC<{ kind: string; children?: Child }> = ({ kind, children }) => <span class={`badge badge--${kind}`}>{children}</span>;

/** フォームの 1 行（WordPress の form-table 相当: 左に項目名、右に入力欄） */
export const Row: FC<{ label: string; hint?: string; required?: boolean; children?: Child }> = ({ label, hint, required, children }) => (
  <div class="form-row">
    <div class="form-row__label">
      {label}
      {required && <span class="required">必須</span>}
    </div>
    <div class="form-row__body">
      {children}
      {hint && <p class="hint">{hint}</p>}
    </div>
  </div>
);

export const Csrf: FC<{ token: string }> = ({ token }) => <input type="hidden" name="_csrf" value={token} />;

/** 確認つきの POST ボタン（data-confirm は admin.js が処理する。JS 無効でも送信はできる） */
export const PostButton: FC<{ action: string; csrf: string; label: string; confirm?: string; kind?: string; fields?: Record<string, string> }> = ({ action, csrf, label, confirm, kind = 'link', fields }) => (
  <form method="post" action={`${ADMIN_BASE}${action}`} class="inline-form" data-confirm={confirm}>
    <Csrf token={csrf} />
    {Object.entries(fields || {}).map(([k, v]) => (
      <input type="hidden" name={k} value={v} />
    ))}
    <button type="submit" class={`btn btn--${kind} btn--sm`}>
      {label}
    </button>
  </form>
);

export const Thumb: FC<{ src: string | null }> = ({ src }) => (src ? <img class="thumb" src={src} alt="" loading="lazy" width={48} height={48} /> : <span class="thumb thumb--empty" />);

export const dateJst = (iso: string | null | undefined): string => {
  if (!iso) return '—';
  const d = new Date(new Date(iso).getTime() + 9 * 60 * 60 * 1000);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getUTCFullYear()}/${p(d.getUTCMonth() + 1)}/${p(d.getUTCDate())} ${p(d.getUTCHours())}:${p(d.getUTCMinutes())}`;
};

/** メッセージのやり取り（古い順）。names = 送信者の種類ごとの表示名 */
export const MessageLog: FC<{ msgs: { id: number; sender: string; body: string; created_at: string; admin_name?: string | null }[]; names: Record<string, string> }> = ({ msgs, names }) =>
  msgs.length ? (
    <ol class="msg-log">
      {msgs.map((m) => (
        <li class={`msg-log__item msg-log__item--${m.sender}`}>
          <p class="msg-log__meta">
            <strong>{names[m.sender] || m.sender}</strong>
            {m.admin_name && <span class="msg-log__by">（入力: {m.admin_name}）</span>}
            <time>{dateJst(m.created_at)}</time>
          </p>
          <p class="msg-log__body">{m.body}</p>
        </li>
      ))}
    </ol>
  ) : (
    <p class="empty">まだメッセージはありません。</p>
  );
