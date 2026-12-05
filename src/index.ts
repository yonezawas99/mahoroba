// Worker エントリ。public/ にマッチしない URL だけがここに来る（wrangler.jsonc の assets）
import { Hono } from 'hono';
import type { AppEnv } from './env';
import { ADMIN_BASE } from './lib/auth';
import { admin } from './routes/admin';
import { member } from './routes/member';
import { seller } from './routes/seller';
import { notFound, site } from './routes/site';

// strict: false → 末尾スラッシュ有無を同一視
const app = new Hono<AppEnv>({ strict: false });

app.use('*', async (c, next) => {
  const url = new URL(c.req.url);
  if (url.protocol === 'http:' && url.hostname !== 'localhost') {
    url.protocol = 'https:';
    return c.redirect(url.toString(), 301);
  }
  await next();
  c.header('X-Content-Type-Options', 'nosniff');
  c.header('Referrer-Policy', 'strict-origin-when-cross-origin');
  c.header('Strict-Transport-Security', 'max-age=31536000');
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

export default app;
