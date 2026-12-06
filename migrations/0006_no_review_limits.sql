-- ============================================================
-- 0006_no_review_limits: 出品の事前審査をやめ、出品の制限を出品者ごとに持つ
--   - 会員の出品はすぐ公開する。問題のある出品は運営が公開停止にする
--   - 大量出品への対策として、出品数の上限・1 日あたりの上限・新規出品の停止を出品者ごとに設定する
-- ============================================================

ALTER TABLE sellers ADD COLUMN listing_limit INTEGER NOT NULL DEFAULT 50;        -- 出品数の上限（下書きを含む）
ALTER TABLE sellers ADD COLUMN daily_limit INTEGER NOT NULL DEFAULT 10;          -- 24 時間に新しく作れる件数
ALTER TABLE sellers ADD COLUMN listing_blocked INTEGER NOT NULL DEFAULT 0;       -- 1 = 新しい出品を止める
ALTER TABLE sellers ADD COLUMN listing_blocked_reason TEXT NOT NULL DEFAULT '';

-- 審査待ちだった出品は公開し、差し戻しは下書きに戻す（どちらの状態も今後は使わない）
UPDATE listings SET status = 'published', published_at = COALESCE(published_at, strftime('%Y-%m-%dT%H:%M:%fZ','now')) WHERE status = 'pending';
UPDATE listings SET status = 'draft' WHERE status = 'rejected';

-- 出品者ごとの新着件数（1 日あたりの上限の確認用）
CREATE INDEX IF NOT EXISTS idx_listings_seller_created ON listings(seller_id, created_at);
