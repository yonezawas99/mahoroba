// トップページ（docs/サイト構成.md 4.1 の 10 セクション）
import type { FC } from 'hono/jsx';
import type { Cfg } from '../../env';
import type { TopData } from '../../lib/market';
import { CategoryCard, Icon, Logo, ProductCard, SearchBar, SectionHeading, SellerCard, SiteLayout, WishCategoryCard } from './parts';

const SAFETY = [
  { icon: 'shield', title: '出品の確認', text: '運営が出品内容を確認し、ルールに反するものは公開を停止します。効果の保証や不安をあおる表現は掲載できません。', href: '/safety' },
  { icon: 'document', title: 'ガイドライン', text: '出品と取引のルールを定め、安心して利用できる場を保ちます。', href: '/guidelines' },
  { icon: 'headset', title: 'お問い合わせ・通報', text: '気になる出品や困りごとは、通報とお問い合わせからお知らせください。', href: '/contact' },
];

/** トップの構造化データ（サイト名・サイト内検索・運営会社） */
const topJsonLd = (conf: Cfg): unknown[] => [
  {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: conf.siteName,
    alternateName: 'mahoroba',
    url: conf.siteUrl + '/',
    description: '占い・祈祷・ヒーリング・天然石・お守りなど、スピリチュアル分野に特化したマーケットプレイス。',
    inLanguage: 'ja',
    publisher: { '@type': 'Organization', name: '株式会社MELD', url: 'https://meld.co.jp/' },
    potentialAction: { '@type': 'SearchAction', target: { '@type': 'EntryPoint', urlTemplate: `${conf.siteUrl}/explore?q={search_term_string}` }, 'query-input': 'required name=search_term_string' },
  },
];

export const TopPage: FC<{ conf: Cfg; data: TopData }> = ({ conf, data }) => (
  <SiteLayout conf={conf} path="/" jsonLd={topJsonLd(conf)}>
    <section class="hero" aria-labelledby="hero-title">
      <picture class="hero__bg">
        <source media="(max-width: 640px)" srcset="/assets/img/hero-sp.webp" />
        <img src="/assets/img/hero.webp" alt="" width={1536} height={1024} fetchpriority="high" />
      </picture>
      <div class="hero__inner container">
        <div class="hero__logo">
          <Logo sub="mahoroba.page" />
        </div>
        <h1 class="hero__title" id="hero-title">
          あなたの願いが、<br />
          見つかる場所。
        </h1>
        <p class="hero__lead">
          占い・祈祷・天然石・お守りなど
          <br />
          心に寄り添うスピリチュアルのマーケットプレイス。
        </p>
        <SearchBar class="hero__search" placeholder="気になるサービス・商品（占い、祈祷、天然石、お守り など）" />
        <div class="hero__cta">
          <a class="btn btn--primary btn--lg" href="#wishes">
            <Icon name="lotus" />
            願いから探す
            <Icon name="chevron-right" />
          </a>
          <a class="btn btn--ghost btn--lg" href="#categories">
            <Icon name="grid" />
            カテゴリーから探す
            <Icon name="chevron-right" />
          </a>
        </div>
      </div>
    </section>

    <section class="section section--wishes" aria-labelledby="wishes">
      <div class="container">
        <SectionHeading id="wishes" title="願いから探す" lead="今、あなたが叶えたい願いはどれですか？" />
        <div class="wish-grid">
          {data.wishes.map((w) => (
            <WishCategoryCard conf={conf} wish={w} />
          ))}
        </div>
      </div>
    </section>

    <section class="section section--categories" aria-labelledby="categories">
      <div class="container">
        <SectionHeading id="categories" title="カテゴリーから探す" lead="サービスも、アイテムも。あなたの願いに寄り添うものが見つかります。" />
        <div class="category-grid">
          {data.categories.map((c) => (
            <CategoryCard conf={conf} category={c} />
          ))}
        </div>
      </div>
    </section>

    {data.featured.length > 0 && (
      <section class="section section--featured" aria-labelledby="featured">
        <div class="container">
          <SectionHeading id="featured" variant="row" title="おすすめの商品・サービス" lead="運営がおすすめする商品・サービスをご紹介します。" moreHref="/explore" />
          <div class="product-grid">
            {data.featured.map((i) => (
              <ProductCard conf={conf} item={i} />
            ))}
          </div>
        </div>
      </section>
    )}

    {data.latest.length > 0 && (
      <section class="section section--latest" aria-labelledby="latest">
        <div class="container">
          <SectionHeading id="latest" variant="row" title="新着" lead="新しく出品された商品・サービス" moreHref="/explore?sort=new" />
          <div class="product-grid product-grid--compact">
            {data.latest.map((i) => (
              <ProductCard conf={conf} item={i} compact />
            ))}
          </div>
        </div>
      </section>
    )}

    {data.sellers.length > 0 && (
      <section class="section section--sellers" aria-labelledby="sellers">
        <div class="container">
          <SectionHeading id="sellers" variant="row" title="注目の出品者" lead="まほろばで出品している方をご紹介します。" />
          <div class="seller-grid">
            {data.sellers.map((s) => (
              <SellerCard conf={conf} seller={s} />
            ))}
          </div>
        </div>
      </section>
    )}

    <section class="recruit" aria-labelledby="recruit-title">
      <img class="recruit__bg" src="/assets/img/recruit.webp" alt="" loading="lazy" width={1536} height={512} />
      <div class="recruit__inner container">
        <p class="recruit__eyebrow">占い・祈祷・天然石・お守り・ヒーリング など</p>
        <h2 class="recruit__title" id="recruit-title">出品者募集</h2>
        <p class="recruit__lead">
          あなたの特別な力や作品を、
          <br class="sp-only" />
          必要としている誰かへ。
          <br />
          鑑定・祈祷は、海外からの購入希望も受け取れます。
        </p>
        <a class="btn btn--gold btn--lg" href="/seller/start">
          無料で出品する
          <Icon name="chevron-right" />
        </a>
      </div>
    </section>

    <section class="section section--safety" aria-labelledby="safety">
      <div class="container">
        <SectionHeading id="safety" title="安心して利用するために" lead="まほろばは、すべての方が安心して利用できるマーケットプレイスを目指しています。" />
        <div class="safety-grid">
          {SAFETY.map((s) => (
            <a class="safety-card" href={s.href}>
              <Icon name={s.icon} class="safety-card__icon" />
              <div>
                <h3 class="safety-card__title">{s.title}</h3>
                <p class="safety-card__text">{s.text}</p>
              </div>
            </a>
          ))}
        </div>
        <p class="prelaunch-note">現在は先行公開中のため、お支払いは発生しません。掲載中の商品・サービスにはサンプルを含みます。</p>
      </div>
    </section>
  </SiteLayout>
);

/** 未実装のページ・存在しないページ */
/** 物販だけのページを日本語以外で開いたときの案内 */
export const JapanOnlyPage: FC<{ conf: Cfg; path: string }> = ({ conf, path }) => (
  <SiteLayout conf={conf} title="日本国内だけで販売している商品です" path={path} noindex>
    <section class="section empty-state">
      <div class="container">
        <Icon name="logo-moon" class="empty-state__icon" />
        <h1 class="empty-state__title">日本国内だけで販売している商品です</h1>
        <p class="empty-state__text">天然石やお守りなどの商品は、海外への発送を行っていません。鑑定・祈祷・ヒーリングなどのサービスは、海外からもお申し込みいただけます。</p>
        <a class="btn btn--primary" href="/explore">
          サービスを探す
        </a>
      </div>
    </section>
  </SiteLayout>
);

export const NotFoundPage: FC<{ conf: Cfg; path: string }> = ({ conf, path }) => (
  <SiteLayout conf={conf} title="ページが見つかりません" path={path} md={false} intl={false}>
    <section class="section empty-state">
      <div class="container">
        <Icon name="logo-moon" class="empty-state__icon" />
        <h1 class="empty-state__title">ページが見つかりません</h1>
        <p class="empty-state__text">お探しのページは準備中か、移動した可能性があります。</p>
        <a class="btn btn--primary" href="/">
          トップページへ戻る
        </a>
      </div>
    </section>
  </SiteLayout>
);
