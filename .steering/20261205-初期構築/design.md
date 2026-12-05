# 初期構築 — 設計

詳細は `docs/機能設計書.md` と `docs/技術仕様書.md`。ここには判断の要点だけを書く。

| 項目 | 決定 | 理由 |
|---|---|---|
| フレームワーク | Hono + hono/jsx | 軽量。既存プロジェクト（game-creators / 1to1live）と同じ |
| 環境 | production のみ | 指定なし。必要になったら STG を足す |
| 変数管理 | `keep_vars: true` + `vars` なし + 既定値は `src/env.ts` | ダッシュボードの値を正とし、デプロイで消さない・上書きしない |
| シークレット登録 | ダッシュボード、または `wrangler secret bulk` | bulk は他の変数に触れない |
| セッション | D1 保存・12 時間・延長なし | KV 等を足さない。アクセスごとの書き込みを避ける |
| パスワード | PBKDF2-SHA256 100,000 回 | Workers の WebCrypto で使える上限 |
| 管理ユーザー投入 | `npm run hash-password` が INSERT 文を出力 | 「D1 に SQL で入れる」という指定 |
| 画像配信 | R2 カスタムドメイン直配信 | Worker の実行回数とエグレスが掛からない |
| メール | SES v2 + aws4fetch | SDK を入れずバンドルを小さく保つ |
| ドメイン設定 | `routes` はコメントアウトで用意 | ゾーン追加前にデプロイが失敗しないようにする |
| 公開前の検索避け | `robots.txt` で全体 Disallow、トップは noindex | 準備中ページを載せないため |
