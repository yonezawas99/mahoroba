-- 0014_persona_bio_note: 占い師 8 名の自己紹介の末尾から、運営代行の注記を外す（運営代行の説明は /safety と /faq に掲載）
UPDATE sellers
   SET bio = rtrim(replace(bio, '※運営が代行している出品者です。プロフィールには世界観の設定を含みます。', ''), char(10)),
       updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')
 WHERE is_managed = 1 AND bio LIKE '%※運営が代行している出品者です。%';
