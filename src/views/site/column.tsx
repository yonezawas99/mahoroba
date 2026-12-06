// コラム（読みもの）の公開ページ。docs/コラム設計.md 4 章の型に合わせる
// 見た目は public/assets/site.css が担当する。ここは構造とクラス名だけを決める
import type { FC } from 'hono/jsx';
import type { Cfg } from '../../env';
import type { Author, ColumnCard as Card, ColumnCategory, ColumnData } from '../../lib/column';
import { COLUMN_CATEGORIES, dateJa, parseFaq, renderMarkdown } from '../../lib/column';
import type { CardListing } from '../../lib/market';
import { imageUrl } from '../../lib/market';
import { Breadcrumbs, Icon, PageHead, ProductCard, SectionHeading, SiteLayout } from './parts';

const Html: FC<{ html: string; class?: string }> = ({ html, class: cls }) => <div class={cls} dangerouslySetInnerHTML={{ __html: html }} />;

/** 相対パスの画像を絶対 URL にする（共有画像・構造化データ用） */
const abs = (conf: Cfg, key: string | null): string | undefined => {
  const u = imageUrl(conf, key);
  return !u ? undefined : u.startsWith('/') ? conf.siteUrl + u : u;
};

export const ColumnCardView: FC<{ conf: Cfg; item: Card }> = ({ conf, item }) => {
  const img = imageUrl(conf, item.cover_key);
  return (
    <article class="column-card">
      <a class="column-card__link" href={`/column/${item.slug}`}>
        <div class="column-card__media">{img ? <img src={img} alt="" loading="lazy" width={1200} height={630} /> : <span class="column-card__noimage" />}</div>
        <div class="column-card__body">
          <span class="badge badge--column">{COLUMN_CATEGORIES[item.category]}</span>
          <h3 class="column-card__title">{item.title}</h3>
          <p class="column-card__desc">{item.description}</p>
          <p class="column-card__meta">
            <time datetime={item.published_at}>{dateJa(item.published_at)}</time>
            <span>{item.author_name}</span>
          </p>
        </div>
      </a>
    </article>
  );
};

const CategoryChips: FC<{ current?: ColumnCategory }> = ({ current }) => (
  <nav class="chips container column-chips" aria-label="コラムの分野">
    <a class={`chip${!current ? ' is-current' : ''}`} href="/column">
      すべて
    </a>
    {(Object.keys(COLUMN_CATEGORIES) as ColumnCategory[]).map((k) => (
      <a class={`chip${current === k ? ' is-current' : ''}`} href={`/column/category/${k}`}>
        {COLUMN_CATEGORIES[k]}
      </a>
    ))}
  </nav>
);

/** コラムのトップ・分野ごとの一覧 */
export const ColumnListPage: FC<{ conf: Cfg; items: Card[]; category?: ColumnCategory }> = ({ conf, items, category }) => {
  const title = category ? `${COLUMN_CATEGORIES[category]}のコラム` : 'コラム';
  return (
    <SiteLayout conf={conf} title={title} description="占い・天然石・ご祈祷・お守りの選び方や使い方を、歴史や文化もまじえて分かりやすく紹介する読みものです。" path={category ? `/column/category/${category}` : '/column'}>
      <Breadcrumbs items={category ? [{ href: '/column', label: 'コラム' }, { label: COLUMN_CATEGORIES[category] }] : [{ label: 'コラム' }]} />
      <PageHead title={title} lead="選び方や使い方を、歴史や文化もまじえて分かりやすく紹介します。" />
      <CategoryChips current={category} />
      <div class="container">
        {items.length ? (
          <div class="column-grid">
            {items.map((x) => (
              <ColumnCardView conf={conf} item={x} />
            ))}
          </div>
        ) : (
          <p class="empty">この分野の記事は準備中です。</p>
        )}
      </div>
    </SiteLayout>
  );
};

const AuthorBox: FC<{ conf: Cfg; author: Author; label: string }> = ({ conf, author, label }) => {
  const avatar = imageUrl(conf, author.avatar_key);
  return (
    <aside class="author-box">
      {avatar ? <img class="author-box__avatar" src={avatar} alt="" loading="lazy" width={160} height={160} /> : <span class="author-box__avatar" />}
      <div class="author-box__body">
        <p class="author-box__label">{label}</p>
        <p class="author-box__name">
          <a href={`/column/authors/${author.slug}`}>{author.name}</a>
          {author.reading && <small>（{author.reading}）</small>}
        </p>
        {author.title && <p class="author-box__title">{author.title}</p>}
        {author.bio.split(/\n{2,}/).map((p) => (
          <p class="author-box__bio">{p}</p>
        ))}
      </div>
    </aside>
  );
};

/** 記事ページ。preview = 管理画面からの確認用（検索エンジンに載せない） */
export const ColumnArticlePage: FC<{ conf: Cfg; d: ColumnData; listings: CardListing[]; related: Card[]; preview?: boolean }> = ({ conf, d, listings, related, preview }) => {
  const { col, author, reviewer } = d;
  const path = `/column/${col.slug}`;
  const body = renderMarkdown(col.body_md);
  const lead = col.lead ? renderMarkdown(col.lead).html : '';
  const faq = parseFaq(col.faq);
  const cover = imageUrl(conf, col.cover_key);
  const catName = COLUMN_CATEGORIES[col.category];
  const marketHref = col.category === 'guide' ? '/explore' : `/categories/${col.category}`;
  const jsonLd: unknown[] = [
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: col.title,
      description: col.description,
      image: abs(conf, col.cover_key),
      datePublished: col.published_at || undefined,
      dateModified: col.modified_at || col.published_at || undefined,
      mainEntityOfPage: conf.siteUrl + path,
      author: { '@type': 'Person', name: author.name, jobTitle: author.title || undefined, url: `${conf.siteUrl}/column/authors/${author.slug}` },
      publisher: { '@type': 'Organization', name: conf.siteName, url: conf.siteUrl },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { name: 'ホーム', item: conf.siteUrl + '/' },
        { name: 'コラム', item: conf.siteUrl + '/column' },
        { name: catName, item: `${conf.siteUrl}/column/category/${col.category}` },
        { name: col.title, item: conf.siteUrl + path },
      ].map((x, n) => ({ '@type': 'ListItem', position: n + 1, ...x })),
    },
  ];
  return (
    <SiteLayout conf={conf} title={col.title} description={col.description} path={path} noindex={preview} ogImage={abs(conf, col.cover_key)} ogType="article" jsonLd={preview ? undefined : jsonLd}>
      <Breadcrumbs items={[{ href: '/column', label: 'コラム' }, { href: `/column/category/${col.category}`, label: catName }, { label: col.title }]} />
      <article class="column container">
        {preview && <p class="alert alert--warn">プレビューです（状態: {col.status === 'published' ? '公開中' : col.status === 'draft' ? '下書き' : '非公開'}）。この画面は検索エンジンに載りません。</p>}
        <header class="column__head">
          <a class="badge badge--column" href={`/column/category/${col.category}`}>
            {catName}
          </a>
          <h1 class="column__title">{col.title}</h1>
          <div class="column__meta">
            <a class="column__byline" href={`/column/authors/${author.slug}`}>
              {imageUrl(conf, author.avatar_key) && <img src={imageUrl(conf, author.avatar_key)!} alt="" width={80} height={80} />}
              <span>
                <small>書いた人</small>
                {author.name}
              </span>
            </a>
            {reviewer && (
              <a class="column__byline" href={`/column/authors/${reviewer.slug}`}>
                {imageUrl(conf, reviewer.avatar_key) && <img src={imageUrl(conf, reviewer.avatar_key)!} alt="" width={80} height={80} />}
                <span>
                  <small>確認した人</small>
                  {reviewer.name}
                </span>
              </a>
            )}
            <p class="column__dates">
              {col.published_at && (
                <span>
                  公開 <time datetime={col.published_at}>{dateJa(col.published_at)}</time>
                </span>
              )}
              {col.modified_at && (
                <span>
                  更新 <time datetime={col.modified_at}>{dateJa(col.modified_at)}</time>
                </span>
              )}
            </p>
          </div>
        </header>
        {cover && (
          <figure class="column__cover">
            <img src={cover} alt={col.cover_alt} width={1200} height={630} fetchpriority="high" />
          </figure>
        )}
        {lead && (
          <section class="column-lead" aria-label="この記事の要点">
            <p class="column-lead__title">
              <Icon name="sparkle" />
              この記事の要点
            </p>
            <Html html={lead} class="column-lead__body" />
          </section>
        )}
        {body.toc.length > 1 && (
          <details class="column-toc" open>
            <summary>目次</summary>
            <ol>
              {body.toc.map((t) => (
                <li>
                  <a href={`#${t.id}`}>{t.text}</a>
                </li>
              ))}
              {faq.length > 0 && (
                <li>
                  <a href="#faq">よくある質問</a>
                </li>
              )}
            </ol>
          </details>
        )}
        <Html html={body.html} class="column-body" />
        {faq.length > 0 && (
          <section class="column-faq" aria-labelledby="faq">
            <h2 id="faq">よくある質問</h2>
            {faq.map((x) => (
              <details class="column-faq__item">
                <summary>{x.q}</summary>
                {x.a.split('\n').map((p) => (
                  <p>{p}</p>
                ))}
              </details>
            ))}
          </section>
        )}
        <AuthorBox conf={conf} author={author} label="この記事を書いた人" />
        {reviewer && <AuthorBox conf={conf} author={reviewer} label="内容を確認した人" />}
      </article>
      {listings.length > 0 && (
        <section class="section column-related" aria-labelledby="column-items">
          <div class="container">
            <SectionHeading id="column-items" title={col.category === 'guide' ? '新着の出品' : `${catName}の出品`} variant="row" moreHref={marketHref} />
            <div class="product-grid">
              {listings.map((x) => (
                <ProductCard conf={conf} item={x} />
              ))}
            </div>
          </div>
        </section>
      )}
      {related.length > 0 && (
        <section class="section column-related" aria-labelledby="column-more">
          <div class="container">
            <SectionHeading id="column-more" title="あわせて読みたい" variant="row" moreHref={`/column/category/${col.category}`} />
            <div class="column-grid">
              {related.map((x) => (
                <ColumnCardView conf={conf} item={x} />
              ))}
            </div>
          </div>
        </section>
      )}
    </SiteLayout>
  );
};

/** 書いた人のページ */
export const ColumnAuthorPage: FC<{ conf: Cfg; author: Author; items: Card[] }> = ({ conf, author, items }) => {
  const path = `/column/authors/${author.slug}`;
  const jsonLd = [{ '@context': 'https://schema.org', '@type': 'Person', name: author.name, jobTitle: author.title || undefined, description: author.bio.replace(/\s+/g, ' '), image: abs(conf, author.avatar_key), url: conf.siteUrl + path }];
  return (
    <SiteLayout conf={conf} title={`${author.name}のプロフィールと記事`} description={`${author.name}（${author.title}）のプロフィールと、まほろばのコラムで書いた記事の一覧です。`} path={path} jsonLd={jsonLd}>
      <Breadcrumbs items={[{ href: '/column', label: 'コラム' }, { label: author.name }]} />
      <PageHead title={author.name} lead={author.title} />
      <div class="container column-author">
        <AuthorBox conf={conf} author={author} label="コラムを書いている人" />
        <h2 class="sub-heading">書いた記事</h2>
        {items.length ? (
          <div class="column-grid">
            {items.map((x) => (
              <ColumnCardView conf={conf} item={x} />
            ))}
          </div>
        ) : (
          <p class="empty">記事は準備中です。</p>
        )}
      </div>
    </SiteLayout>
  );
};
