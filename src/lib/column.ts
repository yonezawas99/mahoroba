// コラム（読みもの）: 定数・Markdown の変換・クエリ
// 本文は運営だけが書くが、出力する HTML は下の変換で作る要素だけに限る（入力の HTML はすべてエスケープする）

export const COLUMN_CATEGORIES = { fortune: '占い・鑑定', stone: '天然石', prayer: '祈祷・ヒーリング', charm: 'お守り・開運グッズ', guide: '暮らし・文化' } as const;
export type ColumnCategory = keyof typeof COLUMN_CATEGORIES;
export const COLUMN_KINDS = { pillar: '柱の記事', single: '個別の記事', zukan: '図鑑', interview: '出品者の紹介' } as const;
export type ColumnKind = keyof typeof COLUMN_KINDS;
export const COLUMN_STATUSES = { draft: '下書き', published: '公開中', private: '非公開' } as const;
export type ColumnStatus = keyof typeof COLUMN_STATUSES;

// ============================================================
// Markdown → HTML（使える書き方は管理画面の記事フォームに表示する）
// ============================================================
const esc = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const linkOk = (u: string): boolean => /^(\/(?!\/)|https:\/\/|#)/.test(u);
const srcOk = (u: string): boolean => /^(\/(?!\/)|https:\/\/)/.test(u);

/** 行の中の書き方: **太字**・[文字](URL) */
function inline(s: string): string {
  return esc(s)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, text: string, url: string) => (linkOk(url) ? `<a href="${url}"${url.startsWith('https://') ? ' target="_blank" rel="noopener"' : ''}>${text}</a>` : m));
}

const cells = (line: string): string[] =>
  line
    .trim()
    .replace(/^\||\|$/g, '')
    .split('|')
    .map((x) => x.trim());

export type Toc = { id: string; text: string }[];

export function renderMarkdown(md: string, sections = false): { html: string; toc: Toc } {
  const lines = md.replace(/\r\n?/g, '\n').split('\n');
  const toc: Toc = [];
  let out: string[] = [];
  // sections = true: 大見出し（##）ごとに <section class="column-section"> で包む（見出しの前の導入は column-section--intro）
  const parts: { cls: string; html: string[] }[] = [];
  const flush = (cls: string) => {
    if (out.length) parts.push({ cls, html: out });
    out = [];
  };
  let i = 0;
  const isBlockStart = (l: string) => /^(#{2,3} |[-*] |\d+\. |\||> |:::|!\[)/.test(l);

  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      i++;
      continue;
    }
    let m: RegExpMatchArray | null;
    if ((m = line.match(/^## (.+)$/))) {
      if (sections) flush(toc.length ? 'column-section' : 'column-section column-section--intro');
      const id = `h-${toc.length + 1}`;
      toc.push({ id, text: m[1].trim() });
      out.push(`<h2 id="${id}">${inline(m[1].trim())}</h2>`);
      i++;
    } else if ((m = line.match(/^### (.+)$/))) {
      out.push(`<h3>${inline(m[1].trim())}</h3>`);
      i++;
    } else if ((m = line.match(/^:::(note|warn|point)\s*(.*)$/))) {
      // 枠（:::note 見出し 〜 :::）。中身はもう一度ブロックとして変換する
      const inner: string[] = [];
      i++;
      while (i < lines.length && lines[i].trim() !== ':::') inner.push(lines[i++]);
      i++;
      const title = m[2].trim();
      out.push(`<div class="callout callout--${m[1]}">${title ? `<p class="callout__title">${inline(title)}</p>` : ''}${renderMarkdown(inner.join('\n')).html.replace(/<h2 id="[^"]*">/g, '<h3>').replace(/<\/h2>/g, '</h3>')}</div>`);
    } else if ((m = line.match(/^!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)\s*$/))) {
      // 画像: ![説明文](URL "キャプション")
      if (srcOk(m[2])) out.push(`<figure><img src="${esc(m[2])}" alt="${esc(m[1])}" loading="lazy" decoding="async">${m[3] ? `<figcaption>${inline(m[3])}</figcaption>` : ''}</figure>`);
      i++;
    } else if (line.startsWith('|') && i + 1 < lines.length && /^\|[\s:|-]+\|?\s*$/.test(lines[i + 1])) {
      const head = cells(line);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && lines[i].startsWith('|')) rows.push(cells(lines[i++]));
      // 3 列以上の表は、スマートフォンで 1 行ずつのカードにして読む（td の data-label = 列名）
      const wide = head.length >= 3;
      out.push(
        `<div class="table-scroll${wide ? ' table-scroll--cards' : ''}"><table${wide ? ' class="table-cards"' : ''}><thead><tr>${head.map((h) => `<th scope="col">${inline(h)}</th>`).join('')}</tr></thead><tbody>${rows
          .map((r) => `<tr>${r.map((x, n) => (n === 0 ? `<th scope="row">${inline(x)}</th>` : `<td data-label="${esc(head[n] ?? '')}">${inline(x)}</td>`)).join('')}</tr>`)
          .join('')}</tbody></table></div>`
      );
    } else if (/^[-*] /.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*] /.test(lines[i])) items.push(lines[i++].slice(2));
      out.push(`<ul>${items.map((x) => `<li>${inline(x)}</li>`).join('')}</ul>`);
    } else if (/^\d+\. /.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\. /.test(lines[i])) items.push(lines[i++].replace(/^\d+\. /, ''));
      out.push(`<ol>${items.map((x) => `<li>${inline(x)}</li>`).join('')}</ol>`);
    } else if (line.startsWith('> ')) {
      const q: string[] = [];
      while (i < lines.length && lines[i].startsWith('> ')) q.push(lines[i++].slice(2));
      out.push(`<blockquote><p>${q.map(inline).join('<br>')}</p></blockquote>`);
    } else {
      const p: string[] = [];
      while (i < lines.length && lines[i].trim() && !isBlockStart(lines[i])) p.push(lines[i++].trim());
      out.push(`<p>${p.map(inline).join('')}</p>`);
    }
  }
  if (!sections) return { html: out.join('\n'), toc };
  flush(toc.length ? 'column-section' : 'column-section column-section--intro');
  return { html: parts.map((p) => `<section class="${p.cls}">\n${p.html.join('\n')}\n</section>`).join('\n'), toc };
}

/** よくある質問: 「Q. 」で始まる行が質問、「A. 」から次の質問までが答え */
export function parseFaq(text: string): { q: string; a: string }[] {
  const list: { q: string; a: string }[] = [];
  for (const raw of text.replace(/\r\n?/g, '\n').split('\n')) {
    const line = raw.trim();
    if (!line) continue;
    const last = list[list.length - 1];
    if (/^Q[.．]\s*/.test(line)) list.push({ q: line.replace(/^Q[.．]\s*/, ''), a: '' });
    else if (last) last.a += (last.a ? '\n' : '') + line.replace(/^A[.．]\s*/, '');
  }
  return list.filter((x) => x.q && x.a);
}

/** 本文の文字数（記号・空白を除いたおおよその数。管理画面に表示する） */
export const countChars = (md: string): number =>
  md
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\]\([^)]*\)/g, '')
    .replace(/[#*|>\-:\[\]\s]/g, '').length;

export const dateJa = (iso: string | null | undefined): string => {
  if (!iso) return '';
  const d = new Date(new Date(iso).getTime() + 9 * 60 * 60 * 1000);
  return `${d.getUTCFullYear()}年${d.getUTCMonth() + 1}月${d.getUTCDate()}日`;
};

// ============================================================
// クエリ（公開ページ用。公開中の記事だけを返す）
// ============================================================
export type Author = { id: number; slug: string; name: string; reading: string; title: string; bio: string; avatar_key: string | null };
export type ColumnCard = { slug: string; title: string; description: string; category: ColumnCategory; kind: ColumnKind; cover_key: string | null; cover_alt: string; published_at: string; modified_at: string | null; author_name: string };
export type ColumnRow = ColumnCard & { id: number; lead: string; body_md: string; faq: string; author_id: number; reviewer_id: number | null; status: ColumnStatus };

const CARD_COLS = 'c.slug, c.title, c.description, c.category, c.kind, c.cover_key, c.cover_alt, c.published_at, c.modified_at, a.name AS author_name';

export async function listColumns(db: D1Database, f: { category?: ColumnCategory; authorId?: number; exceptSlug?: string; limit?: number } = {}): Promise<ColumnCard[]> {
  const where = ["c.status = 'published'"];
  const binds: (string | number)[] = [];
  if (f.category) {
    where.push('c.category = ?');
    binds.push(f.category);
  }
  if (f.authorId) {
    where.push('c.author_id = ?');
    binds.push(f.authorId);
  }
  if (f.exceptSlug) {
    where.push('c.slug <> ?');
    binds.push(f.exceptSlug);
  }
  const { results } = await db
    .prepare(`SELECT ${CARD_COLS} FROM columns c JOIN column_authors a ON a.id = c.author_id WHERE ${where.join(' AND ')} ORDER BY c.published_at DESC, c.id DESC LIMIT ?`)
    .bind(...binds, Math.min(100, f.limit ?? 60))
    .all<ColumnCard>();
  return results;
}

const AUTHOR_COLS = 'id, slug, name, reading, title, bio, avatar_key';

/** 記事 1 本と、書いた人・確認した人。publishedOnly = false は管理画面のプレビュー用 */
export async function loadColumn(db: D1Database, by: { slug: string } | { id: number }, publishedOnly = true) {
  const cond = 'slug' in by ? 'c.slug = ?' : 'c.id = ?';
  const col = await db
    .prepare(`SELECT c.id, c.lead, c.body_md, c.faq, c.author_id, c.reviewer_id, c.status, ${CARD_COLS} FROM columns c JOIN column_authors a ON a.id = c.author_id WHERE ${cond}${publishedOnly ? " AND c.status = 'published'" : ''}`)
    .bind('slug' in by ? by.slug : by.id)
    .first<ColumnRow>();
  if (!col) return null;
  const { results } = await db.prepare(`SELECT ${AUTHOR_COLS} FROM column_authors WHERE id IN (?, ?)`).bind(col.author_id, col.reviewer_id ?? 0).all<Author>();
  const author = results.find((x) => x.id === col.author_id)!;
  const reviewer = results.find((x) => x.id === col.reviewer_id) ?? null;
  return { col, author, reviewer };
}
export type ColumnData = NonNullable<Awaited<ReturnType<typeof loadColumn>>>;

export const loadAuthor = (db: D1Database, slug: string) => db.prepare(`SELECT ${AUTHOR_COLS} FROM column_authors WHERE slug = ?`).bind(slug).first<Author>();
