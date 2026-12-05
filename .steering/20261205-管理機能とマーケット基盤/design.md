# 管理機能とマーケット基盤 — 設計

- スキーマ: `migrations/0002_marketplace.sql`（users / sellers / categories / wishes / listings / listing_images / listing_wishes / purchase_requests / reports / contacts）
- 初期データ: `migrations/0003_seed.sql`（カテゴリー 4 + 32、願い 8、サンプル出品者 5・出品 10）
- 管理ルート: `src/routes/admin.tsx` + `src/routes/admin/{listings,sellers,users,taxonomy,inbox,common}.tsx`、ビューは `src/views/admin.tsx`
- 一覧は keyset ページング（30 件）。検索は LIKE をエスケープして bind
- 審査: 状態の変更で行う。差し戻し・公開停止は運営メモ必須
- 詳細は `docs/機能設計書.md` §2、`docs/技術仕様書.md` §2
