-- ============================================================
-- 0002_marketplace: マーケットプレイスの基本テーブル
--   会員 / 出品者 / カテゴリー / 願い / 出品 / 購入希望 / 通報 / お問い合わせ
--   - 日時は ISO 8601 UTC 文字列、金額は整数（円）
--   - 画像の列（*_key）は R2 キー。先頭が / のものはサイト同梱の静的ファイル（サンプル用）
--   - インデックスは一覧・集計で実際に使う絞り込みに限る（書き込み課金を増やさない）
-- ============================================================

CREATE TABLE IF NOT EXISTS users (
  id                 INTEGER PRIMARY KEY AUTOINCREMENT,
  email              TEXT    NOT NULL UNIQUE,
  password_hash      TEXT    NOT NULL,
  display_name       TEXT    NOT NULL DEFAULT '',
  status             TEXT    NOT NULL DEFAULT 'active' CHECK (status IN ('active','suspended')),
  email_verified_at  TEXT,
  created_at         TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at         TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

-- 出品者プロフィール。user_id が NULL のものは運営が作成したもの（サンプル・代理登録）
CREATE TABLE IF NOT EXISTS sellers (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id         INTEGER UNIQUE REFERENCES users(id) ON DELETE SET NULL,
  name            TEXT    NOT NULL,
  reading         TEXT    NOT NULL DEFAULT '',              -- 読みがな
  specialty       TEXT    NOT NULL DEFAULT '',              -- 専門分野（表示用の短い文）
  bio             TEXT    NOT NULL DEFAULT '',
  avatar_key      TEXT,
  status          TEXT    NOT NULL DEFAULT 'active' CHECK (status IN ('active','suspended')),
  is_featured     INTEGER NOT NULL DEFAULT 0,               -- トップ「注目の出品者」
  featured_order  INTEGER NOT NULL DEFAULT 0,
  is_demo         INTEGER NOT NULL DEFAULT 0,               -- サンプルデータ（公開前に削除する）
  created_at      TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at      TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_sellers_featured ON sellers(featured_order) WHERE is_featured = 1 AND status = 'active';

CREATE TABLE IF NOT EXISTS categories (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  parent_id   INTEGER REFERENCES categories(id) ON DELETE RESTRICT,   -- NULL = 大カテゴリー
  slug        TEXT    NOT NULL UNIQUE,
  name        TEXT    NOT NULL,
  description TEXT    NOT NULL DEFAULT '',
  image_key   TEXT,
  sort_order  INTEGER NOT NULL DEFAULT 0,
  is_active   INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS wishes (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  slug        TEXT    NOT NULL UNIQUE,
  name        TEXT    NOT NULL,
  icon        TEXT    NOT NULL DEFAULT 'heart',             -- アイコン名（src/lib/market.ts の WISH_ICONS）
  image_key   TEXT,
  sort_order  INTEGER NOT NULL DEFAULT 0,
  is_active   INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS listings (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  seller_id       INTEGER NOT NULL REFERENCES sellers(id) ON DELETE RESTRICT,
  category_id     INTEGER NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
  type            TEXT    NOT NULL CHECK (type IN ('goods','delivery','session')),
  title           TEXT    NOT NULL,
  description     TEXT    NOT NULL DEFAULT '',
  price           INTEGER NOT NULL DEFAULT 0,
  image_key       TEXT,                                     -- 一覧用の代表画像
  details         TEXT    NOT NULL DEFAULT '{}',            -- 形式ごとの項目（JSON）
  notes           TEXT    NOT NULL DEFAULT '',              -- 注意事項
  status          TEXT    NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','pending','published','paused','rejected','suspended')),
  review_note     TEXT    NOT NULL DEFAULT '',              -- 差し戻し・公開停止の理由（運営が記入）
  is_featured     INTEGER NOT NULL DEFAULT 0,               -- トップ「おすすめ」
  featured_order  INTEGER NOT NULL DEFAULT 0,
  is_demo         INTEGER NOT NULL DEFAULT 0,
  published_at    TEXT,
  created_at      TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at      TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_listings_status_pub ON listings(status, published_at DESC);
CREATE INDEX IF NOT EXISTS idx_listings_category   ON listings(category_id, status, published_at DESC);
CREATE INDEX IF NOT EXISTS idx_listings_seller     ON listings(seller_id);
CREATE INDEX IF NOT EXISTS idx_listings_featured   ON listings(featured_order) WHERE is_featured = 1 AND status = 'published';

CREATE TABLE IF NOT EXISTS listing_images (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  listing_id  INTEGER NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
  key         TEXT    NOT NULL,
  sort_order  INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_listing_images_listing ON listing_images(listing_id, sort_order);

CREATE TABLE IF NOT EXISTS listing_wishes (
  listing_id  INTEGER NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
  wish_id     INTEGER NOT NULL REFERENCES wishes(id) ON DELETE CASCADE,
  PRIMARY KEY (listing_id, wish_id)
);
CREATE INDEX IF NOT EXISTS idx_listing_wishes_wish ON listing_wishes(wish_id);

-- 購入希望（決済導入前の暫定。正式な注文ではない）
CREATE TABLE IF NOT EXISTS purchase_requests (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  listing_id      INTEGER NOT NULL REFERENCES listings(id) ON DELETE RESTRICT,
  buyer_id        INTEGER NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  seller_id       INTEGER NOT NULL REFERENCES sellers(id) ON DELETE RESTRICT,
  message         TEXT    NOT NULL DEFAULT '',
  status          TEXT    NOT NULL DEFAULT 'requested' CHECK (status IN ('requested','accepted','in_progress','delivered','completed','declined','cancelled')),
  payment_status  TEXT    NOT NULL DEFAULT 'none',          -- 決済導入後に使う
  created_at      TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at      TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_requests_buyer  ON purchase_requests(buyer_id, id DESC);
CREATE INDEX IF NOT EXISTS idx_requests_seller ON purchase_requests(seller_id, id DESC);
CREATE INDEX IF NOT EXISTS idx_requests_status ON purchase_requests(status, id DESC);

CREATE TABLE IF NOT EXISTS reports (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  reporter_id  INTEGER REFERENCES users(id) ON DELETE SET NULL,
  target_type  TEXT    NOT NULL CHECK (target_type IN ('listing','seller','user','message')),
  target_id    INTEGER NOT NULL,
  reason       TEXT    NOT NULL DEFAULT '',
  detail       TEXT    NOT NULL DEFAULT '',
  status       TEXT    NOT NULL DEFAULT 'open' CHECK (status IN ('open','in_progress','closed')),
  admin_note   TEXT    NOT NULL DEFAULT '',
  created_at   TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at   TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_reports_status ON reports(status, id DESC);

CREATE TABLE IF NOT EXISTS contacts (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  name        TEXT    NOT NULL DEFAULT '',
  email       TEXT    NOT NULL DEFAULT '',
  subject     TEXT    NOT NULL DEFAULT '',
  body        TEXT    NOT NULL DEFAULT '',
  status      TEXT    NOT NULL DEFAULT 'open' CHECK (status IN ('open','in_progress','closed')),
  admin_note  TEXT    NOT NULL DEFAULT '',
  created_at  TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at  TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_contacts_status ON contacts(status, id DESC);
