// IndexNow（https://www.indexnow.org）: ページの公開・更新・停止を Bing などの検索エンジンへすぐ知らせる
// キーは公開される値（/<キー>.txt で返す）なのでシークレットではない。変えるときは INDEXNOW_KEY を登録する
import type { Bindings } from '../env';
import { cfg } from '../env';

export const DEFAULT_INDEXNOW_KEY = 'a66155b118cca55076af247882900194';
export const indexNowKey = (env: Bindings): string => (env.INDEXNOW_KEY || DEFAULT_INDEXNOW_KEY).trim();

/** URL のパスを送る。公開前（SITE_INDEXABLE ≠ '1'）は送らない。失敗してもページの処理は止めない */
export function pingIndexNow(c: { env: Bindings; executionCtx: { waitUntil(p: Promise<unknown>): void } }, paths: string[]): void {
  const conf = cfg(c.env);
  if (!conf.indexable || !paths.length) return;
  const key = indexNowKey(c.env);
  const host = new URL(conf.siteUrl).host;
  const body = { host, key, keyLocation: `${conf.siteUrl}/${key}.txt`, urlList: [...new Set(paths)].slice(0, 1000).map((p) => conf.siteUrl + p) };
  c.executionCtx.waitUntil(
    fetch('https://api.indexnow.org/indexnow', { method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' }, body: JSON.stringify(body) })
      .then((r) => {
        if (!r.ok && r.status !== 202) console.warn('indexnow', r.status);
      })
      .catch((e) => console.warn('indexnow', e))
  );
}
