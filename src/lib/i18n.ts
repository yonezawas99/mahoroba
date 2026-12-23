// 多言語対応: 言語の一覧と、日本語の HTML・文章を文（区切り）単位で訳文に置き換える処理
// - 訳文は D1 の translations（lang, src = 日本語の文のハッシュ, text）。訳が無い文は日本語のまま出す
// - scripts/i18n.mjs（node）からも読み込むので、ほかのファイルに依存させない

export const LANGS = {
  en: 'English',
  ko: '한국어',
  'zh-cn': '简体中文',
  'zh-tw': '繁體中文',
  es: 'Español',
  'pt-br': 'Português (Brasil)',
  th: 'ไทย',
  fr: 'Français',
  de: 'Deutsch',
  vi: 'Tiếng Việt',
} as const;
export type Lang = keyof typeof LANGS;
export const LANG_LIST = Object.keys(LANGS) as Lang[];
/** html lang / hreflang に書く形 */
export const HREFLANG: Record<Lang, string> = { en: 'en', ko: 'ko', 'zh-cn': 'zh-Hans', 'zh-tw': 'zh-Hant', es: 'es', 'pt-br': 'pt-BR', th: 'th', fr: 'fr', de: 'de', vi: 'vi' };
export const isLang = (s: string | null | undefined): s is Lang => !!s && Object.prototype.hasOwnProperty.call(LANGS, s);

/** Accept-Language から表示する言語を選ぶ。'' = 日本語。対応する言語が 1 つも無いときは英語 */
export function pickLang(header: string | null | undefined): Lang | '' {
  const list = (header || '')
    .split(',')
    .map((x) => {
      const [tag, ...p] = x.trim().toLowerCase().split(';');
      const q = p.map((y) => y.trim()).find((y) => y.startsWith('q='));
      return { tag, q: q ? Number(q.slice(2)) || 0 : 1 };
    })
    .filter((x) => x.tag && x.tag !== '*' && x.q > 0)
    .sort((a, b) => b.q - a.q);
  for (const { tag } of list) {
    const base = tag.split('-')[0];
    if (base === 'ja') return '';
    if (base === 'zh') return /hant|tw|hk|mo/.test(tag) ? 'zh-tw' : 'zh-cn';
    if (base === 'pt') return 'pt-br';
    if (isLang(base)) return base;
  }
  return list.length ? 'en' : '';
}

/** 文のハッシュ（cyrb53。JS の安全な整数に収まる 53 bit） */
export function srcHash(s: string): number {
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < s.length; i++) {
    const ch = s.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return 4294967296 * (2097151 & h2) + (h1 >>> 0);
}

export const hasJa = (s: string): boolean => /[ぁ-んァ-ヶ一-龠々]/.test(s);

/** 途中に値が入る文。{0} などの値は、それぞれもう一度訳を探す。具体的なものを先に書く */
export const PATTERNS = [
  '【まほろば】{0}',
  '「{0}」の検索結果',
  '「{0}」に関する商品・サービス',
  '「{0}」に購入希望が届きました',
  '「{0}」の購入希望が「{1}」になりました',
  '「{0}」の購入希望を、運営が「{1}」に変更しました',
  '「{0}」の購入希望が取り消されました',
  '「{0}」の購入希望について',
  '{0} さんから購入希望が届きました。内容を確認して、承諾または辞退をお選びください。',
  '{0} さんからメッセージが届きました',
  '{0} さんから専用オファーが届きました',
  '{0} さんが専用オファーを受けました',
  '{0} さんが専用オファーを見送りました',
  '{0} さんが専用オファーを取り下げました',
  '{0}からメッセージが届きました',
  '{0} のほかの出品',
  '{0}のコラム',
  '{0}の出品',
  '{0}のプロフィールと記事',
  '{0}（{1}）のプロフィールと、まほろばのコラムで書いた記事の一覧です。',
  '出品 {0} 件',
  '対象: {0} 件',
  '対象: {0}',
  '理由: {0}',
  '出品者: {0}',
  '価格: {0}',
  '有効期限: {0}',
  '{0} 日後まで',
  '商品・サービス: {0}',
  '{0} 運営',
  '{0} さん',
  '{0} 様',
];
const PATTERN_RE = PATTERNS.map((p) => ({ p, re: new RegExp('^' + p.split(/\{\d\}/).map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('(.+?)') + '$') }));
const matchPattern = (s: string) => {
  if (s.includes('\n')) return null;
  for (const { p, re } of PATTERN_RE) {
    const m = re.exec(s);
    if (m) return { p, values: m.slice(1) };
  }
  return null;
};
const DATE_RE = /^(\d{4})年(\d{1,2})月(\d{1,2})日$/;

/** この文を訳すのに要る原文（文そのもの・型・型に入る値・行ごと） */
function needs(s: string, out: Set<string>): void {
  if (!hasJa(s) || DATE_RE.test(s)) return;
  out.add(s);
  const m = matchPattern(s);
  if (m) {
    out.add(m.p);
    m.values.forEach((v) => needs(v, out));
  } else if (s.includes('\n')) s.split('\n').forEach((x) => needs(x.trim(), out));
}

type Dict = Map<number, string>;
function resolve(s: string, dict: Dict, lang: Lang): string | null {
  if (!hasJa(s)) return s;
  const hit = dict.get(srcHash(s));
  if (hit !== undefined) return hit;
  const d = DATE_RE.exec(s);
  if (d) return new Intl.DateTimeFormat(HREFLANG[lang], { dateStyle: 'long', timeZone: 'UTC' }).format(Date.UTC(+d[1], +d[2] - 1, +d[3]));
  const m = matchPattern(s);
  const tpl = m && dict.get(srcHash(m.p));
  if (m && tpl) return tpl.replace(/\{(\d)\}/g, (_x, n: string) => resolve(m.values[+n], dict, lang) ?? m.values[+n]);
  if (s.includes('\n')) {
    const lines = s.split('\n').map((x) => resolve(x.trim(), dict, lang) ?? x);
    return lines.join('\n');
  }
  return null;
}

/** 訳文を D1 からまとめて引く（1 回のクエリに渡せる値の数に上限があるので分ける） */
async function loadDict(db: D1Database, lang: Lang, keys: Set<string>): Promise<Dict> {
  const hashes = [...new Set([...keys].map(srcHash))];
  const dict: Dict = new Map();
  if (!hashes.length) return dict;
  const stmts: D1PreparedStatement[] = [];
  for (let i = 0; i < hashes.length; i += 90) {
    const part = hashes.slice(i, i + 90);
    stmts.push(db.prepare(`SELECT src, text FROM translations WHERE lang = ? AND src IN (${part.map(() => '?').join(',')})`).bind(lang, ...part));
  }
  for (const r of await db.batch<{ src: number; text: string }>(stmts)) for (const x of r.results) dict.set(x.src, x.text);
  return dict;
}

/** メールなどの文章を行ごとに訳す */
export async function translateTexts(db: D1Database, lang: string | null | undefined, texts: string[]): Promise<string[]> {
  if (!isLang(lang)) return texts;
  const keys = new Set<string>();
  texts.forEach((t) => needs(t, keys));
  const dict = await loadDict(db, lang, keys);
  return texts.map((t) => resolve(t, dict, lang) ?? t);
}

/** 訳文に q を含む文のハッシュ（日本語以外での検索用） */
export async function searchHashes(db: D1Database, lang: Lang, q: string): Promise<Set<number>> {
  const { results } = await db
    .prepare("SELECT src FROM translations WHERE lang = ? AND text LIKE ? ESCAPE '\\' LIMIT 3000")
    .bind(lang, `%${q.replace(/[\\%_]/g, (m) => '\\' + m)}%`)
    .all<{ src: number }>();
  return new Set(results.map((r) => r.src));
}

// ============================================================
// HTML の置き換え
// ============================================================
const esc = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const unesc = (s: string): string => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const TOKEN = /<!--[\s\S]*?-->|<(script|style|textarea)\b[\s\S]*?<\/\1>|<[^>]+>|[^<]+/g;
/** 文の途中に出てくる要素。前後の文字とまとめて 1 つの文として訳す（<1>…</1>・<2/> の印にする） */
const INLINE = new Set(['a', 'strong', 'b', 'br']);
const ATTRS = /( (?:aria-label|placeholder|alt|title|data-label)=")([^"]*)(")/g;
const MARK = /<(\/?)(\d+)(\/?)>/g;
const SITE_SEP = ' | ';

type Sink = (ja: string) => string | null;

/** 区切りごとに sink を呼び、返ってきた訳文で置き換える（null ならそのまま） */
function walk(html: string, sink: Sink, meta: (s: string) => string, ld: (json: string) => string | null): string {
  const tokens = html.match(TOKEN) || [];
  const out: string[] = [];
  let run: string[] = [];
  const name = (t: string) => /^<\/?([a-zA-Z0-9]+)/.exec(t)?.[1].toLowerCase() || '';
  const isTag = (t: string) => t.charCodeAt(0) === 60;
  const one = (t: string): string => {
    const body = t.trim();
    if (!body || !hasJa(body)) return t;
    const r = sink(unesc(body));
    if (r === null) return t;
    const at = t.indexOf(body);
    return t.slice(0, at) + esc(r) + t.slice(at + body.length);
  };
  const flush = () => {
    if (!run.length) return;
    let from = 0;
    let to = run.length;
    // 前後の空白と、対にならない印を外す
    while (from < to && !isTag(run[from]) && !run[from].trim()) from++;
    while (to > from && !isTag(run[to - 1]) && !run[to - 1].trim()) to--;
    const part = run.slice(from, to);
    let depth = 0;
    let outer = false;
    let ok = part.some(isTag);
    const marks: string[] = [];
    const stack: number[] = [];
    let key = '';
    for (const t of part) {
      if (!isTag(t)) {
        if (depth === 0 && t.trim()) outer = true;
        key += unesc(t);
      } else if (name(t) === 'br') {
        marks.push(t);
        key += `<${marks.length}/>`;
      } else if (t[1] === '/') {
        const n = stack.pop();
        if (n === undefined) ok = false;
        else key += `</${n}>`;
        depth--;
      } else {
        marks.push(t);
        stack.push(marks.length);
        key += `<${marks.length}>`;
        depth++;
      }
    }
    key = key.trim();
    const r = ok && outer && !stack.length && hasJa(key) ? sink(key) : undefined;
    if (r === undefined || r === null) run.forEach((t) => out.push(isTag(t) ? t : r === null ? t : one(t)));
    else {
      out.push(...run.slice(0, from));
      let last = 0;
      let s = '';
      for (const m of r.matchAll(MARK)) {
        s += esc(r.slice(last, m.index));
        const tag = marks[+m[2] - 1];
        if (tag) s += m[1] ? `</${name(tag)}>` : tag;
        last = m.index + m[0].length;
      }
      out.push(s + esc(r.slice(last)), ...run.slice(to));
    }
    run = [];
  };
  for (let t of tokens) {
    if (!isTag(t)) {
      run.push(t);
      continue;
    }
    const n = name(t);
    if (t.includes('="') && n !== 'script' && n !== 'style' && n !== 'textarea') {
      t = t.replace(ATTRS, (_m, a: string, v: string, z: string) => a + one(v) + z);
      if (n === 'meta' && /(?:name="description"|property="og:(?:title|description)")/.test(t)) t = t.replace(/(content=")([^"]*)(")/, (_m, a: string, v: string, z: string) => a + esc(meta(unesc(v))) + z);
    }
    if (INLINE.has(n)) {
      run.push(t);
      continue;
    }
    flush();
    if (n === 'script' && t.startsWith('<script type="application/ld+json">')) out.push(ld(t.slice(35, -9)) ?? '');
    else out.push(t);
  }
  flush();
  return out.join('');
}

const NATIVE = new Set<string>(['日本語', ...Object.values(LANGS)]);

/** HTML に出てくる訳す対象の文（型に当てはまる文は、型と値に分ける） */
export function collect(html: string): { exact: Set<string>; all: Set<string> } {
  const exact = new Set<string>();
  const all = new Set<string>();
  const add = (s: string) => {
    if (NATIVE.has(s)) return;
    exact.add(s);
    needs(s, all);
  };
  const meta = (v: string) => {
    v.split(SITE_SEP).forEach((x) => hasJa(x) && add(x.trim()));
    return v;
  };
  walk(html.replace(/<title>([^<]*)<\/title>/, (_m, t: string) => (meta(unesc(t)), '')), (s) => (add(s), null), meta, () => null);
  return { exact, all };
}

/** exact の文を、実際に訳文が要る単位（型と値）に直す */
export function units(exact: Iterable<string>): Set<string> {
  const out = new Set<string>();
  const go = (s: string) => {
    if (!hasJa(s) || DATE_RE.test(s) || NATIVE.has(s)) return;
    const m = matchPattern(s);
    if (m) {
      out.add(m.p);
      m.values.forEach(go);
    } else out.add(s);
  };
  for (const s of exact) go(s);
  return out;
}

const PLAIN_PATH = /^\/(assets\/|mahoroba_admin|lang(?:\?|$)|\/)/;
const withPrefix = (path: string, lang: Lang): string => (PLAIN_PATH.test(path) || isLang(path.split(/[/?#]/)[1]) ? path : `/${lang}${path === '/' ? '/' : path}`);
export const localPath = withPrefix;

/** 日本語の HTML を lang の HTML にする。translate = false は、リンクだけ直して文はそのまま（未訳の文を調べる用） */
export async function localizeHtml(db: D1Database, lang: Lang, siteUrl: string, html: string, translate = true): Promise<string> {
  const links = (s: string) => s.replace(/( (?:href|action)=")(\/[^"]*)(")/g, (_m, a: string, p: string, z: string) => a + withPrefix(p, lang) + z);
  const body = links(html).replace('<html lang="ja">', `<html lang="${HREFLANG[lang]}">`);
  if (!translate) return body;
  const dict = await loadDict(db, lang, collect(body).all);
  const tr = (s: string): string | null => (NATIVE.has(s) ? null : resolve(s, dict, lang));
  const clip = (s: string) => (s.length > 180 ? s.slice(0, 177).replace(/\s+\S*$/, '') + '…' : s);
  const meta = (v: string) => clip(v.split(SITE_SEP).map((x) => tr(x.trim()) ?? x).join(SITE_SEP));
  const ld = (json: string): string | null => {
    // 構造化データ: 文とサイト内の URL を直す。訳せない文が残るものは出さない
    let left = false;
    const go = (v: unknown, k = ''): unknown => {
      if (Array.isArray(v)) return v.map((x) => go(x));
      if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([a, b]) => [a, go(b, a)]));
      if (typeof v !== 'string') return v;
      if (k === 'inLanguage') return HREFLANG[lang];
      if (v.startsWith(siteUrl + '/') && k !== 'image') return siteUrl + withPrefix(v.slice(siteUrl.length), lang);
      const r = tr(v);
      if (r === null) left = true;
      return r ?? v;
    };
    const data = go(JSON.parse(json));
    return left ? null : `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;
  };
  return walk(
    body.replace(/<title>([^<]*)<\/title>/, (_m, t: string) => `<title>${esc(meta(unesc(t)))}</title>`),
    tr,
    meta,
    ld
  );
}
