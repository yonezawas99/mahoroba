#!/usr/bin/env node
// 多言語の訳文づくり（docs/多言語対応.md）。自動では動かない。翻訳を頼まれたときに手で実行する
//   node scripts/i18n.mjs extract [--base https://mahoroba.page] [--out i18n-work]   未訳の文を集める
//   node scripts/i18n.mjs translate [--out i18n-work] [--limit-pct 52] [--model sonnet]  1 言語・1 束ずつ順番に訳す（claude -p）
//   node scripts/i18n.mjs sql <名前> [--out i18n-work]                                migrations/ に訳文の SQL を書き出す
// 訳済みかどうかは migrations/*.sql の translations の行で判断するので、次からは新しい文だけが対象になる
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { collect, hasJa, LANGS, LANG_LIST, PATTERNS, srcHash, units } from '../src/lib/i18n.ts';

const args = process.argv.slice(2);
const opt = (k, d) => (args.includes(`--${k}`) ? args[args.indexOf(`--${k}`) + 1] : d);
const ROOT = path.resolve(import.meta.dirname, '..');
const OUT = path.resolve(opt('out', path.join(ROOT, 'tmp/i18n')));
const SRC = path.join(OUT, 'source.json'); // [{ id, text, group }]
const MIG = path.join(ROOT, 'migrations');

/** migrations にある訳文: lang → ハッシュの集合 */
function known() {
  const k = Object.fromEntries(LANG_LIST.map((l) => [l, new Set()]));
  for (const f of fs.readdirSync(MIG).filter((x) => x.endsWith('.sql')))
    for (const m of fs.readFileSync(path.join(MIG, f), 'utf8').matchAll(/^\('([a-z-]+)',(\d+),'/gm)) k[m[1]]?.add(Number(m[2]));
  return k;
}
const work = (lang) => path.join(OUT, `${lang}.json`); // { ハッシュ: 訳文 }
const readJson = (f, d) => (fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : d);

// ---------- extract ----------
async function extract() {
  const base = opt('base', 'https://mahoroba.page').replace(/\/$/, '');
  const cookie = opt('cookie', '');
  const extra = (opt('paths', '') || '').split(',').filter(Boolean);
  const get = async (p) => {
    const r = await fetch(`${base}/en${p}${p.includes('?') ? '&' : '?'}i18n=src`, { headers: { Accept: 'text/html', ...(cookie ? { Cookie: cookie } : {}) } });
    if (!r.ok) console.error(r.status, p);
    return r.text();
  };
  const xml = await (await fetch(`${base}/sitemap.xml`)).text();
  // 日本語以外の版があるページだけ（物販は訳さない）
  const pages = [...xml.matchAll(/<url><loc>https?:\/\/[^/<]+([^<]*)<\/loc>(.*?)<\/url>/g)].filter((m) => m[2].includes('hreflang')).map((m) => m[1] || '/');
  const rank = (p) => (/^\/column\/(?!category|authors)/.test(p) ? 3 : /^\/(items|sellers)\//.test(p) ? 2 : 1);
  const list = [...extra.map((p) => [p, 1]), ...['/contact', '/login', '/signup', '/password/reset', '/seller/start', '/explore?q=a', '/items/0'].map((p) => [p, 1]), ...pages.map((p) => [p, rank(p)])].sort((a, b) => a[1] - b[1]);
  const html = new Array(list.length);
  let next = 0;
  await Promise.all(Array.from({ length: 6 }, async () => { while (next < list.length) { const i = next++; html[i] = await get(list[i][0]); } }));
  const seen = new Map();
  const add = (texts, group) => { for (const t of units(texts)) if (!seen.has(t)) seen.set(t, group); };
  add(PATTERNS, 'ui');
  // 画面の状態によって出る文（エラー・完了の案内など）は、ソースの文字列から拾う
  for (const f of ['src/lib/market.ts', 'src/lib/messages.ts', 'src/lib/offers.ts', 'src/lib/member.ts', 'src/lib/images.ts', 'src/routes/member.tsx', 'src/routes/seller.tsx', 'src/views/site/parts.tsx', 'src/views/site/top.tsx', 'src/views/site/browse.tsx', 'src/views/site/column.tsx', 'src/views/site/member.tsx', 'src/views/site/seller.tsx', 'src/views/site/offer.tsx']) {
    const code = fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/\s\/\/ .*$/gm, '');
    const lits = [...code.matchAll(/'((?:[^'\\\n]|\\.)*)'|(?<==)"([^"\n]*)"/g)].map((m) => m[1] ?? m[2]);
    const jsx = [...code.matchAll(/>\s*([^<>{}=;]+?)\s*</g)].map((m) => m[1].replace(/\s*\n\s*/g, ' '));
    const tpl = [...code.matchAll(/`((?:[^`\\]|\\.)*)`/g)].flatMap((m) => m[1].split('\\n')).filter((x) => !x.includes('${'));
    add([...lits, ...jsx, ...tpl].map((x) => x.trim()).filter((x) => x && hasJa(x) && !x.includes('管理】')), 'ui');
  }
  list.forEach(([p, r], i) => add(collect(html[i]).exact, r === 3 ? `column:${p.split('/').pop()}` : r === 2 ? 'market' : 'ui'));
  const k = known();
  const src = [...seen].map(([text, group]) => ({ id: srcHash(text), text, group })).filter((x) => LANG_LIST.some((l) => !k[l].has(x.id)));
  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(SRC, JSON.stringify(src, null, 1));
  const sum = {};
  for (const x of src) { const g = (sum[x.group] ??= { 文: 0, 字: 0 }); g.文++; g.字 += x.text.length; }
  console.table(sum);
}

// ---------- translate ----------
const RULES = (lang) => `You are a professional translator localizing "まほろば" (always written "Mahoroba"), a Japanese marketplace for fortune-telling, prayer rituals and healing, plus its culture articles, from Japanese into ${LANGS[lang]} (${lang}).
Input: numbered lines "N|text". Output: exactly one line "N|translation" for every input line, same numbers, same order, nothing else.
- Translate fully and faithfully. Do not summarize, omit, add, or soften. Natural, polite, reader-friendly prose; concise wording for UI labels and buttons.
- Keep markers exactly: <1>…</1> and <2/> wrap/inline the corresponding words (reorder if grammar needs it), {0} {1} are placeholders, ⏎ is a line break.
- Never claim guaranteed effects. Keep disclaimers as strong as the original.
- Romanize Japanese personal/shop names (Hepburn; a reading in parentheses gives the pronunciation)${lang.startsWith('zh') ? ', but keep kanji names in Chinese characters' : ''}. Give shrine, temple and place names in their usual ${LANGS[lang]} form. Explain a culture-specific term briefly only where a reader would be lost.
- Keep prices in yen, numbers, URLs and email addresses unchanged. Use no leftover kana.`;

const usage = () => {
  const r = spawnSync('claude', ['-p', '/usage', '--no-session-persistence'], { encoding: 'utf8', timeout: 90000 });
  try {
    const u = JSON.parse(fs.readFileSync(path.join(process.env.HOME, '.claude.json'), 'utf8')).cachedUsageUtilization;
    if (Date.now() - u.fetchedAtMs < 180000) return u.utilization.seven_day.utilization_precise ?? u.utilization.seven_day.utilization;
  } catch { /* 下へ */ }
  const m = /Current week \(all models\): (\d+)%/.exec(r.stdout || '');
  return m ? Number(m[1]) : null;
};
const marks = (s) => (s.match(/<\/?\d+\/?>|\{\d\}/g) || []).sort().join();

function translate() {
  const src = readJson(SRC, []);
  const limit = Number(opt('limit-pct', '0'));
  const model = opt('model', 'sonnet');
  const size = Number(opt('size', '6000'));
  const kana = Number(opt('allow-kana', '0')); // 窓口の名前など、かなのまま残してよい字数
  const groups = opt('groups', '');
  const langs = opt('langs', LANG_LIST.join(',')).split(',');
  const k = known();
  const started = Date.now();
  const maxMs = Number(opt('minutes', '0')) * 60000;
  let cost = 0;
  let calls = 0;
  const order = [...new Set(src.map((x) => x.group))].filter((g) => !groups || g.startsWith(groups));
  for (const g of order) {
    for (const lang of langs) {
      const done = readJson(work(lang), {});
      const todo = src.filter((x) => x.group === g && !k[lang].has(x.id) && !(x.id in done));
      for (let i = 0; i < todo.length; ) {
        if (maxMs && Date.now() - started > maxMs) return console.log('時間で区切り', { calls, cost });
        if (limit && calls % 5 === 0) {
          const u = usage();
          console.log(`週間利用 ${u}%`);
          if (u === null) return console.log('使用率を確認できないため停止');
          if (u >= limit) return console.log(`上限 ${limit}% に達したため停止`, { calls, cost });
        }
        const part = [];
        for (let n = 0; i < todo.length && (!part.length || n + todo[i].text.length < size); i++) { n += todo[i].text.length; part.push(todo[i]); }
        const input = part.map((x, n) => `${n + 1}|${x.text.replace(/\n/g, '⏎')}`).join('\n');
        const r = spawnSync('claude', ['-p', '--model', model, '--effort', 'low', '--tools', '', '--strict-mcp-config', '--setting-sources', '', '--no-session-persistence', '--output-format', 'json', '--system-prompt', RULES(lang)], { input, encoding: 'utf8', cwd: OUT, timeout: 900000, maxBuffer: 1 << 26 });
        calls++;
        let j;
        try { j = JSON.parse(r.stdout); } catch { console.log('失敗', g, lang, (r.stderr || r.stdout || '').slice(0, 300)); return; }
        if (j.is_error) { console.log('失敗', g, lang, String(j.result).slice(0, 300)); return; }
        cost += j.total_cost_usd || 0;
        let ok = 0;
        for (const line of j.result.split('\n')) {
          const m = /^(\d+)\|(.+)$/.exec(line.trim());
          const s = m && part[m[1] - 1];
          if (!s) continue;
          const t = m[2].trim().replace(/⏎/g, '\n');
          if (marks(t) !== marks(s.text) || (t.match(/[ぁ-んァ-ヶ]/g) || []).length > kana) continue; // 印が壊れた訳・かなが残った訳は採らない（次の実行でやり直す）
          done[s.id] = t;
          ok++;
        }
        fs.writeFileSync(work(lang), JSON.stringify(done));
        console.log(`${new Date().toTimeString().slice(0, 8)} ${g} ${lang} ${ok}/${part.length} 出力${j.usage?.output_tokens} $${cost.toFixed(2)}`);
      }
    }
  }
  console.log('完了', { calls, cost });
}

// ---------- sql ----------
function sql() {
  const name = args[1];
  if (!/^[a-z0-9_]+$/.test(name || '')) throw new Error('名前は英小文字・数字・_ で指定する');
  const src = new Map(readJson(SRC, []).map((x) => [x.id, x]));
  const k = known();
  const q = (s) => `'${s.replace(/'/g, "''")}'`;
  let no = Math.max(...fs.readdirSync(MIG).map((f) => parseInt(f, 10) || 0));
  for (const lang of LANG_LIST) {
    const rows = Object.entries(readJson(work(lang), {})).filter(([id]) => src.has(+id) && !k[lang].has(+id)).map(([id, t]) => `(${q(lang)},${id},${q(t)})`);
    if (!rows.length) continue;
    // 1 文の SQL は 100KB まで。余裕を見て 60KB で区切る
    const stmts = [];
    let cur = [];
    let n = 0;
    for (const r of rows) {
      const b = Buffer.byteLength(r) + 2;
      if (n + b > 60000 && cur.length) { stmts.push(cur); cur = []; n = 0; }
      cur.push(r);
      n += b;
    }
    stmts.push(cur);
    const file = `${String(++no).padStart(4, '0')}_i18n_${name}_${lang.replace('-', '_')}.sql`;
    fs.writeFileSync(path.join(MIG, file), `-- ${LANGS[lang]} の訳文（scripts/i18n.mjs が書き出したもの）\n` + stmts.map((s) => `INSERT OR REPLACE INTO translations (lang, src, text) VALUES\n${s.join(',\n')};\n`).join(''));
    console.log(file, rows.length);
  }
}

await { extract, translate, sql }[args[0]]?.();
