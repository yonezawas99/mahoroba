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
- [x] `wrangler.jsonc` に D1 の Database ID を記入（2026-12-05 ユーザーが記入）
- [ ] 本番での動作確認（ログインは確認済み。テストメール送信・画像アップロードが残り）結果を受けた修正

## ユーザーが実施（手順は docs/インフラ構築手順.md）

- [x] git init とリモートへの push（2026-12-05）
- [x] D1 `mahoroba` の作成
- [x] R2 `mahoroba-images` の作成と `img.mahoroba.page` の接続（バケットは作成済みだった）
- [x] Workers Builds の接続（Deploy command: `npm run deploy`）
- [x] ドメイン `mahoroba.page` の接続
- [x] Turnstile ウィジェットの作成
- [x] 変数・シークレットの登録
- [x] SES の設定（2026-12-05 ユーザー完了報告）
- [x] 管理ユーザーの投入（`npm run hash-password` → D1 コンソール）
- [ ] 本番での動作確認（ログインは確認済み。テストメール送信・画像アップロードが残り）
- [ ] サービス概要の記載（docs/プロダクト要求定義書.md）

## 未確認（本番でしか確かめられないもの）

- SES の実送信
- R2 カスタムドメインからの画像表示
