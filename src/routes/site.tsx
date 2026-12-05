// 公開サイトのルート
import { Hono } from 'hono';
import type { AppEnv } from '../env';
import { cfg } from '../env';
import { loadTop } from '../lib/market';
import { NotFoundPage, TopPage } from '../views/site/top';

export const site = new Hono<AppEnv>();

const html = async (node: unknown) => '<!DOCTYPE html>' + String(await node);

// トップ: 全員に同じ内容なのでエッジにキャッシュし、アクセスのたびに D1 を引かない
const TOP_TTL_SEC = 120;
site.get('/', async (c) => {
  const cache = caches.default;
  const key = new Request(new URL('/', c.req.url).toString());
  const hit = await cache.match(key);
  if (hit) return hit;
  const body = await html(<TopPage conf={cfg(c.env)} data={await loadTop(c.env.DB)} />);
  const res = new Response(body, {
    headers: { 'Content-Type': 'text/html; charset=UTF-8', 'Cache-Control': `public, max-age=0, s-maxage=${TOP_TTL_SEC}` },
  });
  c.executionCtx.waitUntil(cache.put(key, res.clone()));
  return res;
});

export const notFound = async (c: { env: AppEnv['Bindings']; req: { url: string } }) =>
  new Response(await html(<NotFoundPage conf={cfg(c.env)} path={new URL(c.req.url).pathname} />), { status: 404, headers: { 'Content-Type': 'text/html; charset=UTF-8', 'Cache-Control': 'no-store' } });
