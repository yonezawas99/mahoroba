# 初期構築 — タスクリスト

## Claude が実施

- [x] ドキュメント一式（CLAUDE.md / AGENTS.md / README.md / docs 7 種 / STEERING_DASHBOARD.md / .steering）
- [x] `.gitignore` / `.env.example` / `package.json` / `tsconfig.json` / `wrangler.jsonc`
- [x] D1 マイグレーション `0001_init.sql`（admin_users / admin_sessions / login_attempts / images）
- [x] Worker 土台（`src/index.ts` / `src/env.ts`）
- [x] 管理画面: ログイン（Turnstile）/ ログアウト / パスワード変更 / ダッシュボード
- [x] 画像のアップロード・一覧・削除（R2）
- [x] SES 送信とテストメール
- [x] スクリプト: `hash-password` / `push-secrets`
- [x] 確認: typecheck / dry-run / ローカルでの一通りの動作（ログイン・ロック・CSRF・パスワード変更・画像・ログアウト）
- [ ] `wrangler.jsonc` に D1 の Database ID を記入（ユーザーから ID を受け取り次第）
- [ ] 本番での動作確認結果を受けた修正

## ユーザーが実施（手順は docs/インフラ構築手順.md）

- [x] git init とリモートへの push（2026-12-05）
- [ ] D1 `mahoroba` の作成（Database ID を Claude に伝える）
- [ ] R2 `mahoroba-images` の作成と `img.mahoroba.page` の接続
- [ ] Workers Builds の接続（Deploy command: `npm run deploy`）
- [ ] ドメイン `mahoroba.page` の接続
- [ ] Turnstile ウィジェットの作成
- [ ] 変数・シークレットの登録
- [ ] SES のドメイン検証・サンドボックス解除・IAM キー発行
- [ ] 管理ユーザーの投入（`npm run hash-password` → D1 コンソール）
- [ ] 本番での動作確認
- [ ] サービス概要の記載（docs/プロダクト要求定義書.md）

## 未確認（本番でしか確かめられないもの）

- 本物の Turnstile キーでのログイン（ローカルはテスト用キーで確認）
- SES の実送信
- R2 カスタムドメインからの画像表示
