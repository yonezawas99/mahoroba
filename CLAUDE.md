# CLAUDE.md — まほろば（mahoroba.page）

Claude Code がプロジェクト全体を通じて参照するインデックス。作業前に必ず読むこと。

まほろばは、占い・祈祷・ヒーリング・天然石・お守りなどスピリチュアル分野に特化した CtoC マーケットプレイス。コンセプトは「あなたの願いが、見つかる場所。」

---

## 最重要制約

- **修正のたびに Claude が `git add` → `commit` → `push origin main` まで実施する**（2026-12-05 方針変更）。push で Workers Builds がデプロイする。force push・ブランチ削除・履歴の書き換えはしない
- **D1 へのクエリは必ずプレースホルダ（`?`）+ `bind()` を使う**。文字列連結で SQL を組み立てない。動的な ORDER BY / LIMIT はホワイトリスト定数のみ
- **`wrangler.jsonc` から `keep_vars: true` を外さない。`vars` を書かない**（ダッシュボードで登録した変数がデプロイで消える・上書きされる）。既定値は `src/env.ts` の `cfg()` に置く
- **シークレットの実値をリポジトリに書かない**。`.env*` は gitignore 済み。登録先は Cloudflare ダッシュボード（シークレットは `npm run secrets` でも可）
- **管理画面パスは `/mahoroba_admin` 固定**。管理ログインは Turnstile 必須。未設定時はログイン不可のままにする（迂回経路を作らない）
- **パスワードポリシーを緩めない**（12 文字以上・英大小・数字・記号ほか。`src/lib/password.ts`）
- **コスト最優先**。Workers + Workers Assets + D1 + R2 のみ。KV / Durable Objects / Queues / Workers AI は追加前に要相談。画像は R2 カスタムドメイン（`img.mahoroba.page`）から直配信し Worker を通さない
- **初期開発では決済を実装しない**。購入希望は購入意思の仮登録で、代金の授受は行わない。申込ボタン・申込画面にその旨を必ず表示する。決済は後から足せる独立モジュールにする
- **効果保証や不安をあおる表現をサイトの文言・ダミーデータに入れない**（`docs/運営・安全方針.md`）
- **デザインは `docs/デザインガイドライン.md` に従う**（世界観の領域はダーク、探す領域はライト。スマートフォン最優先）
- **ページの URL は `docs/サイト構成.md` の表を正とする**。新しいページを足すときは先に表を更新する
- **確認・審査していない情報を「認証済み」「実績」として表示しない**。ダミーのレビューも置かない
- **デザインの分担**: 画像生成・CSS・アイコンは Codex（`codex exec`）が作り、Claude は構造（HTML）・ロジック・DB・ドキュメントと、デザインの監修（指示・確認・差し戻し）を担当する。Claude 自身は画像を作らない
- **運営会社は株式会社MELD**（代表者・所在地は `src/views/site/pages.tsx` の定数。出典 https://meld.co.jp/terms-of-use）。運営代行の出品者（`sellers.is_managed = 1`）は残して運用し、購入希望には運営が対応する。運営が代行していることはサイト上で隠さない。評価・レビュー・実績の表示は入れない（`docs/運営・安全方針.md` 6 章）
- **内容・画像が仮の出品は `is_demo = 1`**。実物のある商品は、購入希望に応じる前に実物の写真へ差し替えて印を外す
- **公開ページ（トップ・一覧・詳細・出品者・固定ページ）は全員に同じ HTML を返してキャッシュする**。ログイン状態で変わる表示を入れない。会員まわりは `src/routes/member.tsx`（`no-store`）に置く
- **出品者メニューのクエリは必ず自分の出品者 id で絞る**（`WHERE seller_id = ?`）。会員の出品は事前審査なしですぐ公開する（2026-12-06 方針変更）。問題のある出品は運営が公開停止にし、大量出品は出品者ごとの上限（`sellers.listing_limit` / `daily_limit`）と新規出品の停止（`listing_blocked`）で止める
- **会員の利用停止・出品者の利用停止は理由を必須にし、`logAdmin()` で操作履歴に残す**。会員への連絡は `notify()`（通知 + メール）を使う
- **多言語（10 言語）は `docs/多言語対応.md` に従う**。自動翻訳は入れない。コラム・運営の出品は、ユーザーから翻訳を頼まれたときに `scripts/i18n.mjs` で未訳の文だけを訳す（同時に複数を走らせない）。物販は海外へ配送しないため、日本語以外のページには出さない
- **`public/` に非公開情報を置かない**（docs・SQL・.env）。`public/` は全て公開される
- **ローカル実行は前提にしない**。確認は `npm run typecheck` と `npm run dry-run`、動作は本番（Workers Builds のデプロイ）で見る
- **回答は簡潔に**。「作業の概要 / ユーザーが実施すること / 次のタスク」を短く書く。長い注意書きは書かない

---

## ドキュメント一覧

| ドキュメント | 内容 |
|---|---|
| [プロダクト要求定義書](docs/プロダクト要求定義書.md) | サービス概要・ターゲット・カテゴリー・出品形式・スコープ・未確定事項 |
| [機能設計書](docs/機能設計書.md) | 管理画面・認証・画像・メールの設計、公開側（会員・出品・検索・問い合わせ・購入希望）の方針 |
| [技術仕様書](docs/技術仕様書.md) | 構成・D1 スキーマ・環境変数・R2 キー規約・セキュリティ仕様・コスト方針・技術選定・データモデル（予定） |
| [サイト構成](docs/サイト構成.md) | サイトマップと URL・ナビゲーション・ページ別の構成・制作の順番（Phase 1〜4）・配信方法 |
| [デザインガイドライン](docs/デザインガイドライン.md) | 方向性・カラー・ロゴとコピー・フォント・UI の基本・商品カード・共通コンポーネント |
| [多言語対応](docs/多言語対応.md) | 言語と URL・訳文の持ち方・物販の扱い・翻訳の手順 |
| [画像の出典](docs/画像の出典.md) | 占い師の出品画像で使った著作権フリー素材の取得元とライセンス |
| [商品ラインナップ調査](docs/商品ラインナップ調査.md) | ココナラ・メルカリ・Yahoo!オークションの調査結果と、まほろばのカテゴリー・出品への反映 |
| [コラム設計](docs/コラム設計.md) | コラムの方針・テーマ・記事の型・URL・管理画面・運用（実装済み。1 本目を公開） |
| [運営・安全方針](docs/運営・安全方針.md) | 出品ルール・審査・通報・公開停止・公開前に必要なもの |
| [インフラ構築手順](docs/インフラ構築手順.md) | Cloudflare（Worker / D1 / R2 / Turnstile / ドメイン）・SES・管理ユーザー投入の手順 |
| [リポジトリ構造定義](docs/リポジトリ構造定義.md) | ディレクトリ構成・`.steering/` の使い方 |
| [開発ガイドライン](docs/開発ガイドライン.md) | コーディングルール・セキュリティルール・禁止事項 |
| [用語定義](docs/用語定義.md) | プロジェクト内で使う用語の定義 |

---

## 作業状況の確認

`STEERING_DASHBOARD.md` で全 `.steering/` 作業の進捗を一覧している。
新規作業を始める前・再開する際は必ず確認すること。

---

## 作業単位ドキュメント

`.steering/[YYYYMMDD]-[開発タイトル]/` に各作業の要件・設計・タスクリストを配置する。

```
.steering/
└── 20261205-初期構築/
    ├── requirements.md
    ├── design.md
    └── tasklist.md
```

作業完了後は `STEERING_DASHBOARD.md` の状態を更新する。

---

## クイックリファレンス

### 環境（production のみ）

| 項目 | 値 |
|---|---|
| Worker | `mahoroba` |
| サイト | https://mahoroba.page |
| 管理画面 | https://mahoroba.page/mahoroba_admin |
| D1 | `mahoroba`（バインディング `DB`） |
| R2 | `mahoroba-images`（バインディング `IMAGES`）→ https://img.mahoroba.page |
| デプロイ | git push → Workers Builds（`npm run deploy` = マイグレーション適用 + deploy） |

### 技術スタック

Cloudflare Workers + Hono（TypeScript, hono/jsx SSR）/ Workers Assets（`public/`）/ D1 / R2 / Turnstile / AWS SES（aws4fetch）

### 主要パス

| 内容 | パス |
|---|---|
| Worker エントリ | `src/index.ts` |
| 型・設定の既定値 | `src/env.ts` |
| 公開ルート / ビュー | `src/routes/site.tsx`（探す・固定ページ）・`src/routes/member.tsx`（会員・購入希望・お問い合わせ）・`src/routes/seller.tsx`（出品者メニュー・メッセージ・通知）/ `src/views/site/*.tsx`（共通コンポーネントは `parts.tsx`） |
| 会員セッション・トークン | `src/lib/member.ts` |
| コラム | `src/lib/column.ts`（Markdown の変換・クエリ）/ `src/views/site/column.tsx` / `src/routes/admin/columns.tsx` / 挿絵は `public/assets/img/column/` |
| 多言語 | `src/lib/i18n.ts`（文の区切り・置き換え）/ `src/index.ts`（`/en/…` の受け口・言語の判定・`/lang`）/ `scripts/i18n.mjs` |
| 通知・操作履歴 / メッセージ | `src/lib/notify.ts`（`notify()`・`logAdmin()`）/ `src/lib/messages.ts` |
| マーケットの定数・クエリ | `src/lib/market.ts` |
| 管理ルート / ビュー | `src/routes/admin.tsx`・`src/routes/admin/*.tsx` / `src/views/admin.tsx` |
| スタイル・アイコン・画像 | `public/assets/site.css`・`admin.css`・`admin.js` / `public/assets/img/`（出品のサンプル画像は `img/market/`） |
| デザイン案 | `docs/design/top-reference.png` |
| 認証・セッション・パスワード | `src/lib/auth.ts` / `session.ts` / `password.ts` |
| Turnstile / SES / 画像 | `src/lib/turnstile.ts` / `ses.ts` / `images.ts` |
| D1 マイグレーション | `migrations/*.sql` |
| 静的配信 | `public/` |

### よく使うコマンド

```bash
npm install
npm run typecheck                        # tsc --noEmit
npm run dry-run                          # wrangler deploy --dry-run（バンドル確認）
npm run hash-password -- '<password>' [username] [email]   # 管理ユーザー投入用の INSERT 文を出力
npm run secrets                          # .env のシークレットを Worker に登録（他の変数は消えない）
codex exec -s workspace-write -C /opt/app/mahoroba -i docs/design/top-reference.png - < 指示.txt   # デザイン（CSS・画像）を Codex に依頼
```
