-- ============================================================
-- 0005_messages_moderation: メッセージ・通知・お知らせ・利用停止の記録・操作履歴
--   - メッセージは「購入希望ごとのやり取り」と「運営との個別のやり取り」の 2 種類
--   - 会員の利用停止は理由と日時を残す。退会は行を消さず個人情報を消して残す（購入希望の記録を保つ）
-- ============================================================

-- 会員: 利用停止の理由・運営メモ・最終ログイン・メール通知の希望・退会日時
ALTER TABLE users ADD COLUMN suspended_reason TEXT NOT NULL DEFAULT '';
ALTER TABLE users ADD COLUMN suspended_at TEXT;
ALTER TABLE users ADD COLUMN admin_note TEXT NOT NULL DEFAULT '';
ALTER TABLE users ADD COLUMN last_login_at TEXT;
ALTER TABLE users ADD COLUMN mail_notify INTEGER NOT NULL DEFAULT 1;
ALTER TABLE users ADD COLUMN deleted_at TEXT;

-- 出品者: 利用停止の理由・運営メモ
ALTER TABLE sellers ADD COLUMN suspended_reason TEXT NOT NULL DEFAULT '';
ALTER TABLE sellers ADD COLUMN admin_note TEXT NOT NULL DEFAULT '';

-- メッセージ
--   request_id あり … 購入希望のやり取り（購入希望者 ⇔ 出品者。運営も書き込める）
--   request_id なし … 運営との個別のやり取り（user_id がその会員）
CREATE TABLE IF NOT EXISTS messages (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  request_id      INTEGER REFERENCES purchase_requests(id) ON DELETE CASCADE,
  user_id         INTEGER REFERENCES users(id) ON DELETE CASCADE,
  sender          TEXT    NOT NULL CHECK (sender IN ('buyer','seller','admin','user')),
  author_user_id  INTEGER REFERENCES users(id) ON DELETE SET NULL,        -- 会員が書いたとき
  author_admin_id INTEGER REFERENCES admin_users(id) ON DELETE SET NULL,  -- 運営が書いたとき（代行を含む）
  body            TEXT    NOT NULL,
  created_at      TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_messages_request ON messages(request_id, id) WHERE request_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_messages_user    ON messages(user_id, id)    WHERE user_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_messages_author  ON messages(author_user_id, created_at) WHERE author_user_id IS NOT NULL;

-- 通知（会員ごと）
CREATE TABLE IF NOT EXISTS notifications (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  kind        TEXT    NOT NULL DEFAULT 'info',     -- message / request / review / admin / info
  title       TEXT    NOT NULL,
  body        TEXT    NOT NULL DEFAULT '',
  link        TEXT    NOT NULL DEFAULT '',          -- サイト内のパス
  read_at     TEXT,
  created_at  TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id, id DESC);

-- お知らせ（運営から全会員、または出品者全員へ）
CREATE TABLE IF NOT EXISTS announcements (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  title         TEXT    NOT NULL,
  body          TEXT    NOT NULL DEFAULT '',
  audience      TEXT    NOT NULL DEFAULT 'all' CHECK (audience IN ('all','sellers')),
  is_published  INTEGER NOT NULL DEFAULT 1,
  created_by    INTEGER REFERENCES admin_users(id) ON DELETE SET NULL,
  created_at    TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at    TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

-- 管理画面の操作履歴（利用停止・審査・メッセージ送信など）
CREATE TABLE IF NOT EXISTS admin_logs (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  admin_id     INTEGER REFERENCES admin_users(id) ON DELETE SET NULL,
  action       TEXT    NOT NULL,
  target_type  TEXT    NOT NULL DEFAULT '',
  target_id    INTEGER,
  detail       TEXT    NOT NULL DEFAULT '',
  created_at   TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_admin_logs_target ON admin_logs(target_type, target_id, id DESC);

-- 集計・一覧用
CREATE INDEX IF NOT EXISTS idx_favorites_listing ON favorites(listing_id);
CREATE INDEX IF NOT EXISTS idx_reports_target    ON reports(target_type, target_id);

-- 運営あてのメッセージに未返信のものがある会員（管理画面の件数表示用。該当する行だけの小さな索引）
ALTER TABLE users ADD COLUMN support_pending INTEGER NOT NULL DEFAULT 0;
CREATE INDEX IF NOT EXISTS idx_users_support_pending ON users(id) WHERE support_pending = 1;
