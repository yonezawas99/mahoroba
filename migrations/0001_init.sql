-- ============================================================
-- 0001_init: 初期スキーマ（管理画面の認証基盤 + 画像）
--   - 日時はすべて ISO 8601 UTC 文字列
--   - 管理ユーザーは npm run hash-password が出力する INSERT 文で投入する
-- ============================================================

CREATE TABLE IF NOT EXISTS admin_users (
  id                    INTEGER PRIMARY KEY AUTOINCREMENT,
  username              TEXT    NOT NULL UNIQUE,
  email                 TEXT    NOT NULL DEFAULT '',
  display_name          TEXT    NOT NULL DEFAULT '',
  password_hash         TEXT    NOT NULL,                      -- pbkdf2-sha256$<iter>$<salt_b64>$<hash_b64>
  is_active             INTEGER NOT NULL DEFAULT 1,
  must_change_password  INTEGER NOT NULL DEFAULT 1,            -- 1: 次回ログイン時に変更を強制
  password_changed_at   TEXT,
  last_login_at         TEXT,
  created_at            TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at            TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE TABLE IF NOT EXISTS admin_sessions (
  id          TEXT    PRIMARY KEY,                             -- Cookie トークンの SHA-256（hex）
  user_id     INTEGER NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
  csrf_token  TEXT    NOT NULL,
  ip          TEXT,
  user_agent  TEXT,
  expires_at  TEXT    NOT NULL,
  created_at  TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_admin_sessions_user    ON admin_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_admin_sessions_expires ON admin_sessions(expires_at);

CREATE TABLE IF NOT EXISTS login_attempts (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  ip          TEXT    NOT NULL,
  username    TEXT    NOT NULL,
  success     INTEGER NOT NULL DEFAULT 0,
  created_at  TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_login_attempts_ip_time ON login_attempts(ip, created_at);
CREATE INDEX IF NOT EXISTS idx_login_attempts_time    ON login_attempts(created_at);

CREATE TABLE IF NOT EXISTS images (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  key           TEXT    NOT NULL UNIQUE,                       -- R2 オブジェクトキー images/YYYY/MM/<random>.<ext>
  mime          TEXT    NOT NULL,
  size          INTEGER NOT NULL DEFAULT 0,
  original_name TEXT    NOT NULL DEFAULT '',
  uploaded_by   INTEGER REFERENCES admin_users(id) ON DELETE SET NULL,
  created_at    TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
