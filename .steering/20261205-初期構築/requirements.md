# 初期構築 — 要件

## 目的

新サービス「まほろば」（mahoroba.page）の土台を作る。サービス概要は未確定のため、概要に依存しない部分を先に整える。

## 要件

1. ドキュメント構成を `claude_oshivo_sales_plan` に揃える（CLAUDE.md / AGENTS.md / docs 6 種 / .steering / STEERING_DASHBOARD.md）
2. Cloudflare Workers で動く構成にする。静的ファイルは `public/` から配信する
3. D1 を使い、規模が大きくなってもコストが最小になる設計にする
4. 画像は R2 に保存し、カスタムドメインから配信する
5. 管理画面 `/mahoroba_admin`: Turnstile 付きログイン、パスワード変更（12 文字以上の厳格なポリシー）。管理ユーザーは SQL で投入する
6. SQL インジェクションなどへの対策を入れる
7. 変数の登録・デプロイでシークレット以外の変数が消えないようにする
8. メールを AWS SES で送れるようにする
9. `.gitignore` と `.env.example` を用意する
10. ローカル実行は不要。git 操作は初回 push までユーザー、以降は Claude が修正のたびに push まで行う（2026-12-05 変更）

## 対象外

- 公開側の機能（サービス概要の確定後）
