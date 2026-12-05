# 運営代行出品者と下層ページ — 設計

- データ: `migrations/0004_managed_sellers.sql`（`is_managed`・`theme`・お気に入り・会員セッション・トークン・要望、出品者 15 名 + 出品 30 件）
- 画像: Codex が出品者ごとの作風で 52 枚生成（`tmp/gen2/brief-*.txt`）。Claude は確認と WebP 変換のみ
- 公開: `src/routes/site.tsx`（一覧・詳細・出品者・固定ページ。キャッシュ）/ `src/routes/member.tsx`（会員・購入希望・お問い合わせ・通報）
- 管理: 出品者の運営代行と色、購入希望の対応、要望（`/wants`）
- 方針: 運営代行であることはサイト上に書く。評価・実績は付けない（`docs/運営・安全方針.md` 6 章）
- 詳細: `docs/技術仕様書.md` 2.4・2.5、`docs/機能設計書.md` 2 章・7 章
