-- ============================================================
-- 0012_persona_sellers: 個性のある占い師 8 名（運営代行）と出品
--   - is_managed = 1（購入希望は運営が対応する）。内容・画像は仮のため is_demo = 1
--   - 鑑定歴・件数などの実績、効果保証、不安をあおる表現は入れていない
--   - 縁切り・黒魔術は「依頼人自身の気持ちの区切り・願いの儀式」に限り、他人に害を与える依頼は受けない
-- ============================================================

INSERT INTO sellers (name, reading, specialty, bio, avatar_key, is_demo, is_managed, theme) VALUES ('トゥム・エル', 'とぅむ・える', '北のシャーマン／精霊対話・霊視・祈祷', '動く時か、待つ時か。北の風が知っている。

北の大地に生まれ、森と雪と風の中で、精霊の声を聴いて育った。
街の言葉は、少し多すぎる。だから私の言葉は短い。

■ 視るもの
決断の時期。離れた人との縁。音のない相手の気配。前世から続く道。

■ 伝え方
良いことも、そうでないことも、風が運んだままに伝える。
慰めが欲しい夜には、向かないかもしれない。
立ち止まった足を、もう一度前へ出したい人を待っている。

■ 約束
選ぶのは、いつもあなた。私は風の向きを告げるだけだ。

※運営が代行している出品者です。プロフィールには世界観の設定を含みます。', '/assets/img/market/av-tumuel.webp', 1, 1, 'sora');
INSERT INTO sellers (name, reading, specialty, bio, avatar_key, is_demo, is_managed, theme) VALUES ('神之御影', 'かみのみかげ', '神祈祷師／神託・霊視・祈祷・供養', '神の声を、あなたへ。

御影（みかげ）と申します。静かな奥の間にて神意をお受けし、人の言葉に整えてお届けすることを、務めといたしております。

■ 承っておりますこと
家系とご先祖さまのこと、厄年や節目のこと、お住まいのこと、開運のご祈願。
目には見えぬけれど、ずっと気にかかっておられたことを、どうぞお聞かせくださいませ。

■ お伝えの仕方
いただいたお言葉は、一通の文にしたためてお返しいたします。
恐れを抱かせるための言葉は、御影は用いません。神意とは、人を脅すものではなく、足もとを照らす灯と心得ております。

■ お願い
特定の神社・寺院・教団には属しておりません。日々のご参拝や菩提寺でのご供養は、どうぞこれまで通り大切になさってくださいませ。

※運営が代行している出品者です。プロフィールには世界観の設定を含みます。', '/assets/img/market/av-mikage.webp', 1, 1, 'akane');
INSERT INTO sellers (name, reading, specialty, bio, avatar_key, is_demo, is_managed, theme) VALUES ('セレネ', 'せれね', '禁月黒魔導師／月魔術・黒魔術・霊視', '欠けた恋は、月が満たす。

ごきげんよう。禁じられた月の魔術を受け継ぐ魔女、セレネよ。
新月には願いを植え、満月には想いを照らし、欠けゆく月には未練を溶かす。恋にもね、月と同じ満ち欠けがあるの。

■ わたくしの部屋へ来る方
片思いに焦がれる方。終わった恋を忘れられない方。誰にも言えない恋を抱えた方。もっと自分の魅力を知りたい方。
いいのよ、ここでは隠さなくて。

■ わたくしの黒魔術
黒は、すべての色を抱く夜の色。誰かを縛ったり、傷つけたりする術はお断りしているわ。
わたくしが魔法をかけるのは、いつだって「あなた」のほう。

■ 最後にひとつ
あの方の心は、あの方のもの。だからこそ、恋は美しいのでしょう？
……ほら、月が囁いているわ。

※運営が代行している出品者です。プロフィールには世界観の設定を含みます。', '/assets/img/market/av-selene.webp', 1, 1, 'fuji');
INSERT INTO sellers (name, reading, specialty, bio, avatar_key, is_demo, is_managed, theme) VALUES ('星海セイラン', 'ほしうみせいらん', '高次元宇宙霊視・チャネリング', '宇宙からの信号、あなたの言葉に訳します。

受信しました。……あ、はじめまして。星海セイランです。
眠るたびに星の海へ渡って、光の信号を受け取っています。起きたら、それを地上の言葉に訳すのがわたしの仕事です。

■ よく届く信号
・わたしの使命は？
・いまは転機？
・魂はどこから来たの？
・離れたあの人は、何を想っている？

■ 訳し方
信号はふわふわ。でも、答えは短くはっきり。
最初の 1 行に結論を書きます。つづきは、星図を広げるみたいにゆっくり読んでください。

■ 受信できないこと
通信状態によっては「ノイズ」と正直にお返しします。ないものを、あることにはしません。

それでは、チャンネルを合わせますね。

※運営が代行している出品者です。プロフィールには世界観の設定を含みます。', '/assets/img/market/av-seiran.webp', 1, 1, 'kon');
INSERT INTO sellers (name, reading, specialty, bio, avatar_key, is_demo, is_managed, theme) VALUES ('朝比奈透子', 'あさひなとうこ', '本音で話す霊視鑑定士／家族と暮らしの相談', '視えたこと、すべて話します。

はじめまして、朝比奈透子です。近所の先生に話すつもりで、気楽に書いてくださいね。

■ 得意なご相談
結婚のこと、夫婦のこと、お子さんのこと、うちの子（ペット）のこと、これからの運勢。
毎日の暮らしのなかで「誰に聞けばいいんだろう」と思うこと、だいたい私の担当です。

■ 私の鑑定
言いにくいことほど、先に言います。あとから小出しにされるほうが、しんどいでしょう？
そのかわり、言いっぱなしにはしません。「じゃあ、明日からどうする？」まで一緒に考えます。

■ お受けしていないこと
妊娠の有無や時期、病気のこと、生き死にのことは視ません。お医者さまなど専門の方にご相談くださいね。

では、まずは深呼吸。朝の窓を開けるような気持ちで、どうぞ。

※運営が代行している出品者です。プロフィールには世界観の設定を含みます。', '/assets/img/market/av-toko.webp', 1, 1, 'kohaku');
INSERT INTO sellers (name, reading, specialty, bio, avatar_key, is_demo, is_managed, theme) VALUES ('星見透', 'ほしみとおる', '繊細な心に寄り添う霊視タロット', '感じすぎるあなたの、静かな味方。

こんばんは、星見透です。
人の声の調子や、部屋の空気に気づきすぎて、帰り道にどっと疲れてしまう。僕もそうやって生きてきました。

夜の書斎で、小さな灯りをつけて、温かいお茶を淹れて、カードを広げています。

■ こんな夜に
・人に合わせすぎて、くたびれた
・職場の空気がつらい
・家族の言葉が、ずっと残っている
・恋をすると、不安のほうが大きくなる

■ 大切にしていること
急かしません。否定しません。「もっとこうすべき」とも言いません。
カードに映ったものを、あなたのペースで読めるように書きます。

うまく説明できなくても、「なんとなく、しんどい」だけで届きます。
そのままで大丈夫です。

■ ひとつだけ
僕ができるのは占いとしての対話です。つらさが続くときは、身近な人や専門の窓口も、どうか頼ってくださいね。

※運営が代行している出品者です。プロフィールには世界観の設定を含みます。', '/assets/img/market/av-toru.webp', 1, 1, 'matcha');
INSERT INTO sellers (name, reading, specialty, bio, avatar_key, is_demo, is_managed, theme) VALUES ('尸ノ宮', 'しのみや', '縁切り・呪い解き／呪禁蔵 管理人', '断てぬ縁は、ここで終わらせる。

呪禁蔵（じゅごんぞう）管理人、尸ノ宮。
切られた縁、解かれた呪い。終わったものを蔵に納め、帳面に記録する。それが業務である。

■ 取扱区分
一、悪縁　離れたいのに離れられない関係
二、未練　終わったのに終わっていない想い
三、呪い　「呪われている気がする」という不安
四、いわく物　手放せない品、気になる品

■ 業務上の規則
一、誰かを呪う依頼は受理しない。
二、他人同士の縁を裂く依頼も受理しない。切るのは、依頼人自身の側の結び目のみ。
三、調べて何もなければ「何もなし」と記す。実のところ、その記録は多い。
四、期限で急かさない。蔵は逃げない。

■ 備考
暗い場所だが、怖がる必要はない。ここにあるのは、すべて終わったものだけだ。
身の危険を感じる相手がいる場合は、蔵ではなく、先に警察や公的な窓口へ。

※運営が代行している出品者です。プロフィールには世界観の設定を含みます。', '/assets/img/market/av-shinomiya.webp', 1, 1, 'sumi');
INSERT INTO sellers (name, reading, specialty, bio, avatar_key, is_demo, is_managed, theme) VALUES ('月華', 'げっか', '深夜サロンの姉御占い師／タロット・霊視', '泣くのは今夜まで。明日のあなたは、もっといい女。

いらっしゃい、月華よ。
深夜にぽつんと灯るサロンで、カードを切りながら、あんたの本音を聞いてるの。

■ うちに来る子たち
あの人の本気が知りたい子。人に言えない恋をしてる子。「自分らしく」って何なのか分からなくなった子。全部なくして、もう一度始めたい子。
誰が来たって、うちのソファは空いてるわ。

■ アタシのやり方
甘いだけの占いは出さないわよ。ダメな男にはダメって言うし、あんたが逃げてたら、それも言う。
でもね、最後は絶対あんたの味方。これだけは決めてるの。

■ アタシのこと
生き方は、ぜんぶ自分で選んできたわ。遠回りもしたけど、後悔はなし。
だから、あんたが何を選んでも笑わない。誰を好きでも、どんな自分でもね。

さ、メイクが崩れたっていいから、座んなさい。
……あんた、よく頑張ったわね。

※運営が代行している出品者です。プロフィールには世界観の設定を含みます。', '/assets/img/market/av-gekka.webp', 1, 1, 'sakura');

INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = 'トゥム・エル' AND is_demo = 1), (SELECT id FROM categories WHERE slug = 'reishi'), 'delivery', '動く時か、待つ時か　北の風の霊視', '迷いをひとつ、書いて送ってほしい。
進むか、とどまるか。風の向きを視て、短い言葉で返す。

【届くもの】
・いま吹いている風（現状）
・動く場合と、待つ場合に視えるもの
・最初の一歩

飾った言葉はない。読み終えたら、外の空気を吸うといい。', 5500, '/assets/img/market/tumuel-wind.webp', '{"method": "霊視・精霊対話", "required_info": "迷っていること 1 つ・お名前（ニックネーム可）", "delivery_format": "テキスト（約 1,200 字）", "delivery_days": "5 日以内"}', '結果や効果を保証するものではありません。受け取り方はご自身でお決めください。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-47 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '動く時か、待つ時か　北の風の霊視' AND is_demo = 1), '/assets/img/market/tumuel-wind.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '動く時か、待つ時か　北の風の霊視' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'future'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '動く時か、待つ時か　北の風の霊視' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'work'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '神之御影' AND is_demo = 1), (SELECT id FROM categories WHERE slug = 'reishi'), 'delivery', '御影の神託　一問一答', 'お尋ねごとをひとつ、御影がお取り次ぎいたします。

【お届けするもの】
・お受けした神託のお言葉
・日々の暮らしに沿わせた読み解き
・お心がけいただきたいこと

迷いの多い折こそ、お尋ねは短く一つに。どうぞ、ゆるりとお書きくださいませ。', 5000, '/assets/img/market/mikage-oracle.webp', '{"method": "神託", "required_info": "お尋ねごと 1 つ・お名前（ニックネーム可）", "delivery_format": "テキスト（約 1,200 字）", "delivery_days": "5 日以内"}', '結果や効果を保証するものではありません。受け取り方はご自身でお決めください。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-94 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '御影の神託　一問一答' AND is_demo = 1), '/assets/img/market/mikage-oracle.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '御影の神託　一問一答' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'future'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '御影の神託　一問一答' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'luck'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = 'セレネ' AND is_demo = 1), (SELECT id FROM categories WHERE slug = 'love-consult'), 'delivery', '片思いの月読み　あの方との距離', 'あの方を想って、今夜も月を見上げているのね。
二人のあいだの月がいまどれほど満ちているか、読んで差し上げるわ。

【お届けするもの】
・二人の距離を映す月の形
・あの方のまわりに視える空気
・次の新月までに、あなたができること', 5500, '/assets/img/market/selene-crush.webp', '{"method": "月魔術・霊視", "required_info": "お相手との関係・お名前（ニックネーム可）", "delivery_format": "テキスト（約 1,500 字）", "delivery_days": "5 日以内"}', 'お相手の気持ちや行動を変えることをお約束するものではありません。結果や効果を保証するものでもありません。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-141 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '片思いの月読み　あの方との距離' AND is_demo = 1), '/assets/img/market/selene-crush.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '片思いの月読み　あの方との距離' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'love'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '星海セイラン' AND is_demo = 1), (SELECT id FROM categories WHERE slug = 'reishi'), 'delivery', '宇宙からの信号を 1 通、受信します', 'いまのあなた宛てに届いている信号を 1 通、受信して訳します。

【お届けするもの】
・信号の本文（短いです）
・訳と、今日からできること 1 つ

はじめての通信におすすめです。質問は、なくても大丈夫。', 3000, '/assets/img/market/seiran-signal.webp', '{"method": "チャネリング", "required_info": "お名前（ニックネーム可）", "delivery_format": "テキスト（約 500 字）", "delivery_days": "3 日以内"}', '結果や効果を保証するものではありません。受け取り方はご自身でお決めください。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-188 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '宇宙からの信号を 1 通、受信します' AND is_demo = 1), '/assets/img/market/seiran-signal.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '宇宙からの信号を 1 通、受信します' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'future'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '宇宙からの信号を 1 通、受信します' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'healing'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '朝比奈透子' AND is_demo = 1), (SELECT id FROM categories WHERE slug = 'reishi'), 'delivery', 'ぜんぶ正直に話す霊視鑑定', 'ご相談ひとつに、視えたことを正直にお返しします。

【お届けするもの】
・先に言っておきたいこと
・視えたこと、ぜんぶ
・明日からの「やること」3 つ

耳の痛い話が入ることもあります。でも、責めるために書くことはありません。', 6000, '/assets/img/market/toko-honest.webp', '{"method": "霊視", "required_info": "ご相談内容 1 件・お名前（ニックネーム可）", "delivery_format": "テキスト（約 1,800 字）", "delivery_days": "5 日以内"}', '結果や効果を保証するものではありません。受け取り方はご自身でお決めください。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-235 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = 'ぜんぶ正直に話す霊視鑑定' AND is_demo = 1), '/assets/img/market/toko-honest.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = 'ぜんぶ正直に話す霊視鑑定' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'future'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = 'ぜんぶ正直に話す霊視鑑定' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'relation'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '星見透' AND is_demo = 1), (SELECT id FROM categories WHERE slug = 'tarot'), 'delivery', '気疲れした夜のタロット', '今日も一日、おつかれさまでした。
人の気持ちを受け取りすぎた夜に、3 枚のカードを引きます。

【お届けするもの】
・いま抱えている荷物
・それは、本当にあなたの荷物か
・今夜、下ろしてもいいもの

ゆっくり読んでください。お返事は要りません。', 3500, '/assets/img/market/toru-tired.webp', '{"method": "タロット", "required_info": "いまの気持ち（ひとことでも大丈夫です）", "delivery_format": "カードの写真 + テキスト（約 1,000 字）", "delivery_days": "3 日以内"}', '結果や効果を保証するものではありません。受け取り方はご自身でお決めください。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-282 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '気疲れした夜のタロット' AND is_demo = 1), '/assets/img/market/toru-tired.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '気疲れした夜のタロット' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'healing'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '気疲れした夜のタロット' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'relation'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '尸ノ宮' AND is_demo = 1), (SELECT id FROM categories WHERE slug = 'prayer-other'), 'session', '悪縁の結び目を切る　縁切りの儀', '離れたいのに離れられない。その関係について、依頼人側の結び目を切る。

【手順】
一、状況の聞き取り
二、紐を結び、切り、封じる
三、記録書の送付

相手に害を及ぼすもの、他人同士の縁を裂くものではない。離れると決めた自分に、区切りをつけるための儀である。', 8800, '/assets/img/market/shinomiya-akuen.webp', '{"method": "遠隔での儀式", "schedule": "受理から 7 日以内", "scope": "儀式 1 回（約 30 分）・記録書（約 800 字）", "report_method": "メッセージ（文章）"}', '結果や効果を保証するものではありません。受け取り方はご自身でお決めください。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-329 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '悪縁の結び目を切る　縁切りの儀' AND is_demo = 1), '/assets/img/market/shinomiya-akuen.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '悪縁の結び目を切る　縁切りの儀' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'relation'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '悪縁の結び目を切る　縁切りの儀' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'luck'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '月華' AND is_demo = 1), (SELECT id FROM categories WHERE slug = 'tarot'), 'delivery', 'あの人の本気度、ズバッと視るわよ', '「好きって言うくせに、会ってくれない」。はい、そこ座って。

【お届けするもの】
・あの人の本気度（言い訳なし）
・言葉と行動のズレ
・あんたが次にする一手

聞きたくないことも書くわよ。でも、読み終わったら背筋が伸びるはず。', 5500, '/assets/img/market/gekka-serious.webp', '{"method": "タロット・霊視", "required_info": "お相手との関係・最近あったこと", "delivery_format": "カードの写真 + テキスト（約 1,600 字）", "delivery_days": "5 日以内"}', '結果や効果を保証するものではありません。受け取り方はご自身でお決めください。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-376 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = 'あの人の本気度、ズバッと視るわよ' AND is_demo = 1), '/assets/img/market/gekka-serious.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = 'あの人の本気度、ズバッと視るわよ' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'love'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = 'トゥム・エル' AND is_demo = 1), (SELECT id FROM categories WHERE slug = 'reunion-consult'), 'delivery', '音のない相手へ　音信不通の霊視', '返事が来ない。理由も分からない。
その沈黙の奥にある気配を視る。

【届くもの】
・相手のまわりに感じる空気
・あなたの側に残っている想い
・待つか、離れるか、声をかけるか

視えないものは、視えないと書く。', 6500, '/assets/img/market/tumuel-silence.webp', '{"method": "霊視", "required_info": "お二人の関係・連絡が途絶えた時期・お名前（ニックネーム可）", "delivery_format": "テキスト（約 1,500 字）", "delivery_days": "6 日以内"}', 'お相手の気持ちや行動を変えることをお約束するものではありません。結果や効果を保証するものでもありません。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-423 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '音のない相手へ　音信不通の霊視' AND is_demo = 1), '/assets/img/market/tumuel-silence.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '音のない相手へ　音信不通の霊視' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'love'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '音のない相手へ　音信不通の霊視' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'relation'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '神之御影' AND is_demo = 1), (SELECT id FROM categories WHERE slug = 'spiritual-reading'), 'delivery', '家系の流れを拝見する霊視', 'ご家系に受け継がれてきた気質、繰り返される出来事、ご先祖さまから託された想いを、静かに拝見いたします。

【お届けするもの】
・ご家系に流れる気質
・受け継がれた力と、手放してよいもの
・いまのご家族との向き合い方

家系図や戸籍をお送りいただく必要はございません。', 9000, '/assets/img/market/mikage-family.webp', '{"method": "霊視", "required_info": "お名前（ニックネーム可）・ご家族について気にかかること", "delivery_format": "テキスト（約 2,500 字）", "delivery_days": "10 日以内"}', '結果や効果を保証するものではありません。受け取り方はご自身でお決めください。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-470 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '家系の流れを拝見する霊視' AND is_demo = 1), '/assets/img/market/mikage-family.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '家系の流れを拝見する霊視' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'relation'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '家系の流れを拝見する霊視' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'future'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = 'セレネ' AND is_demo = 1), (SELECT id FROM categories WHERE slug = 'reunion-consult'), 'delivery', '欠けた月の復縁霊視', '欠けた月は、終わりの形かしら。それとも、満ちる前の形かしら。
終わった恋に残る光を、静かに視て差し上げるわ。

【お届けするもの】
・別れの夜に欠けたもの
・いま残っている光
・待つ恋にするか、見送る恋にするか', 7500, '/assets/img/market/selene-reunion.webp', '{"method": "霊視・月魔術", "required_info": "別れの時期と経緯・お名前（ニックネーム可）", "delivery_format": "テキスト（約 2,000 字）", "delivery_days": "7 日以内"}', 'お相手の気持ちや行動を変えることをお約束するものではありません。結果や効果を保証するものでもありません。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-517 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '欠けた月の復縁霊視' AND is_demo = 1), '/assets/img/market/selene-reunion.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '欠けた月の復縁霊視' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'love'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '星海セイラン' AND is_demo = 1), (SELECT id FROM categories WHERE slug = 'spiritual-reading'), 'delivery', '魂の航路図　使命リーディング', 'あなたの魂が、どの星の海を渡って、何をしに来たのか。航路図にして訳します。

【お届けするもの】
・結論（1 行）
・魂の出発点と、寄り道した星
・今回の地上でのテーマ
・使命に近づく、小さな習慣

使命は職業名とは限りません。それも含めて受信します。', 8500, '/assets/img/market/seiran-mission.webp', '{"method": "高次元宇宙霊視", "required_info": "お名前（ニックネーム可）・生年月日・気になっていること", "delivery_format": "テキスト（約 2,500 字）", "delivery_days": "8 日以内"}', '結果や効果を保証するものではありません。受け取り方はご自身でお決めください。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-564 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '魂の航路図　使命リーディング' AND is_demo = 1), '/assets/img/market/seiran-mission.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '魂の航路図　使命リーディング' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'future'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '魂の航路図　使命リーディング' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'work'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '朝比奈透子' AND is_demo = 1), (SELECT id FROM categories WHERE slug = 'marriage'), 'delivery', '結婚、このまま進んで大丈夫？', '「この人でいいのかな」「なかなか話が進まない」。そんなときにどうぞ。

【お届けするもの】
・お二人の相性の、良いところと危ういところ
・結婚前に話し合っておきたいこと
・いまのあなたに必要な準備

「何歳で結婚します」という断定はしません。決めるのはお二人ですから。', 6500, '/assets/img/market/toko-marriage.webp', '{"method": "霊視", "required_info": "お二人の関係・お名前（ニックネーム可）・気になっていること", "delivery_format": "テキスト（約 2,000 字）", "delivery_days": "6 日以内"}', '結果や効果を保証するものではありません。受け取り方はご自身でお決めください。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-611 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '結婚、このまま進んで大丈夫？' AND is_demo = 1), '/assets/img/market/toko-marriage.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '結婚、このまま進んで大丈夫？' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'love'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '結婚、このまま進んで大丈夫？' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'future'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '星見透' AND is_demo = 1), (SELECT id FROM categories WHERE slug = 'reishi'), 'delivery', '生きづらさをほどく霊視タロット', '「どうして自分だけ、こんなに疲れるんだろう」。
その感じやすさが、どこから来て、何を守ってきたのかを、カードと霊視で読みます。

【お届けするもの】
・あなたの感じやすさの形
・無理をしている場所
・心地よくいられる距離と時間

変わらなくていい部分も、ちゃんと書きます。', 6800, '/assets/img/market/toru-living.webp', '{"method": "霊視・タロット", "required_info": "書ける範囲のご相談・お名前（ニックネーム可）", "delivery_format": "カードの写真 + テキスト（約 2,200 字）", "delivery_days": "7 日以内"}', '結果や効果を保証するものではありません。受け取り方はご自身でお決めください。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-658 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '生きづらさをほどく霊視タロット' AND is_demo = 1), '/assets/img/market/toru-living.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '生きづらさをほどく霊視タロット' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'healing'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '生きづらさをほどく霊視タロット' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'future'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '尸ノ宮' AND is_demo = 1), (SELECT id FROM categories WHERE slug = 'prayer-other'), 'session', '未練の封印　蔵に納める手紙', '終わった恋、戻らない日々。捨てられない想いは、捨てずに納めればよい。

【手順】
一、宛先のない手紙を送る（長さは問わない）
二、読み、封をし、蔵の帳面に記す
三、封印の記録を返送する

手紙の内容は公開しない。', 6000, '/assets/img/market/shinomiya-miren.webp', '{"method": "遠隔での儀式", "schedule": "受理から 7 日以内", "scope": "封印 1 件・記録書（約 600 字）", "report_method": "メッセージ（文章）"}', 'お相手の気持ちや行動を変えることをお約束するものではありません。結果や効果を保証するものでもありません。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-705 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '未練の封印　蔵に納める手紙' AND is_demo = 1), '/assets/img/market/shinomiya-miren.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '未練の封印　蔵に納める手紙' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'love'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '未練の封印　蔵に納める手紙' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'healing'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '月華' AND is_demo = 1), (SELECT id FROM categories WHERE slug = 'love-consult'), 'delivery', '言えない恋、アタシにだけ話しなさい', '秘密の恋って、楽しいことも苦しいことも、一人で抱えるのよね。
お説教はしないわ。でも、あんたが粗末にされてたら怒るわよ。

【お届けするもの】
・二人のいまの本当のところ
・この恋であんたが得たもの、削ったもの
・続ける道と、降りる道

相手の実名は書かないこと。約束ね。', 6500, '/assets/img/market/gekka-secret.webp', '{"method": "タロット・霊視", "required_info": "書ける範囲のご事情（お相手の実名は不要）", "delivery_format": "カードの写真 + テキスト（約 1,800 字）", "delivery_days": "6 日以内"}', 'お相手の気持ちや行動を変えることをお約束するものではありません。結果や効果を保証するものでもありません。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-752 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '言えない恋、アタシにだけ話しなさい' AND is_demo = 1), '/assets/img/market/gekka-secret.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '言えない恋、アタシにだけ話しなさい' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'love'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '言えない恋、アタシにだけ話しなさい' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'healing'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = 'トゥム・エル' AND is_demo = 1), (SELECT id FROM categories WHERE slug = 'reunion-consult'), 'delivery', '熾火を視る　復縁の霊視', '消えた火か、灰の下でまだ赤い火か。
別れた二人のあいだに残るものを視る。

【届くもの】
・縁の火の、いまの姿
・別れが残した課題
・戻る道と、戻らない道

戻れと言わないこともある。それも道だ。', 7000, '/assets/img/market/tumuel-ember.webp', '{"method": "霊視・精霊対話", "required_info": "別れた時期と経緯・お名前（ニックネーム可）", "delivery_format": "テキスト（約 1,800 字）", "delivery_days": "7 日以内"}', 'お相手の気持ちや行動を変えることをお約束するものではありません。結果や効果を保証するものでもありません。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-799 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '熾火を視る　復縁の霊視' AND is_demo = 1), '/assets/img/market/tumuel-ember.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '熾火を視る　復縁の霊視' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'love'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '神之御影' AND is_demo = 1), (SELECT id FROM categories WHERE slug = 'prayer-other'), 'session', 'ご先祖さまへの感謝の供養', 'ご先祖さまへの感謝を、御影がお灯明とともにお祈り申し上げます。
お墓参りがかなわない方、想いを伝えそびれたままの方に。

お伝えになりたい言葉がございましたら、あわせてお寄せください。祈りのなかで読み上げいたします。

菩提寺でのご法要に代わるものではございません。', 8000, '/assets/img/market/mikage-ancestor.webp', '{"method": "遠隔でのご供養", "schedule": "お申し込みから 10 日以内", "scope": "ご供養 1 回（約 30 分）・ご報告の文章（約 600 字）", "report_method": "メッセージ（文章）"}', '結果や効果を保証するものではありません。受け取り方はご自身でお決めください。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-846 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = 'ご先祖さまへの感謝の供養' AND is_demo = 1), '/assets/img/market/mikage-ancestor.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = 'ご先祖さまへの感謝の供養' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'relation'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = 'ご先祖さまへの感謝の供養' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'healing'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = 'セレネ' AND is_demo = 1), (SELECT id FROM categories WHERE slug = 'love-consult'), 'delivery', '秘密の恋の小部屋', '誰にも言えない恋ほど、胸の奥で熱く燻るもの。
鍵のかかった小部屋で、お話を聞かせてちょうだい。

責めもしないし、煽りもしないわ。視えたものと、あなたがご自分を大切にするための言葉をお返しするだけ。

お相手の本名や勤め先は書かないでね。秘密は、秘密のままに。', 6500, '/assets/img/market/selene-secret.webp', '{"method": "霊視", "required_info": "お話しできる範囲のご事情（お相手の実名は不要）", "delivery_format": "テキスト（約 1,800 字）", "delivery_days": "6 日以内"}', 'お相手の気持ちや行動を変えることをお約束するものではありません。結果や効果を保証するものでもありません。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-893 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '秘密の恋の小部屋' AND is_demo = 1), '/assets/img/market/selene-secret.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '秘密の恋の小部屋' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'love'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '秘密の恋の小部屋' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'healing'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '星海セイラン' AND is_demo = 1), (SELECT id FROM categories WHERE slug = 'reishi'), 'delivery', '転機の座標を調べます', '「なんだか、変わりそう」。その感覚、観測してみましょう。

【お届けするもの】
・いまの座標（現在地）
・近づいている変化の種類
・進路の候補を 2 つ

日付の断定はしません。向きと、合図をお伝えします。', 6000, '/assets/img/market/seiran-turning.webp', '{"method": "高次元宇宙霊視", "required_info": "いま変わりそうだと感じていること・お名前（ニックネーム可）", "delivery_format": "テキスト（約 1,500 字）", "delivery_days": "5 日以内"}', '結果や効果を保証するものではありません。受け取り方はご自身でお決めください。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-940 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '転機の座標を調べます' AND is_demo = 1), '/assets/img/market/seiran-turning.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '転機の座標を調べます' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'future'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '転機の座標を調べます' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'work'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '朝比奈透子' AND is_demo = 1), (SELECT id FROM categories WHERE slug = 'compatibility'), 'delivery', '夫婦のもやもや、整理します', '会話が減った。言い方がきつい。なんだか他人みたい。
夫婦のことは、ご近所にも実家にも言いにくいですよね。

【お届けするもの】
・お互いの、口に出していない本音
・すれ違いの始まり
・今週、試してみてほしい声のかけ方

どちらかを悪者にする鑑定はしません。', 6500, '/assets/img/market/toko-couple.webp', '{"method": "霊視", "required_info": "ご夫婦の状況・お名前（ニックネーム可）", "delivery_format": "テキスト（約 2,000 字）", "delivery_days": "6 日以内"}', '結果や効果を保証するものではありません。受け取り方はご自身でお決めください。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-987 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '夫婦のもやもや、整理します' AND is_demo = 1), '/assets/img/market/toko-couple.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '夫婦のもやもや、整理します' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'relation'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '夫婦のもやもや、整理します' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'love'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '星見透' AND is_demo = 1), (SELECT id FROM categories WHERE slug = 'work-consult'), 'delivery', '職場の空気に疲れたら', '苦手な人の機嫌。会議の沈黙。断れない頼まれごと。
職場の人間関係を、心理読みとタロットで整理します。

【お届けするもの】
・その場で起きていること
・相手との、ちょうどいい距離
・自分を守るひとことの例

「辞める」も「続ける」も、急いで決めなくて大丈夫です。', 5500, '/assets/img/market/toru-work.webp', '{"method": "タロット・心理読み", "required_info": "職場での状況（会社名や実名は不要）", "delivery_format": "カードの写真 + テキスト（約 1,700 字）", "delivery_days": "5 日以内"}', '結果や効果を保証するものではありません。受け取り方はご自身でお決めください。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-1034 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '職場の空気に疲れたら' AND is_demo = 1), '/assets/img/market/toru-work.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '職場の空気に疲れたら' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'work'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '職場の空気に疲れたら' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'relation'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '尸ノ宮' AND is_demo = 1), (SELECT id FROM categories WHERE slug = 'reishi'), 'delivery', '「呪われている気がする」の調査', '不運が続くと、人は理由を探す。その理由を調べる。

【報告内容】
一、呪いと感じたものの正体
二、視えたもの、視えなかったもの
三、今日からの対処

何もなければ「何もなし」と報告する。追加の儀式を勧めることはない。', 5500, '/assets/img/market/shinomiya-noroi.webp', '{"method": "霊視", "required_info": "気になり始めた時期と出来事・お名前（ニックネーム可）", "delivery_format": "調査報告（テキスト 約 1,500 字）", "delivery_days": "6 日以内"}', '結果や効果を保証するものではありません。受け取り方はご自身でお決めください。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-1081 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '「呪われている気がする」の調査' AND is_demo = 1), '/assets/img/market/shinomiya-noroi.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '「呪われている気がする」の調査' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'luck'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '「呪われている気がする」の調査' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'healing'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '月華' AND is_demo = 1), (SELECT id FROM categories WHERE slug = 'tarot'), 'delivery', '「自分らしさ」迷子のタロット', 'いい子でいるの、疲れちゃった？
人の期待を着込んで、自分の服が分からなくなった子に。

【お届けするもの】
・いま着込んでる「誰かの期待」
・その下にいる、ほんとのあんた
・明日から脱いでいいもの、ひとつ

恋のこと、性のこと、生き方のこと。どんな話も笑わないわ。', 5800, '/assets/img/market/gekka-myself.webp', '{"method": "タロット", "required_info": "いま迷っていること・お名前（ニックネーム可）", "delivery_format": "カードの写真 + テキスト（約 1,700 字）", "delivery_days": "5 日以内"}', '結果や効果を保証するものではありません。受け取り方はご自身でお決めください。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-1128 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '「自分らしさ」迷子のタロット' AND is_demo = 1), '/assets/img/market/gekka-myself.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '「自分らしさ」迷子のタロット' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'future'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '「自分らしさ」迷子のタロット' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'healing'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = 'トゥム・エル' AND is_demo = 1), (SELECT id FROM categories WHERE slug = 'spiritual-reading'), 'delivery', '魂の足跡　前世の物語', '雪の上の足跡をたどるように、あなたの魂が歩いた道を視る。

【届くもの】
・浮かんだ前世の情景
・いまの生に続いている癖と力
・今生で歩く道への言葉

史実を調べるものではない。物語として受け取ってほしい。', 7500, '/assets/img/market/tumuel-pastlife.webp', '{"method": "霊視", "required_info": "お名前（ニックネーム可）・生年月日・気になっていること（任意）", "delivery_format": "テキスト（約 2,000 字）", "delivery_days": "7 日以内"}', '結果や効果を保証するものではありません。受け取り方はご自身でお決めください。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-1175 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '魂の足跡　前世の物語' AND is_demo = 1), '/assets/img/market/tumuel-pastlife.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '魂の足跡　前世の物語' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'future'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '魂の足跡　前世の物語' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'healing'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '神之御影' AND is_demo = 1), (SELECT id FROM categories WHERE slug = 'yakuyoke-prayer'), 'session', '厄年・節目の厄除け祈祷', '厄年は、恐れる年ではなく、身のまわりを整える節目の年と存じます。
一年を健やかなお心持ちで歩まれますよう、ご祈祷申し上げます。

実施ののち、お受けした言葉を文にしてお届けいたします。', 8800, '/assets/img/market/mikage-yaku.webp', '{"method": "遠隔でのご祈祷", "schedule": "お申し込みから 7 日以内（日程はメッセージでご相談）", "scope": "ご祈祷 1 回（約 30 分）・ご報告の文章（約 800 字）", "report_method": "メッセージ（文章）"}', '結果や効果を保証するものではありません。受け取り方はご自身でお決めください。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-1222 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '厄年・節目の厄除け祈祷' AND is_demo = 1), '/assets/img/market/mikage-yaku.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '厄年・節目の厄除け祈祷' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'luck'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = 'セレネ' AND is_demo = 1), (SELECT id FROM categories WHERE slug = 'love-prayer'), 'session', '新月の黒魔術　恋の願いを植える儀式', '新月の闇に、あなたの願いを種のように植える儀式よ。
黒い蝋燭を灯し、あなたの言葉を月へ届けるわ。

願いは「わたしは」で始めてちょうだい。あの方を操る願いは、お受けしないの。

儀式のあと、炎の様子と、次の満月までの過ごし方をお伝えするわ。', 8800, '/assets/img/market/selene-newmoon.webp', '{"method": "遠隔での儀式", "schedule": "次の新月の夜（日程はメッセージでお知らせ）", "scope": "儀式 1 回（約 40 分）・ご報告の文章（約 800 字）", "report_method": "メッセージ（文章）"}', 'お相手の気持ちや行動を変えることをお約束するものではありません。結果や効果を保証するものでもありません。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-1269 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '新月の黒魔術　恋の願いを植える儀式' AND is_demo = 1), '/assets/img/market/selene-newmoon.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '新月の黒魔術　恋の願いを植える儀式' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'love'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '新月の黒魔術　恋の願いを植える儀式' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'enmusubi'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '星海セイラン' AND is_demo = 1), (SELECT id FROM categories WHERE slug = 'love-consult'), 'delivery', '離れたあの人の想い　星間通信', '距離は、宇宙ではあまり関係ないみたいです。
離れている人のまわりの光を観測して、受け取った想いを訳します。

【お届けするもの】
・受信した光の色と温度
・そこに乗っていた想い
・こちらから送るとよい言葉

亡くなった方との通信は、お受けしていません。', 6500, '/assets/img/market/seiran-faraway.webp', '{"method": "チャネリング", "required_info": "お相手との関係・お名前（ニックネーム可）", "delivery_format": "テキスト（約 1,500 字）", "delivery_days": "6 日以内"}', 'お相手の気持ちや行動を変えることをお約束するものではありません。結果や効果を保証するものでもありません。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-1316 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '離れたあの人の想い　星間通信' AND is_demo = 1), '/assets/img/market/seiran-faraway.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '離れたあの人の想い　星間通信' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'love'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '離れたあの人の想い　星間通信' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'relation'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '朝比奈透子' AND is_demo = 1), (SELECT id FROM categories WHERE slug = 'reishi'), 'delivery', 'お子さんの個性と、親の関わり方', '「うちの子、何を考えているんだろう」というご相談に。

【お届けするもの】
・お子さんの持って生まれた個性
・伸びやすい環境と、苦手なこと
・親御さんの肩の力の抜きどころ

合否や発達の判断はしていません。お名前は、呼び名だけで大丈夫です。', 5500, '/assets/img/market/toko-child.webp', '{"method": "霊視", "required_info": "お子さんの呼び名・年齢・気になっていること", "delivery_format": "テキスト（約 1,500 字）", "delivery_days": "5 日以内"}', '結果や効果を保証するものではありません。受け取り方はご自身でお決めください。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-1363 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = 'お子さんの個性と、親の関わり方' AND is_demo = 1), '/assets/img/market/toko-child.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = 'お子さんの個性と、親の関わり方' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'relation'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = 'お子さんの個性と、親の関わり方' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'future'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '星見透' AND is_demo = 1), (SELECT id FROM categories WHERE slug = 'reishi'), 'delivery', '家族に言えなかった気持ち', '家族だから分かってほしい。家族だから言えない。
どちらも、本当の気持ちだと思います。

【お届けするもの】
・飲み込んできた言葉
・ご家族の側に視えるもの
・近づく、離れる、そのままでいる。三つの道

仲直りを前提にはしません。', 5800, '/assets/img/market/toru-family.webp', '{"method": "霊視・タロット", "required_info": "ご家族との状況・お名前（ニックネーム可）", "delivery_format": "カードの写真 + テキスト（約 1,800 字）", "delivery_days": "6 日以内"}', '結果や効果を保証するものではありません。受け取り方はご自身でお決めください。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-1410 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '家族に言えなかった気持ち' AND is_demo = 1), '/assets/img/market/toru-family.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '家族に言えなかった気持ち' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'relation'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '家族に言えなかった気持ち' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'healing'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '尸ノ宮' AND is_demo = 1), (SELECT id FROM categories WHERE slug = 'spiritual-reading'), 'delivery', '因縁調べ　くり返す縁の記録', '似た相手を選ぶ。似た場面で終わる。くり返しには、型がある。

【報告内容】
一、くり返している型
二、その始まりに視えるもの
三、次に同じ場面が来たときの分かれ道

帳面に書き写す形で、淡々と報告する。', 7500, '/assets/img/market/shinomiya-innen.webp', '{"method": "霊視・因縁調べ", "required_info": "くり返していると感じる出来事・お名前（ニックネーム可）", "delivery_format": "調査報告（テキスト 約 2,200 字）", "delivery_days": "8 日以内"}', '結果や効果を保証するものではありません。受け取り方はご自身でお決めください。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-1457 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '因縁調べ　くり返す縁の記録' AND is_demo = 1), '/assets/img/market/shinomiya-innen.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '因縁調べ　くり返す縁の記録' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'relation'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '因縁調べ　くり返す縁の記録' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'future'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '月華' AND is_demo = 1), (SELECT id FROM categories WHERE slug = 'tarot'), 'delivery', 'どん底からの再出発リーディング', '別れた、辞めた、全部なくした。上等じゃない。空っぽの手は、何でもつかめるのよ。

【お届けするもの】
・終わったものへの、最後のひとこと
・手もとに残ってる武器
・これから 3 か月の歩き方

泣き終わってからでも、泣きながらでも、どうぞ。', 7000, '/assets/img/market/gekka-restart.webp', '{"method": "タロット・霊視", "required_info": "これまでの経緯・これからどうしたいか（未定でも可）", "delivery_format": "カードの写真 + テキスト（約 2,200 字）", "delivery_days": "7 日以内"}', '結果や効果を保証するものではありません。受け取り方はご自身でお決めください。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-1504 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = 'どん底からの再出発リーディング' AND is_demo = 1), '/assets/img/market/gekka-restart.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = 'どん底からの再出発リーディング' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'future'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = 'どん底からの再出発リーディング' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'work'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = 'トゥム・エル' AND is_demo = 1), (SELECT id FROM categories WHERE slug = 'spiritual-reading'), 'delivery', '精霊からのひとこと', '長い相談はいらない。名前だけでいい。
いまのあなたに寄る精霊の姿と、その言葉をひとつ届ける。

はじめての人は、ここからでいい。', 2500, '/assets/img/market/tumuel-spirit.webp', '{"method": "精霊対話", "required_info": "お名前（ニックネーム可）", "delivery_format": "テキスト（約 400 字）", "delivery_days": "3 日以内"}', '結果や効果を保証するものではありません。受け取り方はご自身でお決めください。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-1551 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '精霊からのひとこと' AND is_demo = 1), '/assets/img/market/tumuel-spirit.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '精霊からのひとこと' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'healing'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '精霊からのひとこと' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'future'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '神之御影' AND is_demo = 1), (SELECT id FROM categories WHERE slug = 'reishi'), 'delivery', 'お住まいの気を拝見する霊視', 'お部屋の写真か簡単な間取りを拝見し、気の澱みやすいところ、心地よく巡るところをお伝えいたします。

【お届けするもの】
・お住まい全体の印象
・整えるとよい場所（3 か所まで）
・お掃除やしつらえの工夫

高価なお品をお勧めすることはございません。
ご住所や表札が写らないよう、ご配慮くださいませ。', 7500, '/assets/img/market/mikage-house.webp', '{"method": "霊視", "required_info": "間取りの簡単な図またはお部屋の写真（住所の分かるものは不要）", "delivery_format": "テキスト（約 1,800 字）", "delivery_days": "7 日以内"}', '結果や効果を保証するものではありません。受け取り方はご自身でお決めください。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-1598 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = 'お住まいの気を拝見する霊視' AND is_demo = 1), '/assets/img/market/mikage-house.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = 'お住まいの気を拝見する霊視' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'luck'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = 'お住まいの気を拝見する霊視' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'healing'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = 'セレネ' AND is_demo = 1), (SELECT id FROM categories WHERE slug = 'reishi'), 'delivery', '満月の魅力開花リーディング', 'あなた、ご自分の美しさをまだ半分もご存じないのね。
満月の光に照らして、あなたに眠る魅力を読み解くわ。

【お届けするもの】
・あなたの魅力を月の女神にたとえると
・人の目に映っているあなた
・魅力が匂い立つ色と仕草', 4800, '/assets/img/market/selene-charm.webp', '{"method": "月魔術・霊視", "required_info": "お名前（ニックネーム可）・生年月日", "delivery_format": "テキスト（約 1,200 字）", "delivery_days": "5 日以内"}', '結果や効果を保証するものではありません。受け取り方はご自身でお決めください。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-1645 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '満月の魅力開花リーディング' AND is_demo = 1), '/assets/img/market/selene-charm.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '満月の魅力開花リーディング' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'love'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '満月の魅力開花リーディング' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'healing'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '星海セイラン' AND is_demo = 1), (SELECT id FROM categories WHERE slug = 'remote-healing'), 'session', 'おやすみ前の光のヒーリング', '眠る前の時間に合わせて、星の海から光をお送りします。
あなたは、横になって目を閉じているだけ。

終わったあと、観測した光の色と、短いメッセージをお届けします。

リラックスのための時間としてお使いください。', 5000, '/assets/img/market/seiran-light.webp', '{"method": "遠隔でのヒーリング", "schedule": "ご希望の夜（21〜23 時のあいだでご相談）", "scope": "ヒーリング 1 回（約 20 分）・ご報告の文章（約 400 字）", "report_method": "メッセージ（文章）"}', '結果や効果を保証するものではありません。受け取り方はご自身でお決めください。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-1692 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = 'おやすみ前の光のヒーリング' AND is_demo = 1), '/assets/img/market/seiran-light.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = 'おやすみ前の光のヒーリング' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'healing'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '朝比奈透子' AND is_demo = 1), (SELECT id FROM categories WHERE slug = 'pet'), 'delivery', 'うちの子の本音　ペットの気持ち', 'ワンちゃん、ネコちゃん、小鳥さん。写真を見ながら、その子の気持ちを読みます。

【お届けするもの】
・その子の性格
・飼い主さんに伝えたいこと
・もっと仲良くなるコツ

体調のことは視ませんので、気になるときは動物病院へお願いします。', 4500, '/assets/img/market/toko-pet.webp', '{"method": "霊視", "required_info": "ペットの写真 1〜2 枚・名前・年齢・聞きたいこと", "delivery_format": "テキスト（約 1,000 字）", "delivery_days": "4 日以内"}', '結果や効果を保証するものではありません。受け取り方はご自身でお決めください。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-1739 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = 'うちの子の本音　ペットの気持ち' AND is_demo = 1), '/assets/img/market/toko-pet.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = 'うちの子の本音　ペットの気持ち' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'healing'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = 'うちの子の本音　ペットの気持ち' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'relation'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '星見透' AND is_demo = 1), (SELECT id FROM categories WHERE slug = 'tarot'), 'delivery', '恋の不安にそっと触れるタロット', '返信が少し遅いだけで、心がざわざわする。
その不安は、あなたが弱いからではないと思います。

【お届けするもの】
・不安の奥にある願い
・お相手との現在地
・不安な夜の過ごし方

何度でも読み返せるように、やさしい言葉で書きます。', 5000, '/assets/img/market/toru-love.webp', '{"method": "タロット・霊視", "required_info": "お相手との関係・いま不安なこと", "delivery_format": "カードの写真 + テキスト（約 1,500 字）", "delivery_days": "5 日以内"}', '結果や効果を保証するものではありません。受け取り方はご自身でお決めください。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-1786 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '恋の不安にそっと触れるタロット' AND is_demo = 1), '/assets/img/market/toru-love.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '恋の不安にそっと触れるタロット' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'love'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '恋の不安にそっと触れるタロット' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'healing'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '尸ノ宮' AND is_demo = 1), (SELECT id FROM categories WHERE slug = 'reishi'), 'delivery', 'いわく物の写真鑑定', '譲り受けた人形。元の持ち主が分からない指輪。捨てられない贈り物。
写真を見て、品に残る想いを読む。

【報告内容】
一、品に感じるもの
二、残す場合の置き方
三、手放す場合の作法

現物は預からない。骨董としての真贋や価格も扱わない。', 4500, '/assets/img/market/shinomiya-iwaku.webp', '{"method": "霊視", "required_info": "品物の写真 1〜3 枚・手に入れた経緯", "delivery_format": "調査報告（テキスト 約 1,200 字）", "delivery_days": "5 日以内"}', '結果や効果を保証するものではありません。受け取り方はご自身でお決めください。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-1833 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = 'いわく物の写真鑑定' AND is_demo = 1), '/assets/img/market/shinomiya-iwaku.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = 'いわく物の写真鑑定' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'luck'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = 'いわく物の写真鑑定' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'healing'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '月華' AND is_demo = 1), (SELECT id FROM categories WHERE slug = 'tarot'), 'delivery', '深夜の一枚　月華のひとこと', '長話する元気もない夜ってあるわよね。
カードを 1 枚引いて、ひとこと言わせてちょうだい。

厳しめか、甘めか、選んでね。書いてなかったら、アタシの気分で決めるわ。', 1800, '/assets/img/market/gekka-onecard.webp', '{"method": "タロット", "required_info": "お名前（ニックネーム可）・「厳しめ」か「甘め」", "delivery_format": "カードの写真 + テキスト（約 400 字）", "delivery_days": "3 日以内"}', '結果や効果を保証するものではありません。受け取り方はご自身でお決めください。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-1880 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '深夜の一枚　月華のひとこと' AND is_demo = 1), '/assets/img/market/gekka-onecard.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '深夜の一枚　月華のひとこと' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'healing'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '深夜の一枚　月華のひとこと' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'love'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = 'トゥム・エル' AND is_demo = 1), (SELECT id FROM categories WHERE slug = 'luck-prayer'), 'session', '決断の前夜　焚き火の祈り', '大きな決断の前に、火を焚いて祈る。
あなたが自分の足で立てるように。

事前に、決めたいことを短く送ってほしい。
終えたら、火が見せたものを文章で伝える。', 8000, '/assets/img/market/tumuel-fire.webp', '{"method": "遠隔での祈祷", "schedule": "お申し込みから 7 日以内（日程はメッセージでご相談）", "scope": "祈祷 1 回（約 30 分）・ご報告の文章（約 600 字）", "report_method": "メッセージ（文章）"}', '結果や効果を保証するものではありません。受け取り方はご自身でお決めください。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-1927 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '決断の前夜　焚き火の祈り' AND is_demo = 1), '/assets/img/market/tumuel-fire.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '決断の前夜　焚き火の祈り' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'luck'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '決断の前夜　焚き火の祈り' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'future'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '神之御影' AND is_demo = 1), (SELECT id FROM categories WHERE slug = 'luck-prayer'), 'session', 'はじまりの日の開運祈祷', 'ご転居、ご就職、ご開業、新しい年。はじまりの日に、御影がご祈祷申し上げます。

お日にちとお志をお知らせください。できる限り、その日に合わせてお勤めいたします。', 7000, '/assets/img/market/mikage-kaiun.webp', '{"method": "遠隔でのご祈祷", "schedule": "ご希望の日（お申し込みから 5 日後以降でご相談）", "scope": "ご祈祷 1 回（約 30 分）・ご報告の文章（約 600 字）", "report_method": "メッセージ（文章）"}', '結果や効果を保証するものではありません。受け取り方はご自身でお決めください。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-1974 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = 'はじまりの日の開運祈祷' AND is_demo = 1), '/assets/img/market/mikage-kaiun.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = 'はじまりの日の開運祈祷' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'luck'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = 'はじまりの日の開運祈祷' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'work'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = 'セレネ' AND is_demo = 1), (SELECT id FROM categories WHERE slug = 'purification'), 'session', '欠けゆく月に溶かす　未練の手放し', '忘れたいのに、忘れられない。そんな夜もあるわね。
欠けてゆく月に合わせて、あなたの胸の未練を少しずつ溶かす儀式よ。

手放したい想いを、手紙のつもりで書いて送ってちょうだい。読み終えたら、月へお返しするわ。', 6000, '/assets/img/market/selene-release.webp', '{"method": "遠隔での儀式", "schedule": "満月から新月までのあいだ（日程はメッセージでお知らせ）", "scope": "儀式 1 回（約 30 分）・ご報告の文章（約 600 字）", "report_method": "メッセージ（文章）"}', 'お相手の気持ちや行動を変えることをお約束するものではありません。結果や効果を保証するものでもありません。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-2021 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '欠けゆく月に溶かす　未練の手放し' AND is_demo = 1), '/assets/img/market/selene-release.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '欠けゆく月に溶かす　未練の手放し' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'love'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '欠けゆく月に溶かす　未練の手放し' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'healing'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '朝比奈透子' AND is_demo = 1), (SELECT id FROM categories WHERE slug = 'yearly'), 'delivery', 'わが家の一年　運勢だより', '一年の流れを、暮らしの目線で月ごとにお届けします。

【お届けするもの】
・一年のテーマ
・月ごとのひとこと（12 か月分）
・家族で大事にしたい時期、のんびりしたい時期

冷蔵庫に貼っておけるくらい、分かりやすく書きますね。', 7000, '/assets/img/market/toko-yearly.webp', '{"method": "霊視", "required_info": "お名前（ニックネーム可）・生年月日・家族構成（書ける範囲で）", "delivery_format": "テキスト（約 3,000 字）", "delivery_days": "10 日以内"}', '結果や効果を保証するものではありません。受け取り方はご自身でお決めください。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-2068 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = 'わが家の一年　運勢だより' AND is_demo = 1), '/assets/img/market/toko-yearly.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = 'わが家の一年　運勢だより' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'luck'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = 'わが家の一年　運勢だより' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'future'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '星見透' AND is_demo = 1), (SELECT id FROM categories WHERE slug = 'tarot'), 'session', '夜の書斎でお話を聞きます（メッセージ）', 'アドバイスより、まず聞いてほしい。そんな夜のための時間です。
沈黙があっても大丈夫。ゆっくり打ってください。

ご希望があれば、最後にカードを 1 枚引きます。', 4800, '/assets/img/market/toru-talk.webp', '{"method": "サイト内のメッセージ", "schedule": "ご希望の日の 20〜23 時のあいだ（日程はご相談）", "scope": "やり取り 1 回（約 45 分）", "report_method": "最後に短い手紙をメッセージでお届け"}', '結果や効果を保証するものではありません。受け取り方はご自身でお決めください。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-2115 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '夜の書斎でお話を聞きます（メッセージ）' AND is_demo = 1), '/assets/img/market/toru-talk.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '夜の書斎でお話を聞きます（メッセージ）' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'healing'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '月華' AND is_demo = 1), (SELECT id FROM categories WHERE slug = 'love-consult'), 'session', '深夜サロン、開いてるわよ（メッセージ）', '眠れない夜に、サロンのソファをひとつ空けておくわ。
愚痴でも、のろけでも、泣き言でも。メッセージで、アタシが受け止める。

話の途中で、必要ならカードも引くわよ。', 5500, '/assets/img/market/gekka-salon.webp', '{"method": "サイト内のメッセージ", "schedule": "ご希望の日の 22〜24 時のあいだ（日程はご相談）", "scope": "やり取り 1 回（約 45 分）", "report_method": "最後に月華のひとことをメッセージでお届け"}', 'お相手の気持ちや行動を変えることをお約束するものではありません。結果や効果を保証するものでもありません。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-2162 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '深夜サロン、開いてるわよ（メッセージ）' AND is_demo = 1), '/assets/img/market/gekka-salon.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '深夜サロン、開いてるわよ（メッセージ）' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'love'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '深夜サロン、開いてるわよ（メッセージ）' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'healing'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '朝比奈透子' AND is_demo = 1), (SELECT id FROM categories WHERE slug = 'reishi'), 'session', '朝の 30 分　なんでも相談（メッセージ）', '朝のお茶を飲みながら、メッセージでお話ししましょう。
まとまっていなくて大丈夫。話しながら、一緒に整理します。

この時間に視えたことは、その場でそのままお伝えします。', 4000, '/assets/img/market/toko-chat.webp', '{"method": "サイト内のメッセージ", "schedule": "ご希望の日の朝 8〜10 時のあいだ（日程はご相談）", "scope": "やり取り 1 回（約 30 分）", "report_method": "最後にまとめをメッセージでお届け"}', '結果や効果を保証するものではありません。受け取り方はご自身でお決めください。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-2209 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '朝の 30 分　なんでも相談（メッセージ）' AND is_demo = 1), '/assets/img/market/toko-chat.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '朝の 30 分　なんでも相談（メッセージ）' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'healing'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '朝の 30 分　なんでも相談（メッセージ）' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'relation'));
