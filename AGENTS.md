# AGENTS.md

このプロジェクトの作業指示は `CLAUDE.md` に集約されている。
作業を開始する前に必ず `CLAUDE.md` を読み込み、そこに記載された制約・手順・参照ドキュメント一覧に従うこと。

`CLAUDE.md` は Claude Code 向けに書かれているが、内容（最重要制約・ドキュメント一覧・作業状況の確認方法・コマンドなど）はエージェントの種類によらず共通の指示として扱う。

特に以下は全エージェント共通の禁止事項:

- force push、ブランチ削除、履歴の書き換え（`main` への commit / push は修正のたびに行う）
- SQL の文字列連結（必ず `prepare().bind()` を使う）
- `wrangler.jsonc` の `keep_vars: true` の削除、`vars` の追加
- シークレット実値のコミット、`public/` への非公開情報の配置
- KV / Durable Objects / Queues 等の追加（コスト最優先。必要なら要相談）
- パスワードポリシーの緩和、管理ログインの Turnstile を外すこと
