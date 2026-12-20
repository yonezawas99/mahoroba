// 探す系のページ: 一覧（/explore・カテゴリー別・願い別）/ カテゴリー一覧 / 願い一覧 / 商品・サービス詳細 / 出品者
import type { FC } from 'hono/jsx';
import type { Cfg } from '../../env';
import type { CardListing, Category, ListingData, ListingType, SellerProfile, Sort, Wish } from '../../lib/market';
import { DETAIL_FIELDS, GOODS_CATEGORIES, imageUrl, LISTING_TYPES, SORTS, themeOf, TYPE_LABEL, TYPE_LONG_LABEL, yen } from '../../lib/market';
import { Breadcrumbs, CategoryCard, FavoriteButton, Icon, NoPaymentNote, PageHead, ProductCard, SearchBar, SellerCard, SiteLayout, WishCategoryCard } from './parts';

export type ListView = {
  path: string; // このページのパス（/explore・/categories/tarot など）
  title: string;
  lead?: string;
  crumbs: { href?: string; label: string }[];
  q: string;
  type: ListingType | '';
  sort: Sort;
  /** 絞り込みのチップ（大カテゴリーなら小カテゴリー、/explore なら大カテゴリー） */
  chips: { href: string; label: string; current: boolean }[];
  items: CardListing[];
  next: string | null;
  /** 大カテゴリーの slug（物販だけのカテゴリーかを見る） */
  goodsRoot?: string;
};

const qs = (p: Record<string, string>) => {
  const s = Object.entries(p)
    .filter(([, v]) => v)
    .map(([k, v]) => `${k}=${encodeURIComponent(v)}`)
    .join('&');
  return s ? `?${s}` : '';
};

export const ListPage: FC<{ conf: Cfg; v: ListView }> = ({ conf, v }) => {
  const base = { q: v.q, type: v.type, sort: v.sort === 'new' ? '' : v.sort };
  return (
    <SiteLayout conf={conf} title={v.q ? `「${v.q}」の検索結果` : v.title} path={v.path} noindex={!!v.q} intl={!GOODS_CATEGORIES.includes(v.goodsRoot || '')}>
      <Breadcrumbs items={v.crumbs} />
      <PageHead title={v.q ? `「${v.q}」の検索結果` : v.title} lead={v.lead} />
      <div class="container list-page">
        <SearchBar class="list-page__search" placeholder="キーワードで探す" q={v.q} />
        {v.chips.length > 0 && (
          <nav class="chips" aria-label="絞り込み">
            {v.chips.map((ch) => (
              <a class={`chip${ch.current ? ' is-current' : ''}`} href={ch.href}>
                {ch.label}
              </a>
            ))}
          </nav>
        )}
        <div class="list-tools">
          <nav class="seg" aria-label="出品形式">
            <a class={`seg__item${v.type === '' ? ' is-current' : ''}`} href={v.path + qs({ ...base, type: '' })}>
              すべて
            </a>
            {LISTING_TYPES.filter((t) => !conf.lang || t !== 'goods').map((t) => (
              <a class={`seg__item${v.type === t ? ' is-current' : ''}`} href={v.path + qs({ ...base, type: t })}>
                {TYPE_LABEL[t]}
              </a>
            ))}
          </nav>
          <nav class="sort" aria-label="並び順">
            {(Object.keys(SORTS) as Sort[]).map((s) => (
              <a class={`sort__item${v.sort === s ? ' is-current' : ''}`} href={v.path + qs({ ...base, sort: s === 'new' ? '' : s })}>
                {SORTS[s]}
              </a>
            ))}
          </nav>
        </div>
        {v.items.length > 0 ? (
          <div class="product-grid product-grid--list">
            {v.items.map((item) => (
              <ProductCard conf={conf} item={item} />
            ))}
          </div>
        ) : (
          <div class="empty">
            <p>条件に合う商品・サービスは見つかりませんでした。</p>
            <a class="btn btn--ghost" href="/explore">
              すべての商品・サービスを見る
            </a>
          </div>
        )}
        {v.next && (
          <p class="more">
            <a class="btn btn--ghost btn--lg" href={v.path + qs({ ...base, after: v.next })}>
              次の {24} 件を見る
            </a>
          </p>
        )}
      </div>
    </SiteLayout>
  );
};

export const CategoriesPage: FC<{ conf: Cfg; categories: Category[] }> = ({ conf, categories }) => (
  <SiteLayout conf={conf} title="カテゴリーから探す" path="/categories">
    <Breadcrumbs items={[{ label: 'カテゴリー' }]} />
    <PageHead title="カテゴリーから探す" lead="サービスも、アイテムも。気になるカテゴリーからどうぞ。" />
    <div class="container">
      <div class="category-grid">
        {categories
          .filter((c) => c.parent_id === null)
          .map((c) => (
            <CategoryCard conf={conf} category={c} />
          ))}
      </div>
      {categories
        .filter((c) => c.parent_id === null)
        .map((p) => (
          <section class="cat-block">
            <h2 class="cat-block__title">
              <a href={`/categories/${p.slug}`}>{p.name}</a>
            </h2>
            <div class="chips">
              {categories
                .filter((c) => c.parent_id === p.id)
                .map((c) => (
                  <a class="chip" href={`/categories/${c.slug}`}>
                    {c.name}
                  </a>
                ))}
            </div>
          </section>
        ))}
    </div>
  </SiteLayout>
);

export const WishesPage: FC<{ conf: Cfg; wishes: Wish[] }> = ({ conf, wishes }) => (
  <SiteLayout conf={conf} title="願いから探す" path="/wishes">
    <Breadcrumbs items={[{ label: '願いから探す' }]} />
    <PageHead title="願いから探す" lead="今、あなたが叶えたい願いはどれですか？" />
    <div class="container">
      <div class="wish-grid wish-grid--page">
        {wishes.map((w) => (
          <WishCategoryCard conf={conf} wish={w} />
        ))}
      </div>
    </div>
  </SiteLayout>
);

const SellerBox: FC<{ conf: Cfg; seller: SellerProfile }> = ({ conf, seller }) => {
  const avatar = imageUrl(conf, seller.avatar_key);
  return (
    <a class={`seller-box theme-${themeOf(seller.theme)}`} href={`/sellers/${seller.id}`}>
      {avatar ? <img class="seller-box__avatar" src={avatar} alt="" width={160} height={160} loading="lazy" /> : <span class="seller-box__avatar" />}
      <span class="seller-box__body">
        <span class="seller-box__label">出品者</span>
        <span class="seller-box__name">{seller.name}</span>
        {seller.specialty && <span class="seller-box__sub">{seller.specialty}</span>}
      </span>
      <Icon name="chevron-right" />
    </a>
  );
};

export const ItemPage: FC<{ conf: Cfg; d: ListingData }> = ({ conf, d }) => {
  const { listing: l, seller } = d;
  const keys = d.images.length ? d.images : l.image_key ? [l.image_key] : [];
  let details: Record<string, string> = {};
  try {
    details = JSON.parse(l.details || '{}');
  } catch {
    details = {};
  }
  const rows = DETAIL_FIELDS[l.type].filter((f) => details[f.key]);
  return (
    <SiteLayout conf={conf} title={l.title} description={conf.lang ? l.description : l.description.slice(0, 110)} path={`/items/${l.id}`} intl={l.type !== 'goods'}>
      <Breadcrumbs items={[...(l.parent_slug ? [{ href: `/categories/${l.parent_slug}`, label: l.parent_name || '' }] : []), { href: `/categories/${l.category_slug}`, label: l.category_name }, { label: l.title }]} />
      <article class={`item container theme-${themeOf(seller.theme)}`}>
        <div class="item__gallery">
          {keys.length > 0 ? keys.map((k, i) => <img class={i === 0 ? 'item__image item__image--main' : 'item__image'} src={imageUrl(conf, k)!} alt={i === 0 ? l.title : ''} width={900} height={900} loading={i === 0 ? 'eager' : 'lazy'} />) : <span class="item__noimage" />}
        </div>
        <div class="item__main">
          <p class="item__badges">
            <span class={`badge badge--type badge--${l.type}`}>{TYPE_LABEL[l.type]}</span>
            <a class="badge badge--outline" href={`/categories/${l.category_slug}`}>
              {l.category_name}
            </a>
          </p>
          <h1 class="item__title">{l.title}</h1>
          <p class="item__price">
            {yen(l.price)}
            <small>（税込）</small>
          </p>
          <div class="item__cta">
            <a class="btn btn--primary btn--lg btn--block" href={`/requests/new?item=${l.id}`}>
              購入希望を送る
            </a>
            <FavoriteButton listingId={l.id} label />
          </div>
          <NoPaymentNote />
          {conf.lang && <p class="note">このページは翻訳です。出品者とのやり取りや鑑定結果の文章は、日本語になる場合があります。対応できる言語は、お申し込みのときにメッセージでご確認ください。</p>}
          <SellerBox conf={conf} seller={seller} />
        </div>
        <div class="item__detail">
          <section class="item__section">
            <h2>内容</h2>
            <p class="prose">{l.description}</p>
          </section>
          <section class="item__section">
            <h2>{TYPE_LONG_LABEL[l.type]}</h2>
            {rows.length > 0 && (
              <dl class="spec">
                {rows.map((f) => (
                  <>
                    <dt>{f.label}</dt>
                    <dd>{details[f.key]}</dd>
                  </>
                ))}
              </dl>
            )}
          </section>
          {l.notes && (
            <section class="item__section">
              <h2>注意事項</h2>
              <p class="prose">{l.notes}</p>
            </section>
          )}
          {d.wishes.length > 0 && (
            <section class="item__section">
              <h2>願い・目的</h2>
              <div class="chips">
                {d.wishes.map((w) => (
                  <a class="chip" href={`/wishes/${w.slug}`}>
                    {w.name}
                  </a>
                ))}
              </div>
            </section>
          )}
          <p class="item__caution">
            占い・祈祷・ヒーリングなどは、結果や効果を保証するものではありません。医療・法律・投資などの判断は専門家にご相談ください。
            <a href={`/report?item=${l.id}`}>この出品を通報する</a>
          </p>
        </div>
      </article>
      {d.others.length > 0 && (
        <section class="section container">
          <h2 class="sub-heading">{seller.name} のほかの出品</h2>
          <div class="product-grid">
            {d.others.map((item) => (
              <ProductCard conf={conf} item={item} />
            ))}
          </div>
        </section>
      )}
      <div class="buybar">
        <span class="buybar__price">{yen(l.price)}</span>
        <a class="btn btn--primary" href={`/requests/new?item=${l.id}`}>
          購入希望を送る
        </a>
      </div>
    </SiteLayout>
  );
};

export const SellerPage: FC<{ conf: Cfg; seller: SellerProfile; items: CardListing[]; next: string | null }> = ({ conf, seller, items, next }) => {
  const avatar = imageUrl(conf, seller.avatar_key);
  return (
    <SiteLayout conf={conf} title={`${seller.name}${seller.specialty ? `（${seller.specialty}）` : ''}`} description={conf.lang ? seller.bio : seller.bio.slice(0, 110)} path={`/sellers/${seller.id}`} intl={!!seller.has_service}>
      <Breadcrumbs items={[{ href: '/sellers', label: '出品者' }, { label: seller.name }]} />
      <div class={`seller-page theme-${themeOf(seller.theme)}`}>
        <header class="seller-hero">
          <div class="seller-hero__inner container">
            {avatar ? <img class="seller-hero__avatar" src={avatar} alt="" width={240} height={240} /> : <span class="seller-hero__avatar" />}
            <div class="seller-hero__body">
              <h1 class="seller-hero__name">
                {seller.name}
                {seller.reading && <small>（{seller.reading}）</small>}
              </h1>
              {seller.specialty && <p class="seller-hero__specialty">{seller.specialty}</p>}
              <p class="seller-hero__bio">{seller.bio}</p>
            </div>
          </div>
        </header>
        <section class="section container">
          <h2 class="sub-heading">出品中の商品・サービス</h2>
          {items.length > 0 ? (
            <div class="product-grid product-grid--list">
              {items.map((item) => (
                <ProductCard conf={conf} item={item} />
              ))}
            </div>
          ) : (
            <p class="empty">現在、出品中のものはありません。</p>
          )}
          {next && (
            <p class="more">
              <a class="btn btn--ghost btn--lg" href={`/sellers/${seller.id}?after=${encodeURIComponent(next)}`}>
                次を見る
              </a>
            </p>
          )}
        </section>
      </div>
    </SiteLayout>
  );
};

export const SellersPage: FC<{ conf: Cfg; sellers: (SellerProfile & { listing_count: number })[] }> = ({ conf, sellers }) => (
  <SiteLayout conf={conf} title="出品者一覧" path="/sellers">
    <Breadcrumbs items={[{ label: '出品者' }]} />
    <PageHead title="出品者一覧" lead="まほろばで出品している方をご紹介します。" />
    <div class="container">
      <div class="seller-grid seller-grid--page">
        {sellers.map((s) => (
          <SellerCard conf={conf} seller={s} />
        ))}
      </div>
    </div>
  </SiteLayout>
);
