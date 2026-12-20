// Worker エントリ。public/ にマッチしない URL だけがここに来る（wrangler.jsonc の assets）
import { Hono } from 'hono';
import { getCookie } from 'hono/cookie';
import type { AppEnv, Bindings } from './env';
import { cfg } from './env';
import { ADMIN_BASE } from './lib/auth';
import type { Lang } from './lib/i18n';
import { isLang, localPath, localizeHtml, pickLang } from './lib/i18n';
import { admin } from './routes/admin';
import { member } from './routes/member';
import { seller } from './routes/seller';
import { notFound, site } from './routes/site';

const LANG_COOKIE = 'lang';

// strict: false → 末尾スラッシュ有無を同一視
const app = new Hono<AppEnv>({ strict: false });

app.use('*', async (c, next) => {
  const url = new URL(c.req.url);
  if (url.protocol === 'http:' && url.hostname !== 'localhost') {
    url.protocol = 'https:';
    return c.redirect(url.toString(), 301);
  }
  // 日本語の URL をブラウザーで開いたとき: 選んだ言語（Cookie）→ ブラウザーの言語 の順で、言語ごとの URL へ移す
  // Accept-Language を送らないクローラーには日本語のまま返す
  if (c.req.method === 'GET' && !c.env.LANG && !url.pathname.startsWith(ADMIN_BASE) && url.pathname !== '/lang' && (c.req.header('Accept') || '').includes('text/html')) {
    const chosen = getCookie(c, LANG_COOKIE);
    const lang = chosen === 'ja' ? '' : isLang(chosen) ? chosen : pickLang(c.req.header('Accept-Language'));
    if (lang && !/\.[a-z]{2,4}$/.test(url.pathname)) {
      return new Response(null, { status: 302, headers: { Location: localPath(url.pathname + url.search, lang), 'Cache-Control': 'no-store', Vary: 'Accept-Language, Cookie' } });
    }
  }
  await next();
  c.header('X-Content-Type-Options', 'nosniff');
  c.header('Referrer-Policy', 'strict-origin-when-cross-origin');
  c.header('Strict-Transport-Security', 'max-age=31536000');
});

// 言語の切り替え（メニューから）。選んだ言語を 1 年覚え、見ていたページの同じ言語版へ戻す
app.get('/lang', (c) => {
  const set = c.req.query('set') || '';
  const lang: Lang | '' = isLang(set) ? set : '';
  const url = new URL(c.req.url);
  let back = '/';
  try {
    const ref = new URL(c.req.header('Referer') || '');
    if (ref.host === url.host) back = ref.pathname.replace(/^\/+/, '/') + ref.search;
  } catch {
    // Referer が無ければトップへ
  }
  const seg = back.split(/[/?]/)[1];
  if (isLang(seg)) back = back.slice(seg.length + 1) || '/';
  if (!back.startsWith('/')) back = '/' + back;
  return new Response(null, {
    status: 302,
    headers: { Location: lang ? localPath(back, lang) : back, 'Set-Cookie': `${LANG_COOKIE}=${lang || 'ja'}; Path=/; Max-Age=31536000; SameSite=Lax; Secure; HttpOnly`, 'Cache-Control': 'no-store' },
  });
});

app.route(ADMIN_BASE, admin);
app.route('/', site);
app.route('/', member);
app.route('/', seller);

app.notFound((c) => (new URL(c.req.url).pathname.startsWith(ADMIN_BASE) ? c.text('Not Found', 404) : notFound(c)));

app.onError((err, c) => {
  // 詳細はログにだけ出す（画面には内部情報を出さない）
  console.error('unhandled error', err);
  return c.text('Internal Server Error', 500);
});

/**
 * /en/… など言語つきの URL。言語を外した URL としてアプリに渡し、返ってきた HTML を訳してリンクに言語を付ける
 * 公開ページは訳したあとの HTML をキャッシュする（アプリ側の cached() は言語つきのときキャッシュしない）
 */
async function localized(req: Request, env: Bindings, ctx: ExecutionContext, lang: Lang, url: URL): Promise<Response> {
  const inner = new URL(url);
  inner.pathname = url.pathname.slice(lang.length + 1) || '/';
  // 管理画面と、言語の無いファイル（.md・.txt・.xml）は元の URL へ
  if (inner.pathname.startsWith(ADMIN_BASE) || inner.pathname === '/lang' || /\.(md|txt|xml)$/.test(inner.pathname)) return Response.redirect(inner.toString(), 302);
  const raw = url.searchParams.get('i18n') === 'src';
  const key = new Request(url.toString());
  if (req.method === 'GET' && !raw && !url.searchParams.has('q')) {
    const hit = await caches.default.match(key);
    if (hit) return hit;
  }
  const res = await app.fetch(new Request(inner.toString(), req), { ...env, LANG: lang }, ctx);
  const headers = new Headers(res.headers);
  const loc = headers.get('Location');
  if (loc && loc.startsWith('/')) headers.set('Location', localPath(loc, lang));
  if (!(headers.get('Content-Type') || '').includes('text/html')) return new Response(res.body, { status: res.status, headers });
  const html = await localizeHtml(env.DB, lang, cfg(env).siteUrl, await res.text(), !raw);
  headers.delete('Content-Length');
  headers.set('Content-Language', lang);
  if (raw) headers.set('Cache-Control', 'no-store');
  const out = new Response(html, { status: res.status, headers });
  if (req.method === 'GET' && res.status === 200 && (headers.get('Cache-Control') || '').includes('s-maxage')) ctx.waitUntil(caches.default.put(key, out.clone()));
  return out;
}

export default {
  async fetch(req: Request, env: Bindings, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(req.url);
    const seg = url.pathname.split('/')[1];
    if (!isLang(seg) || (url.protocol === 'http:' && url.hostname !== 'localhost')) return app.fetch(req, env, ctx);
    try {
      return await localized(req, env, ctx, seg, url);
    } catch (err) {
      console.error('localize error', err);
      return new Response('Internal Server Error', { status: 500 });
    }
  },
};
