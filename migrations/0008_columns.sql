-- ============================================================
-- 0008_columns: コラム（読みもの）
--   column_authors = 書いた人・確認した人 / columns = 記事
--   - 本文は Markdown で持ち、表示のときに HTML にする（公開ページはエッジにキャッシュされる）
--   - 画像の列（*_key）は R2 キー。先頭が / のものはサイト同梱の静的ファイル
-- ============================================================

CREATE TABLE IF NOT EXISTS column_authors (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  slug        TEXT    NOT NULL UNIQUE,
  name        TEXT    NOT NULL,
  reading     TEXT    NOT NULL DEFAULT '',
  title       TEXT    NOT NULL DEFAULT '',              -- 肩書き
  bio         TEXT    NOT NULL DEFAULT '',              -- 紹介文（空行で段落を分ける）
  avatar_key  TEXT,
  created_at  TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at  TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE TABLE IF NOT EXISTS columns (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  slug          TEXT    NOT NULL UNIQUE,
  title         TEXT    NOT NULL,
  description   TEXT    NOT NULL DEFAULT '',            -- 検索結果・一覧に出す説明文
  category      TEXT    NOT NULL DEFAULT 'guide' CHECK (category IN ('fortune','stone','prayer','charm','guide')),
  kind          TEXT    NOT NULL DEFAULT 'single' CHECK (kind IN ('pillar','single','zukan','interview')),
  cover_key     TEXT,
  cover_alt     TEXT    NOT NULL DEFAULT '',
  lead          TEXT    NOT NULL DEFAULT '',            -- 最初の答え（Markdown）
  body_md       TEXT    NOT NULL DEFAULT '',
  faq           TEXT    NOT NULL DEFAULT '',            -- 「Q. 」「A. 」で始まる行の並び
  author_id     INTEGER NOT NULL REFERENCES column_authors(id) ON DELETE RESTRICT,
  reviewer_id   INTEGER REFERENCES column_authors(id) ON DELETE SET NULL,
  status        TEXT    NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published','private')),
  published_at  TEXT,
  modified_at   TEXT,                                   -- 内容を直した日（公開日と別に表示する）
  created_at    TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at    TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_columns_published ON columns(published_at) WHERE status = 'published';

INSERT INTO column_authors (slug, name, reading, title, bio, avatar_key) VALUES (
  'saeki-yuma',
  '佐伯 悠真',
  'さえき ゆうま',
  'スピリチュアルライター／元雑誌編集者',
  '雑誌編集者として企画・取材・執筆に携わるなかで、占いや神社仏閣、古くから伝わるおまじないなど、目に見えない世界の文化や不思議な魅力に関心を持つ。' || char(10) || char(10) ||
  '現在は、占い・開運・パワーストーン・スピリチュアルにまつわる情報を中心に執筆。「信じる・信じない」だけでは語れない奥深い世界を、歴史や文化、さまざまな視点を交えながら、わかりやすく紹介している。' || char(10) || char(10) ||
  '日常にちょっとした発見や、心が軽くなるきっかけを届けることを大切にしている。',
  '/assets/img/column/author-saeki-yuma.webp'
);
