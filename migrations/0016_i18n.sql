-- 多言語対応。訳文は「日本語の文のハッシュ」ごとに持つ（src/lib/i18n.ts の srcHash）
-- 日本語の文が変わるとハッシュも変わり、訳し直すまでその文だけ日本語で出る
CREATE TABLE translations (
  lang TEXT    NOT NULL,
  src  INTEGER NOT NULL,
  text TEXT    NOT NULL,
  PRIMARY KEY (lang, src)
) WITHOUT ROWID;

-- 会員の言語（登録・ログインしたときの表示言語。'' = 日本語）。通知メールの言語に使う
ALTER TABLE users ADD COLUMN lang TEXT NOT NULL DEFAULT '';
