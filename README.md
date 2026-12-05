# まほろば（mahoroba.page）

Cloudflare Workers 上で動くサービス。静的ファイルは `public/`（Workers Assets）、動的処理は Worker（Hono）、DB は D1、画像は R2（`img.mahoroba.page`）、メールは AWS SES。

- 作業ルールとドキュメント一覧: [CLAUDE.md](CLAUDE.md)
- 初期セットアップ: [docs/インフラ構築手順.md](docs/インフラ構築手順.md)
- 作業の進捗: [STEERING_DASHBOARD.md](STEERING_DASHBOARD.md)
- 管理画面: `/mahoroba_admin`

```bash
npm install
npm run typecheck
npm run dry-run
```
