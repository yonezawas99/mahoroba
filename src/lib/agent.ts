// AI エージェント向けの Markdown（/llms.txt・/llms-full.txt・公開ページの .md 版）
// 公開ページと同じ公開中のデータだけを使う。HTML 版と同じく全員に同じ内容を返す（ログイン状態で変えない）
import type { Cfg } from '../env';
import type { CardListing, ListingType } from './market';
import { DETAIL_FIELDS, TYPE_LABEL, TYPE_LONG_LABEL, listCards, listSellers, loadListing, loadSeller, loadTaxonomy, yen } from './market';
import type { ColumnCategory } from './column';
import { COLUMN_CATEGORIES, dateJa, listColumns, loadAuthor, loadColumn, parseFaq } from './column';
import { PAGES } from '../views/site/pages';
import { MD_PATTERNS, mdUrl } from './agent-paths';
import { FAQ, faqMd } from './faq';

/** Markdown 版がある公開ページか */
export const hasMarkdown = (path: string): boolean => path in PAGES || MD_PATTERNS.some((r) => r.test(path));

// ------------------------------------------------------------
// 書き出しの小道具
// ------------------------------------------------------------
/** 1 行に収める（見出し・リンク文字用）。Markdown の記号で崩れないよう [] をエスケープする */
const one = (s: string | null | undefined): string => (s || '').replace(/\s+/g, ' ').trim().replace(/([[\]])/g, '\\$1');
/** 段落。前後の空白を落とし、空行の連続を 1 つにする */
const para = (s: string | null | undefined): string => (s || '').replace(/\r\n?/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
const link = (conf: Cfg, label: string, path: string): string => `[${one(label)}](${conf.siteUrl}${mdUrl(path)})`;

const NOTICE = [
  '- 現在は先行公開中で、決済機能はありません。「購入希望」は購入の意思を伝える仮のお申し込みで、お支払いは発生しません。',
  '- 占い・祈祷・ヒーリングなどは、結果や効果を保証するものではありません。医療・法律・投資などの判断は専門家にご相談ください。',
  '- 掲載中の商品・サービスには、運営が代行して出品しているものとサンプルを含みます。',
].join('\n');

const card = (conf: Cfg, x: CardListing): string => `- ${link(conf, x.title, `/items/${x.id}`)} — ${yen(x.price)}（税込）/ ${TYPE_LABEL[x.type as ListingType] ?? x.type} / ${one(x.category_name)} / 出品者: ${one(x.seller_name)}`;
const cards = (conf: Cfg, items: CardListing[]): string => (items.length ? items.map((x) => card(conf, x)).join('\n') : '（現在、掲載中の商品・サービスはありません）');

const htmlLink = (conf: Cfg, path: string): string => `HTML 版: ${conf.siteUrl}${path}`;
const doc = (conf: Cfg, title: string, path: string, body: string[]): string => [`# ${one(title)}`, '', htmlLink(conf, path), '', ...body].join('\n').replace(/\n{3,}/g, '\n\n').trim() + '\n';

// ------------------------------------------------------------
// 固定ページ: JSX を HTML にしてから Markdown に直す（使っている要素は h2・p・ul/ol・li・a・dl・strong 程度）
// ------------------------------------------------------------
const unesc = (s: string): string => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');

export function htmlToMd(html: string, base: string): string {
  return unesc(
    html
      .replace(/<a [^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g, (_m, href: string, text: string) => `[${text.replace(/<[^>]+>/g, '').trim()}](${href.startsWith('/') ? base + href : href})`)
      .replace(/<(strong|b)>([\s\S]*?)<\/\1>/g, '**$2**')
      .replace(/<h2[^>]*>([\s\S]*?)<\/h2>/g, '\n\n## $1\n\n')
      .replace(/<h3[^>]*>([\s\S]*?)<\/h3>/g, '\n\n### $1\n\n')
      .replace(/<dt[^>]*>([\s\S]*?)<\/dt>\s*<dd[^>]*>([\s\S]*?)<\/dd>/g, '\n- **$1**: $2')
      .replace(/<li[^>]*>([\s\S]*?)<\/li>/g, (_m, t: string) => `\n- ${t.replace(/<\/?span[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()}`)
      .replace(/<br\s*\/?>/g, '\n')
      .replace(/<\/(p|ul|ol|dl|div|section)>/g, '\n\n')
      .replace(/<[^>]+>/g, '')
  )
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

// ------------------------------------------------------------
// ページごとの Markdown。存在しないページは null
// ------------------------------------------------------------
export async function renderPageMd(db: D1Database, conf: Cfg, path: string): Promise<string | null> {
  if (path === '/') return llmsTxt(db, conf);

  // よくある質問は Q ごとの見出しにする（AI が質問と回答を対応づけやすいように）
  if (path === '/faq') return doc(conf, 'よくある質問', path, FAQ.map((g) => `## ${g.title}\n\n${g.items.map((x) => `### ${x.q}\n\n${faqMd(x.a, conf.siteUrl)}`).join('\n\n')}\n`));

  if (path in PAGES) {
    const p = PAGES[path];
    return doc(conf, p.title, path, [p.lead ? `> ${p.lead}\n` : '', htmlToMd(String(await p.body()), conf.siteUrl)]);
  }

  if (path === '/explore') {
    const list = await listCards(db, { limit: 48 });
    return doc(conf, '商品・サービスを探す（新着順）', path, ['まほろばに掲載中の商品・サービスの新着です。', '', NOTICE, '', '## 新着', '', cards(conf, list.items)]);
  }

  if (path === '/categories' || path === '/wishes') {
    const { categories, wishes } = await loadTaxonomy(db);
    if (path === '/wishes') return doc(conf, '願いから探す', path, ['「恋愛」「仕事」「癒やし」など、願いや目的ごとに商品・サービスを探せます。', '', wishes.map((w) => `- ${link(conf, w.name, `/wishes/${w.slug}`)}`).join('\n')]);
    const top = categories.filter((x) => x.parent_id === null);
    return doc(
      conf,
      'カテゴリー',
      path,
      top.map((t) => [`## ${link(conf, t.name, `/categories/${t.slug}`)}`, '', para(t.description), '', categories.filter((x) => x.parent_id === t.id).map((x) => `- ${link(conf, x.name, `/categories/${x.slug}`)}`).join('\n'), ''].join('\n'))
    );
  }

  let m: RegExpMatchArray | null;
  if ((m = path.match(/^\/(categories|wishes)\/([a-z0-9-]{1,60})$/))) {
    const { categories, wishes } = await loadTaxonomy(db);
    if (m[1] === 'wishes') {
      const w = wishes.find((x) => x.slug === m![2]);
      if (!w) return null;
      const list = await listCards(db, { wishId: w.id, limit: 48 });
      return doc(conf, `願い: ${w.name}`, path, [`「${one(w.name)}」に関する商品・サービスの新着です。`, '', cards(conf, list.items)]);
    }
    const cat = categories.find((x) => x.slug === m![2]);
    if (!cat) return null;
    const children = categories.filter((x) => x.parent_id === cat.id);
    const ids = cat.parent_id === null ? children.map((x) => x.id) : [cat.id];
    const list = ids.length ? await listCards(db, { categoryIds: ids, limit: 48 }) : { items: [] };
    return doc(conf, `カテゴリー: ${cat.name}`, path, [
      para(cat.description),
      children.length ? `## 小カテゴリー\n\n${children.map((x) => `- ${link(conf, x.name, `/categories/${x.slug}`)}`).join('\n')}` : '',
      '## 新着',
      '',
      cards(conf, list.items),
    ]);
  }

  if ((m = path.match(/^\/items\/([0-9]{1,10})$/))) {
    const d = await loadListing(db, Number(m[1]));
    if (!d) return null;
    const { listing: l, seller } = d;
    let details: Record<string, string> = {};
    try {
      details = JSON.parse(l.details || '{}');
    } catch {
      details = {};
    }
    const rows = DETAIL_FIELDS[l.type].filter((f) => details[f.key]);
    return doc(conf, l.title, path, [
      `- 価格: ${yen(l.price)}（税込）`,
      `- 形式: ${TYPE_LONG_LABEL[l.type]}`,
      `- カテゴリー: ${l.parent_name ? `${one(l.parent_name)} > ` : ''}${link(conf, l.category_name, `/categories/${l.category_slug}`)}`,
      d.wishes.length ? `- 願い・目的: ${d.wishes.map((w) => link(conf, w.name, `/wishes/${w.slug}`)).join('、')}` : '',
      `- 出品者: ${link(conf, seller.name, `/sellers/${seller.id}`)}${seller.specialty ? `（${one(seller.specialty)}）` : ''}`,
      `- 購入希望の申込: ${conf.siteUrl}/requests/new?item=${l.id}（要ログイン。現在は先行公開中のため仮のお申し込みで、お支払いは発生しません）`,
      l.is_demo ? '- この出品は、内容・画像が仮のサンプルです。' : '',
      '',
      '## 内容',
      '',
      para(l.description),
      rows.length ? `## ${TYPE_LONG_LABEL[l.type]}\n\n${rows.map((f) => `- ${f.label}: ${one(details[f.key])}`).join('\n')}` : '',
      l.notes ? `## 注意事項\n\n${para(l.notes)}` : '',
      d.others.length ? `## ${one(seller.name)} のほかの出品\n\n${cards(conf, d.others)}` : '',
      '---',
      '',
      '占い・祈祷・ヒーリングなどは、結果や効果を保証するものではありません。医療・法律・投資などの判断は専門家にご相談ください。',
    ]);
  }

  if (path === '/sellers') {
    const sellers = await listSellers(db);
    return doc(conf, '出品者一覧', path, [sellers.map((s) => `- ${link(conf, s.name, `/sellers/${s.id}`)}${s.specialty ? ` — ${one(s.specialty)}` : ''}（出品 ${s.listing_count} 件）`).join('\n')]);
  }

  if ((m = path.match(/^\/sellers\/([0-9]{1,10})$/))) {
    const id = Number(m[1]);
    const s = await loadSeller(db, id);
    if (!s) return null;
    const list = await listCards(db, { sellerId: id, limit: 48 });
    return doc(conf, s.name, path, [s.specialty ? `専門分野: ${one(s.specialty)}` : '', '## 自己紹介', '', para(s.bio), '## 出品中の商品・サービス', '', cards(conf, list.items)]);
  }

  if (path === '/column' || (m = path.match(/^\/column\/category\/([a-z]{1,20})$/))) {
    const category = m ? (m[1] as ColumnCategory) : undefined;
    if (category && !(category in COLUMN_CATEGORIES)) return null;
    const items = await listColumns(db, { category, limit: 100 });
    return doc(conf, category ? `コラム: ${COLUMN_CATEGORIES[category]}` : 'コラム', path, [
      'スピリチュアルの文化や、商品・サービスの選び方についての読みものです。',
      category ? '' : `分野: ${Object.entries(COLUMN_CATEGORIES).map(([k, v]) => link(conf, v, `/column/category/${k}`)).join(' / ')}`,
      '',
      items.map((x) => `- ${link(conf, x.title, `/column/${x.slug}`)}（${dateJa(x.published_at)}）: ${one(x.description)}`).join('\n') || '（記事はまだありません）',
    ]);
  }

  if ((m = path.match(/^\/column\/authors\/([a-z0-9-]{1,60})$/))) {
    const a = await loadAuthor(db, m[1]);
    if (!a) return null;
    const items = await listColumns(db, { authorId: a.id, limit: 100 });
    return doc(conf, `${a.name}（${a.title}）`, path, [para(a.bio), '## 書いた記事', '', items.map((x) => `- ${link(conf, x.title, `/column/${x.slug}`)}（${dateJa(x.published_at)}）`).join('\n')]);
  }

  if ((m = path.match(/^\/column\/([a-z0-9-]{1,60})$/))) {
    const d = await loadColumn(db, { slug: m[1] });
    if (!d) return null;
    return doc(conf, d.col.title, path, columnBody(conf, d));
  }
  return null;
}

type ColumnData = NonNullable<Awaited<ReturnType<typeof loadColumn>>>;
/** 記事の Markdown（本文はもともと Markdown なので、独自の :::枠 だけ引用に直す） */
function columnBody(conf: Cfg, d: ColumnData): string[] {
  const { col, author, reviewer } = d;
  const body = col.body_md
    .replace(/\r\n?/g, '\n')
    .replace(/^:::(?:note|warn|point)[ \t]*(.*)\n([\s\S]*?)\n:::[ \t]*$/gm, (_m, title: string, inner: string) => [title ? `**${title.trim()}**` : '', ...inner.split('\n')].filter((x, i) => i > 0 || x).map((x) => `> ${x}`).join('\n'))
    .replace(/\]\((\/(?!\/)[^)\s]*)/g, `](${conf.siteUrl}$1`);
  const faq = parseFaq(col.faq);
  return [
    `- 分野: ${link(conf, COLUMN_CATEGORIES[col.category], `/column/category/${col.category}`)}`,
    `- 公開日: ${dateJa(col.published_at)}${col.modified_at ? ` / 更新日: ${dateJa(col.modified_at)}` : ''}`,
    `- 書いた人: ${link(conf, author.name, `/column/authors/${author.slug}`)}（${one(author.title)}）`,
    reviewer ? `- 確認した人: ${link(conf, reviewer.name, `/column/authors/${reviewer.slug}`)}（${one(reviewer.title)}）` : '',
    '',
    para(col.lead),
    '',
    para(body),
    faq.length ? `## よくある質問\n\n${faq.map((x) => `### ${one(x.q)}\n\n${para(x.a)}`).join('\n\n')}` : '',
  ];
}

// ------------------------------------------------------------
// /llms.txt（https://llmstxt.org の形式）と /llms-full.txt
// ------------------------------------------------------------
const GUIDE_PATHS = ['/about', '/guide', '/guide/buy', '/guide/sell', '/safety', '/faq', '/guidelines'];
const INFO_PATHS = ['/company', '/terms', '/privacy', '/commercial', '/contact'];

export async function llmsTxt(db: D1Database, conf: Cfg): Promise<string> {
  const [{ categories, wishes }, cols] = await Promise.all([loadTaxonomy(db), listColumns(db, { limit: 100 })]);
  const top = categories.filter((x) => x.parent_id === null);
  const pageLinks = (paths: string[]) => paths.filter((p) => p in PAGES).map((p) => `- ${link(conf, PAGES[p].title, p)}${PAGES[p].lead ? `: ${one(PAGES[p].lead)}` : ''}`).join('\n');
  return [
    `# ${conf.siteName}（mahoroba.page）`,
    '',
    '> 占い・鑑定、祈祷・ヒーリング、天然石・パワーストーン、お守り・開運グッズなど、スピリチュアル分野に特化した個人間（CtoC）マーケットプレイス。「あなたの願いが、見つかる場所。」',
    '',
    '個人の鑑定師・ヒーラー・作り手が出品し、利用者は「恋愛・復縁」「金運・財運」「仕事・転職」などの願いや、カテゴリー・キーワードから商品・サービスを探して申し込めます。出品の形式は、物を発送する「商品」、鑑定結果などを文章や音声で届ける「鑑定・納品」、ご祈祷や遠隔ヒーリングなどを実施して完了を報告する「実施サービス」の 3 つです。',
    '',
    `運営: 株式会社MELD（東京都世田谷区）。検索・閲覧は会員登録なしで利用でき、会員登録・購入希望の送信は無料です。サービスの説明は ${link(conf, 'サービスについて', '/about')}、質問と回答は ${link(conf, 'よくある質問', '/faq')} にまとめています。`,
    '',
    `各ページは末尾に .md を付けた URL（トップは ${conf.siteUrl}/index.md）で Markdown 版を取得できます。全文版は ${conf.siteUrl}/llms-full.txt です。`,
    '',
    NOTICE,
    '',
    '## 探す',
    '',
    `- ${link(conf, '商品・サービスの新着', '/explore')}`,
    `- キーワード検索: ${conf.siteUrl}/explore?q={キーワード}（HTML）`,
    `- ${link(conf, 'カテゴリー一覧', '/categories')}`,
    ...top.map((c) => `- ${link(conf, c.name, `/categories/${c.slug}`)}${c.description ? `: ${one(c.description)}` : ''}`),
    `- ${link(conf, '願いから探す', '/wishes')}: ${wishes.map((w) => link(conf, w.name, `/wishes/${w.slug}`)).join(' / ')}`,
    `- ${link(conf, '出品者一覧', '/sellers')}`,
    '',
    '## ご利用ガイド',
    '',
    pageLinks(GUIDE_PATHS),
    '',
    '## コラム',
    '',
    cols.map((x) => `- ${link(conf, x.title, `/column/${x.slug}`)}: ${one(x.description)}`).join('\n') || `- ${link(conf, 'コラム', '/column')}`,
    '',
    '## Optional',
    '',
    pageLinks(INFO_PATHS),
    `- [サイトマップ（XML）](${conf.siteUrl}/sitemap.xml)`,
    '',
  ].join('\n');
}

export async function llmsFullTxt(db: D1Database, conf: Cfg): Promise<string> {
  const head = await llmsTxt(db, conf);
  const pages = await Promise.all([...GUIDE_PATHS, ...INFO_PATHS].filter((p) => p in PAGES).map((p) => renderPageMd(db, conf, p)));
  const slugs = (await listColumns(db, { limit: 50 })).map((x) => x.slug);
  const cols = await Promise.all(slugs.map(async (s) => renderPageMd(db, conf, `/column/${s}`)));
  return [head, ...pages, ...cols].filter(Boolean).map((x) => x!.trim()).join('\n\n---\n\n') + '\n';
}
