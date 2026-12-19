-- ============================================================
-- 0013_persona_goods: 占い師 8 名の物の商品 10 件（受注制作）と「注目の出品者」への掲載
--   内容・画像は仮（is_demo = 1）。注目の出品者はトップに 16 名まで表示する（src/lib/market.ts）
-- ============================================================

INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = 'トゥム・エル' AND is_demo = 1), (SELECT id FROM categories WHERE slug = 'omamori'), 'goods', '北の風の守り袋　針葉樹の葉と木の実', '麻の小さな袋に、乾かした針葉樹の葉と木の実を入れて結ぶ。飾りはない。

迷ったら握る。森の匂いがしたら、息をひとつ吐く。それだけの品だ。

・大きさ　約 5 × 7cm
・麻紐つき
・短い言葉を書いた紙を 1 枚入れる', 2200, '/assets/img/market/tumuel-bag.webp', '{"stock": "受注制作（ご注文後にお作りします）", "condition": "新品", "shipping_method": "追跡つきの郵便", "shipping_fee": "全国一律 370 円", "ship_days": "10 日以内"}', '受注制作のため、色や形が少しずつ異なります。効果や効能をうたう商品ではありません。画像はイメージです。実物の写真は、お申し込みのあとにメッセージでお送りします。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-5 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '北の風の守り袋　針葉樹の葉と木の実' AND is_demo = 1), '/assets/img/market/tumuel-bag.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '北の風の守り袋　針葉樹の葉と木の実' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'luck'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '北の風の守り袋　針葉樹の葉と木の実' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'future'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '神之御影' AND is_demo = 1), (SELECT id FROM categories WHERE slug = 'gofu'), 'goods', '御影の手書き護符　お願いごとをひとつ', 'お寄せいただいたお願いごとに合わせ、御影が和紙に一枚ずつ筆でしたためます。

・大きさ　約 6 × 15cm（和紙の包みつき）
・お納めの仕方を記した紙を添えます

神社・寺院で授与されるお札ではございません。お手もとに置く書としてお受け取りくださいませ。', 3300, '/assets/img/market/mikage-fuda.webp', '{"stock": "受注制作（ご注文後にお作りします）", "condition": "新品", "shipping_method": "追跡つきの郵便", "shipping_fee": "全国一律 370 円", "ship_days": "10 日以内"}', '受注制作のため、色や形が少しずつ異なります。効果や効能をうたう商品ではありません。画像はイメージです。実物の写真は、お申し込みのあとにメッセージでお送りします。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-36 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '御影の手書き護符　お願いごとをひとつ' AND is_demo = 1), '/assets/img/market/mikage-fuda.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '御影の手書き護符　お願いごとをひとつ' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'luck'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '御影の手書き護符　お願いごとをひとつ' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'enmusubi'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = 'セレネ' AND is_demo = 1), (SELECT id FROM categories WHERE slug = 'handmade'), 'goods', '新月の願い紙と黒い蝋燭のセット', '新月の夜、ご自分の手で願いを植えるための道具よ。

・黒い蝋燭　2 本
・願いを書く紙　3 枚
・わたくしからの手順書　1 枚

紙は燃やさず、引き出しの奥にしまってちょうだい。火を使うあいだは、そばを離れないこと。約束よ。', 2800, '/assets/img/market/selene-set.webp', '{"stock": "受注制作（ご注文後にお作りします）", "condition": "新品", "shipping_method": "追跡つきの郵便", "shipping_fee": "全国一律 370 円", "ship_days": "7 日以内"}', '受注制作のため、色や形が少しずつ異なります。効果や効能をうたう商品ではありません。画像はイメージです。実物の写真は、お申し込みのあとにメッセージでお送りします。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-67 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '新月の願い紙と黒い蝋燭のセット' AND is_demo = 1), '/assets/img/market/selene-set.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '新月の願い紙と黒い蝋燭のセット' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'love'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '新月の願い紙と黒い蝋燭のセット' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'enmusubi'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '星海セイラン' AND is_demo = 1), (SELECT id FROM categories WHERE slug = 'sazare'), 'goods', '星のかけらの小瓶　さざれ石', '小さな瓶に、ラピスラズリと水晶のさざれ石を詰めました。傾けると、しゃらしゃら鳴ります。

・瓶の高さ　約 5cm
・あなたの名前で受信したひとことカードつき

隕石は入っていません。よく聞かれるので、先に送信しておきます。', 2400, '/assets/img/market/seiran-bottle.webp', '{"stock": "受注制作（ご注文後にお作りします）", "condition": "新品", "shipping_method": "追跡つきの郵便", "shipping_fee": "全国一律 370 円", "ship_days": "7 日以内"}', '受注制作のため、色や形が少しずつ異なります。効果や効能をうたう商品ではありません。画像はイメージです。実物の写真は、お申し込みのあとにメッセージでお送りします。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-98 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '星のかけらの小瓶　さざれ石' AND is_demo = 1), '/assets/img/market/seiran-bottle.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '星のかけらの小瓶　さざれ石' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'healing'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '星のかけらの小瓶　さざれ石' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'future'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '星海セイラン' AND is_demo = 1), (SELECT id FROM categories WHERE slug = 'handmade'), 'goods', '星図のしおり　3 枚組', '古い星図の線をもとにした、紙のしおりです。裏は白いので、受信したことをメモできます。

・大きさ　約 5 × 15cm
・3 枚とも絵柄が違います

本を閉じても、現在地がわかります。', 1200, '/assets/img/market/seiran-card.webp', '{"stock": "受注制作（ご注文後にお作りします）", "condition": "新品", "shipping_method": "追跡つきの郵便", "shipping_fee": "全国一律 180 円", "ship_days": "7 日以内"}', '受注制作のため、色や形が少しずつ異なります。効果や効能をうたう商品ではありません。画像はイメージです。実物の写真は、お申し込みのあとにメッセージでお送りします。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-129 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '星図のしおり　3 枚組' AND is_demo = 1), '/assets/img/market/seiran-card.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '星図のしおり　3 枚組' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'healing'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '星図のしおり　3 枚組' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'future'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '星見透' AND is_demo = 1), (SELECT id FROM categories WHERE slug = 'incense'), 'goods', '夜の書斎のお香と、短い手紙', '眠る前の 10 分のための、静かな香りのお香です。机に向かって書いた短い手紙を添えます。

・スティックのお香　10 本（白檀系の香り）
・手書きの手紙　1 通

いまの気持ちをひとこと書いてもらえたら、その返事を書きます。何も書かなくても大丈夫です。', 1900, '/assets/img/market/toru-incense.webp', '{"stock": "受注制作（ご注文後にお作りします）", "condition": "新品", "shipping_method": "追跡つきの郵便", "shipping_fee": "全国一律 370 円", "ship_days": "7 日以内"}', '受注制作のため、色や形が少しずつ異なります。効果や効能をうたう商品ではありません。画像はイメージです。実物の写真は、お申し込みのあとにメッセージでお送りします。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-160 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '夜の書斎のお香と、短い手紙' AND is_demo = 1), '/assets/img/market/toru-incense.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '夜の書斎のお香と、短い手紙' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'healing'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '尸ノ宮' AND is_demo = 1), (SELECT id FROM categories WHERE slug = 'handmade'), 'goods', '封じ紙　未練を書いて納める用紙', '自宅で封をするための用紙一式。

【内容】
一、記入用紙　3 枚
二、封筒　3 枚
三、朱の紐　3 本
四、記入要領　1 枚

書いて、折り、結ぶ。それで終わりである。相手の名を書いて害を願う用途には使えない。', 1600, '/assets/img/market/shinomiya-seal.webp', '{"stock": "受注制作（ご注文後にお作りします）", "condition": "新品", "shipping_method": "追跡つきの郵便", "shipping_fee": "全国一律 180 円", "ship_days": "7 日以内"}', '受注制作のため、色や形が少しずつ異なります。効果や効能をうたう商品ではありません。画像はイメージです。実物の写真は、お申し込みのあとにメッセージでお送りします。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-191 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '封じ紙　未練を書いて納める用紙' AND is_demo = 1), '/assets/img/market/shinomiya-seal.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '封じ紙　未練を書いて納める用紙' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'love'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '封じ紙　未練を書いて納める用紙' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'healing'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '尸ノ宮' AND is_demo = 1), (SELECT id FROM categories WHERE slug = 'charm-other'), 'goods', '切り紐　悪縁の結び目を自分で切る', '朱の紐を固結びにしたもの。気持ちに区切りをつける日に、自分の鋏で切る。

【内容】
一、結び紐　1 本（約 20cm）
二、切ったあとに納める小袋　1 枚
三、手順書　1 枚

鋏は付属しない。切る日は自分で決めること。', 1800, '/assets/img/market/shinomiya-knot.webp', '{"stock": "受注制作（ご注文後にお作りします）", "condition": "新品", "shipping_method": "追跡つきの郵便", "shipping_fee": "全国一律 180 円", "ship_days": "7 日以内"}', '受注制作のため、色や形が少しずつ異なります。効果や効能をうたう商品ではありません。画像はイメージです。実物の写真は、お申し込みのあとにメッセージでお送りします。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-222 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '切り紐　悪縁の結び目を自分で切る' AND is_demo = 1), '/assets/img/market/shinomiya-knot.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '切り紐　悪縁の結び目を自分で切る' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'relation'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '切り紐　悪縁の結び目を自分で切る' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'luck'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '月華' AND is_demo = 1), (SELECT id FROM categories WHERE slug = 'luck-accessory'), 'goods', 'いい女の手鏡　月華のひとこと入り', '泣いたあとに見る鏡くらい、可愛いのを持ちなさい。

・手のひらサイズの丸い手鏡　1 枚（直径 約 7cm）
・アタシのひとことを書いた小さなカードつき

カードの言葉は「厳しめ」か「甘め」を選んでね。', 2600, '/assets/img/market/gekka-mirror.webp', '{"stock": "受注制作（ご注文後にお作りします）", "condition": "新品", "shipping_method": "追跡つきの郵便", "shipping_fee": "全国一律 370 円", "ship_days": "7 日以内"}', '受注制作のため、色や形が少しずつ異なります。効果や効能をうたう商品ではありません。画像はイメージです。実物の写真は、お申し込みのあとにメッセージでお送りします。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-253 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = 'いい女の手鏡　月華のひとこと入り' AND is_demo = 1), '/assets/img/market/gekka-mirror.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = 'いい女の手鏡　月華のひとこと入り' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'love'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = 'いい女の手鏡　月華のひとこと入り' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'healing'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '朝比奈透子' AND is_demo = 1), (SELECT id FROM categories WHERE slug = 'salt'), 'goods', '朝の盛り塩セット　小皿つき', '玄関に置きやすい、小さな盛り塩のセットです。朝いちばんに、窓を開けるついでにどうぞ。

・小皿　2 枚
・粗塩　約 100g
・置き方と取り替え方のメモ

続けることより、気持ちよく始めることが大事ですよ。', 1700, '/assets/img/market/toko-salt.webp', '{"stock": "受注後にご用意します", "condition": "新品", "shipping_method": "追跡つきの郵便", "shipping_fee": "全国一律 520 円", "ship_days": "7 日以内"}', '受注制作のため、色や形が少しずつ異なります。効果や効能をうたう商品ではありません。画像はイメージです。実物の写真は、お申し込みのあとにメッセージでお送りします。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-284 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '朝の盛り塩セット　小皿つき' AND is_demo = 1), '/assets/img/market/toko-salt.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '朝の盛り塩セット　小皿つき' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'luck'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '朝の盛り塩セット　小皿つき' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'healing'));
UPDATE sellers SET is_featured = 1, featured_order = 1 WHERE name = '月華' AND is_demo = 1;
UPDATE sellers SET is_featured = 1, featured_order = 2 WHERE name = 'トゥム・エル' AND is_demo = 1;
UPDATE sellers SET is_featured = 1, featured_order = 3 WHERE name = '星見透' AND is_demo = 1;
UPDATE sellers SET is_featured = 1, featured_order = 4 WHERE name = 'セレネ' AND is_demo = 1;
UPDATE sellers SET is_featured = 1, featured_order = 5 WHERE name = '朝比奈透子' AND is_demo = 1;
UPDATE sellers SET is_featured = 1, featured_order = 6 WHERE name = '尸ノ宮' AND is_demo = 1;
UPDATE sellers SET is_featured = 1, featured_order = 7 WHERE name = '星海セイラン' AND is_demo = 1;
UPDATE sellers SET is_featured = 1, featured_order = 8 WHERE name = '神之御影' AND is_demo = 1;
