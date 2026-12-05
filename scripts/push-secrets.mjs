#!/usr/bin/env node
// .env のシークレット項目だけを `wrangler secret bulk` で Worker に一括登録する
//   使い方: npm run secrets
//   - 登録するのは SECRET_KEYS のみ。平文の変数（SITE_URL 等）はダッシュボードで管理する
//   - secret bulk は指定したシークレットを追加・上書きするだけで、他の変数・シークレットは消さない
import { existsSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

const SECRET_KEYS = ['TURNSTILE_SECRET_KEY', 'AWS_SES_ACCESS_KEY_ID', 'AWS_SES_SECRET_ACCESS_KEY'];

const file = new URL('../.env', import.meta.url);
if (!existsSync(file)) {
  console.error('.env がありません。.env.example を参考に作成してください（gitignore 済み）');
  process.exit(1);
}
const vars = Object.fromEntries(
  readFileSync(file, 'utf8')
    .split('\n')
    .filter((l) => l.trim() && !l.trim().startsWith('#') && l.includes('='))
    .map((l) => {
      const i = l.indexOf('=');
      return [l.slice(0, i).trim(), l.slice(i + 1).replace(/\s+#.*$/, '').trim().replace(/^["']|["']$/g, '')];
    })
);
const secrets = Object.fromEntries(SECRET_KEYS.filter((k) => vars[k]).map((k) => [k, vars[k]]));
const missing = SECRET_KEYS.filter((k) => !vars[k]);
if (!Object.keys(secrets).length) {
  console.error('登録するシークレットがありません: ' + SECRET_KEYS.join(', '));
  process.exit(1);
}
if (missing.length) console.warn('未設定（スキップ）: ' + missing.join(', '));

const tmp = new URL('../.secrets.json', import.meta.url);
writeFileSync(tmp, JSON.stringify(secrets), { mode: 0o600 });
try {
  console.log('登録: ' + Object.keys(secrets).join(', '));
  // wrangler の認証情報（CLOUDFLARE_API_TOKEN 等）は .env にあれば引き継ぐ
  const cf = Object.fromEntries(Object.entries(vars).filter(([k]) => k.startsWith('CLOUDFLARE_')));
  const r = spawnSync('npx', ['wrangler', 'secret', 'bulk', tmp.pathname], { stdio: 'inherit', env: { ...process.env, ...cf } });
  process.exitCode = r.status ?? 1;
} finally {
  unlinkSync(tmp);
}
