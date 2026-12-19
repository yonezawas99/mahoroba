-- 0015_featured_listings: トップの「おすすめ」を 12 件にする（既存 4 件 + 占い師 8 名から 1 件ずつ。表示件数は src/lib/market.ts）
UPDATE listings SET is_featured = 1, featured_order = 11 WHERE title = 'うちの子の本音　ペットの気持ち' AND is_demo = 1;
UPDATE listings SET is_featured = 1, featured_order = 12 WHERE title = 'あの人の本気度、ズバッと視るわよ' AND is_demo = 1;
UPDATE listings SET is_featured = 1, featured_order = 21 WHERE title = '動く時か、待つ時か　北の風の霊視' AND is_demo = 1;
UPDATE listings SET is_featured = 1, featured_order = 22 WHERE title = '片思いの月読み　あの方との距離' AND is_demo = 1;
UPDATE listings SET is_featured = 1, featured_order = 31 WHERE title = '星のかけらの小瓶　さざれ石' AND is_demo = 1;
UPDATE listings SET is_featured = 1, featured_order = 32 WHERE title = '気疲れした夜のタロット' AND is_demo = 1;
UPDATE listings SET is_featured = 1, featured_order = 41 WHERE title = '悪縁の結び目を切る　縁切りの儀' AND is_demo = 1;
UPDATE listings SET is_featured = 1, featured_order = 42 WHERE title = '御影の手書き護符　お願いごとをひとつ' AND is_demo = 1;
