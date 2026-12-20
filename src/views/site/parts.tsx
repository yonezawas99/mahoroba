// 公開サイトの共通コンポーネント（docs/デザインガイドライン.md 7 章の名前に合わせる）
// 見た目は public/assets/site.css が担当する。ここは構造とクラス名だけを決める
import type { Child, FC } from 'hono/jsx';
import type { Cfg } from '../../env';
import type { CardListing, TopCategory, TopSeller, TopWish } from '../../lib/market';
import { GOODS_CATEGORIES, imageUrl, themeOf, TYPE_LABEL, yen } from '../../lib/market';
import { MD_PATTERNS, mdUrl } from '../../lib/agent-paths';
import { HREFLANG, LANGS, LANG_LIST } from '../../lib/i18n';

/** アイコン。public/assets/img/icons.svg の symbol を参照する */
export const Icon: FC<{ name: string; class?: string }> = ({ name, class: cls }) => (
  <svg class={`icon ${cls || ''}`} aria-hidden="true" focusable="false">
    <use href={`/assets/img/icons.svg#${name}`} />
  </svg>
);

export const Logo: FC<{ sub?: string }> = ({ sub }) => (
  <a class="logo" href="/" aria-label="まほろば トップへ">
    <Icon name="logo-moon" class="logo__mark" />
    <span class="logo__text">
      <span class="logo__name">まほろば</span>
      {sub && <span class="logo__sub">{sub}</span>}
    </span>
  </a>
);

export const SearchBar: FC<{ placeholder: string; class?: string; q?: string }> = ({ placeholder, class: cls, q }) => (
  <form class={`search ${cls || ''}`} action="/explore" method="get" role="search">
    <Icon name="search" class="search__icon" />
    <input class="search__input" type="search" name="q" value={q || ''} placeholder={placeholder} aria-label="商品・サービスを検索" maxlength={80} />
    <button class="search__submit" type="submit">検索</button>
  </form>
);

export const NAV_CATEGORIES = [
  { href: '/explore', label: 'すべて' },
  { href: '/categories/fortune', label: '占い・鑑定' },
  { href: '/categories/prayer', label: '祈祷・ヒーリング' },
  { href: '/categories/stone', label: '天然石・パワーストーン' },
  { href: '/categories/charm', label: 'お守り・開運グッズ' },
  { href: '/wishes', label: '願いから探す' },
  { href: '/column', label: 'コラム' },
];

/** 物販は海外へ配送しないため、日本語以外ではリンクを出さない */
const isGoodsLink = (href: string) => GOODS_CATEGORIES.some((x) => href === `/categories/${x}`);
const linksFor = <T extends { href: string }>(conf: Cfg, links: T[]): T[] => (conf.lang ? links.filter((l) => !isGoodsLink(l.href)) : links);

/** 言語の切り替え。/lang が選んだ言語を覚えて、見ていたページの同じ言語版へ戻す（JavaScript なしで動く） */
export const LanguageMenu: FC<{ conf: Cfg }> = ({ conf }) => (
  <details class="lang-menu">
    <summary class="lang-menu__button" aria-label="言語を選ぶ">
      <Icon name="globe" />
      <span class="lang-menu__current">{conf.lang ? LANGS[conf.lang] : '日本語'}</span>
    </summary>
    <ul class="lang-menu__list">
      {[{ id: 'ja', label: '日本語', tag: 'ja' }, ...LANG_LIST.map((l) => ({ id: l as string, label: LANGS[l] as string, tag: HREFLANG[l] }))].map((l) => (
        <li>
          <a href={`/lang?set=${l.id}`} lang={l.tag} rel="nofollow" aria-current={(conf.lang || 'ja') === l.id ? 'true' : undefined}>
            {l.label}
          </a>
        </li>
      ))}
    </ul>
  </details>
);

export const Header: FC<{ conf: Cfg }> = ({ conf }) => (
  <header class="header">
    <div class="header__main container">
      <Logo sub="スピリチュアルマーケットプレイス" />
      <SearchBar class="header__search" placeholder="占い・祈祷・天然石などを検索" />
      <nav class="header__actions" aria-label="会員メニュー">
        <LanguageMenu conf={conf} />
        <a class="header__action" href="/favorites">
          <Icon name="heart" />
          <span>お気に入り</span>
        </a>
        <a class="header__action header__action--pc" href="/messages">
          <Icon name="message" />
          <span>メッセージ</span>
        </a>
        <a class="header__action header__action--sp" href="/notifications">
          <Icon name="bell" />
          <span>通知</span>
        </a>
        <a class="header__action header__action--pc" href="/account">
          <Icon name="user" />
          <span>マイページ</span>
        </a>
        <a class="btn btn--primary header__sell" href="/seller/start">
          <Icon name="plus" />
          出品する
        </a>
      </nav>
    </div>
    <nav class="header__nav" aria-label="カテゴリー">
      <ul class="container">
        {linksFor(conf, NAV_CATEGORIES).map((n) => (
          <li>
            <a href={n.href}>{n.label}</a>
          </li>
        ))}
      </ul>
    </nav>
  </header>
);

export const MobileBottomNavigation: FC<{ current?: string }> = ({ current }) => {
  const items = [
    { href: '/', icon: 'home', label: 'ホーム' },
    { href: '/explore', icon: 'search', label: '探す' },
    { href: '/favorites', icon: 'heart', label: 'お気に入り' },
    { href: '/messages', icon: 'message', label: 'メッセージ' },
    { href: '/account', icon: 'user', label: 'マイページ' },
  ];
  return (
    <nav class="bottom-nav" aria-label="メインメニュー">
      {items.map((i) => (
        <a class={`bottom-nav__item${current === i.href ? ' is-current' : ''}`} href={i.href} aria-current={current === i.href ? 'page' : undefined}>
          <Icon name={i.icon} />
          <span>{i.label}</span>
        </a>
      ))}
    </nav>
  );
};

const FOOTER_COLUMNS = [
  {
    title: '商品を探す',
    links: [
      { href: '/categories/fortune', label: '占い・鑑定' },
      { href: '/categories/prayer', label: '祈祷・ヒーリング' },
      { href: '/categories/stone', label: '天然石・パワーストーン' },
      { href: '/categories/charm', label: 'お守り・開運グッズ' },
      { href: '/wishes', label: '願いから探す' },
      { href: '/sellers', label: '出品者一覧' },
    ],
  },
  {
    title: 'ご利用ガイド',
    links: [
      { href: '/guide/buy', label: '購入者ガイド' },
      { href: '/guide/sell', label: '出品者ガイド' },
      { href: '/column', label: 'コラム' },
      { href: '/faq', label: 'よくある質問' },
      { href: '/safety', label: '安全・安心への取り組み' },
      { href: '/contact', label: 'お問い合わせ' },
    ],
  },
  {
    title: '運営情報',
    links: [
      { href: '/about', label: 'サービスについて' },
      { href: '/company', label: '運営会社' },
      { href: '/terms', label: '利用規約' },
      { href: '/privacy', label: 'プライバシーポリシー' },
      { href: '/commercial', label: '特定商取引法に関する表示' },
      { href: '/guidelines', label: '出品ガイドライン' },
    ],
  },
];

export const Footer: FC<{ conf: Cfg }> = ({ conf }) => (
  <footer class="footer">
    <div class="footer__inner container">
      <div class="footer__brand">
        <Logo sub="mahoroba.page" />
        <p class="footer__copy">あなたの願いが、見つかる場所。</p>
      </div>
      {FOOTER_COLUMNS.map((col) => (
        <nav class="footer__col" aria-label={col.title}>
          <h2 class="footer__title">{col.title}</h2>
          <ul>
            {linksFor(conf, col.links).map((l) => (
              <li>
                <a href={l.href}>{l.label}</a>
              </li>
            ))}
          </ul>
        </nav>
      ))}
    </div>
    {conf.lang && <p class="footer__note container">商品の発送は日本国内に限るため、日本語以外のページでは、鑑定・祈祷・ヒーリングなどのサービスだけを掲載しています。</p>}
    <p class="footer__legal container">© 株式会社MELD</p>
  </footer>
);

/** お気に入りボタン。ページをキャッシュできるよう状態は持たせず、押したときにサーバーで追加 / 解除する */
export const FavoriteButton: FC<{ listingId: number; active?: boolean; label?: boolean }> = ({ listingId, active, label }) => (
  <form class={`fav-form${label ? ' fav-form--label' : ''}`} method="post" action="/favorites/toggle">
    <input type="hidden" name="listing_id" value={listingId} />
    <button class={`fav${active ? ' is-active' : ''}`} type="submit" aria-label={active ? 'お気に入りから外す' : 'お気に入りに追加'}>
      <Icon name="heart" />
      {label && <span>{active ? 'お気に入り済み' : 'お気に入りに追加'}</span>}
    </button>
  </form>
);

export const ProductCard: FC<{ conf: Cfg; item: CardListing; compact?: boolean; favorite?: boolean }> = ({ conf, item, compact, favorite }) => {
  const img = imageUrl(conf, item.image_key);
  const avatar = imageUrl(conf, item.seller_avatar_key);
  return (
    <article class={`product-card theme-${themeOf(item.seller_theme)}${compact ? ' product-card--compact' : ''}`}>
      <a class="product-card__link" href={`/items/${item.id}`}>
        <div class="product-card__media">
          {img ? <img src={img} alt="" loading="lazy" width={600} height={600} /> : <span class="product-card__noimage" />}
          <span class="badge badge--category">{item.category_name}</span>
        </div>
        <div class="product-card__body">
          <span class={`badge badge--type badge--${item.type}`}>{TYPE_LABEL[item.type]}</span>
          <h3 class="product-card__title">{item.title}</h3>
          <p class="product-card__price">{yen(item.price)}</p>
          <p class="product-card__seller">
            {avatar ? <img src={avatar} alt="" loading="lazy" width={64} height={64} /> : <span class="product-card__avatar" />}
            <span class="product-card__seller-name">{item.seller_name}</span>
            {!compact && item.seller_specialty && <span class="product-card__seller-sub">{item.seller_specialty}</span>}
          </p>
        </div>
      </a>
      <FavoriteButton listingId={item.id} active={favorite} />
    </article>
  );
};

export const SellerCard: FC<{ conf: Cfg; seller: TopSeller & { listing_count?: number } }> = ({ conf, seller }) => {
  const avatar = imageUrl(conf, seller.avatar_key);
  return (
    <a class={`seller-card theme-${themeOf(seller.theme)}`} href={`/sellers/${seller.id}`}>
      {avatar ? <img class="seller-card__avatar" src={avatar} alt="" loading="lazy" width={160} height={160} /> : <span class="seller-card__avatar" />}
      <div class="seller-card__head">
        <h3 class="seller-card__name">
          {seller.name}
          {seller.reading && <small>（{seller.reading}）</small>}
        </h3>
        {seller.specialty && <span class="badge badge--specialty">{seller.specialty}</span>}
      </div>
      <p class="seller-card__bio">{seller.bio}</p>
      {seller.listing_count !== undefined && <p class="seller-card__count">出品 {seller.listing_count} 件</p>}
    </a>
  );
};

export const CategoryCard: FC<{ conf: Cfg; category: TopCategory }> = ({ conf, category }) => {
  const img = imageUrl(conf, category.image_key);
  return (
    <a class="category-card" href={`/categories/${category.slug}`}>
      <div class="category-card__media">{img && <img src={img} alt="" loading="lazy" width={900} height={600} />}</div>
      <div class="category-card__body">
        <h3 class="category-card__name">{category.name}</h3>
        <p class="category-card__desc">{category.description}</p>
        <Icon name="chevron-right" class="category-card__arrow" />
      </div>
    </a>
  );
};

export const WishCategoryCard: FC<{ conf: Cfg; wish: TopWish }> = ({ conf, wish }) => {
  const img = imageUrl(conf, wish.image_key);
  return (
    <a class="wish-card" href={`/wishes/${wish.slug}`}>
      {img && <img class="wish-card__bg" src={img} alt="" loading="lazy" width={480} height={600} />}
      <span class="wish-card__label">
        <Icon name={`wish-${wish.icon}`} class="wish-card__icon" />
        <span class="wish-card__name">{wish.name}</span>
      </span>
    </a>
  );
};

/** セクション見出し。variant: center = 中央の飾り罫つき / row = 左寄せ + 「もっと見る」 */
export const SectionHeading: FC<{ title: string; lead?: string; variant?: 'center' | 'row'; moreHref?: string; id?: string }> = ({ title, lead, variant = 'center', moreHref, id }) => (
  <div class={`section-heading section-heading--${variant}`}>
    <h2 class="section-heading__title" id={id}>
      {variant === 'row' && <Icon name="sparkle" class="section-heading__mark" />}
      {title}
    </h2>
    {lead && <p class="section-heading__lead">{lead}</p>}
    {moreHref && (
      <a class="section-heading__more" href={moreHref}>
        もっと見る
        <Icon name="chevron-right" />
      </a>
    )}
  </div>
);

/**
 * Google タグ マネージャー（GA）。公開側の画面だけに入れる（管理画面には入れない）
 * メール確認・パスワード再設定の URL の token は、計測に送らないよう先にアドレスバーから消す
 */
const Gtm: FC<{ id: string }> = ({ id }) => (
  <>
    <script
      dangerouslySetInnerHTML={{
        __html: `(function(){var u=new URL(location.href);if(u.searchParams.has('token')){u.searchParams.delete('token');history.replaceState(null,'',u.pathname+u.search+u.hash)}})();
window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());`,
      }}
    />
    <script async src={`https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(id)}`}></script>
  </>
);

/** intl = 日本語以外の版もあるか（物販だけのページは false）。ogImage = 共有画像の URL（絶対 URL）。jsonLd = 構造化データ（記事ページなど） */
export const SiteLayout: FC<{ conf: Cfg; title?: string; description?: string; path: string; noindex?: boolean; turnstile?: boolean; ogImage?: string; ogType?: string; jsonLd?: unknown[]; md?: boolean; intl?: boolean; children?: Child }> = ({ conf, title, description, path, noindex, turnstile, ogImage, ogType, jsonLd, md, intl = true, children }) => {
  // AI エージェント向けの Markdown 版（md 未指定は URL で判定。false で出さない）
  const alt = !conf.lang && !noindex && (md ?? MD_PATTERNS.some((r) => r.test(path)));
  const fullTitle = title ? `${title} | ${conf.siteName}` : `${conf.siteName} | あなたの願いが、見つかる場所。`;
  const desc = description || '占い・鑑定、祈祷・ヒーリング、天然石・パワーストーン、お守り・開運グッズを、恋愛・金運・仕事などの願いから探せるスピリチュアル専門のマーケットプレイス「まほろば」。';
  return (
    <html lang="ja">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        {conf.gtmId && <Gtm id={conf.gtmId} />}
        <title>{fullTitle}</title>
        <meta name="description" content={desc} />
        {(!conf.indexable || noindex) && <meta name="robots" content="noindex, nofollow" />}
        <link rel="canonical" href={`${conf.siteUrl}${conf.prefix}${path}`} />
        {!noindex && intl && <link rel="alternate" hreflang="ja" href={`${conf.siteUrl}${path}`} />}
        {!noindex && intl && LANG_LIST.map((l) => <link rel="alternate" hreflang={HREFLANG[l]} href={`${conf.siteUrl}/${l}${path}`} />)}
        {!noindex && intl && <link rel="alternate" hreflang="x-default" href={`${conf.siteUrl}${path}`} />}
        {alt && <link rel="alternate" type="text/markdown" href={`${conf.siteUrl}${mdUrl(path)}`} />}
        <meta property="og:title" content={fullTitle} />
        <meta property="og:description" content={desc} />
        <meta property="og:type" content={ogType || 'website'} />
        {ogImage && <meta property="og:image" content={ogImage} />}
        {ogImage && <meta name="twitter:card" content="summary_large_image" />}
        <meta property="og:url" content={`${conf.siteUrl}${conf.prefix}${path}`} />
        <meta name="theme-color" content="#241B30" />
        <link rel="icon" href="/assets/img/favicon.svg" type="image/svg+xml" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400;500;700&family=Shippori+Mincho:wght@500;600;700&family=Zen+Maru+Gothic:wght@500;700&display=swap" />
        <link rel="stylesheet" href="/assets/site.css" />
        {(jsonLd || []).map((d) => (
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(d).replace(/</g, '\\u003c') }} />
        ))}
        {turnstile && <script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer></script>}
      </head>
      <body>
        <a class="skip-link" href="#main">本文へ移動</a>
        <Header conf={conf} />
        <main id="main">{children}</main>
        <Footer conf={conf} />
        <MobileBottomNavigation current={path} />
      </body>
    </html>
  );
};

export const Breadcrumbs: FC<{ items: { href?: string; label: string }[] }> = ({ items }) => (
  <nav class="breadcrumbs container" aria-label="パンくずリスト">
    <ol>
      <li>
        <a href="/">ホーム</a>
      </li>
      {items.map((i) => (
        <li>{i.href ? <a href={i.href}>{i.label}</a> : <span aria-current="page">{i.label}</span>}</li>
      ))}
    </ol>
  </nav>
);

/** 下層ページの見出し帯 */
export const PageHead: FC<{ title: string; lead?: string }> = ({ title, lead }) => (
  <header class="page-head container">
    <h1 class="page-head__title">{title}</h1>
    {lead && <p class="page-head__lead">{lead}</p>}
  </header>
);

/** 決済が無いことの注記（購入希望のボタン・フォームの近くに必ず置く） */
export const NoPaymentNote: FC = () => <p class="note note--payment">現在は先行公開中のため、購入希望は購入の意思を伝える仮のお申し込みです。お支払いは発生しません。</p>;
