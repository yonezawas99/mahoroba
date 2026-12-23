-- 0048_persona_entry_listings: 占い師 8 名の入口の鑑定（1 人 8 テーマ・500 円）64 件
--   - 既存の出品（2,500 円〜）は上位の商品として残し、本文の最後で 1 つだけ案内する
--   - 本文は 2026-12-23 の資料の「出品文の型」に沿う。効果保証・不安をあおる表現・民族名・医療の言葉は入れない
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = 'トゥム・エル' AND is_managed = 1), (SELECT id FROM categories WHERE slug = 'reishi'), 'delivery', '【決断】動く時か待つ時か、北の風に尋ねます', '決められないのは、あなたが弱いからではない。
風が止んでいる時に、帆を上げても船は進まないだけだ。
連絡、告白、退職。その一歩の「時」を、北の風に尋ねる。

私は北の大地に生まれ、森と雪と風の中で、精霊の声を聴いて育った。
風の向きが変わる前には、かならず静けさが来る。その静けさに耳を澄ませ、聴こえたものだけを言葉にする。飾りはつけない。慰めのために、視えたものを曲げることもしない。

■ 精霊に尋ねること
・いま、あなたのまわりに吹いている風の向き
・動いた場合と、待った場合に視える景色
・最初の一歩を置く場所

■ こんな方へ
・送るか送らないか、指が止まったままの方
・答えは出ているのに、動けない方
・誰かの意見を聞きすぎて、自分の声が聞こえない方

■ 読み終えたあとに
迷いがひとつ減り、今日することか、今日しないことが決まる。

■ 届け方
短い言葉で、はっきりと書く。
良いことも、そうでないことも、風が運んだままに伝える。
選ぶのは、いつもあなただ。私は風の向きを告げるだけ。

鑑定文の最後の 1 行で、「動く時か、待つ時か」を告げる。

■ 送ってほしいこと
いま起きていることを、三行ほどで書いてくれればいい。
うまくまとめる必要はない。言葉がつかえたところに、風はよく通る。書きたくないことは、書かなくていい。

■ はじめての方へ
これは、私の声が合うかどうかを確かめるための、小さな入口だ。
問いはひとつに絞ってほしい。ひとつの問いには、ひとつの答えを返す。読んでみて、もっと先を知りたいと思った時にだけ、次の扉を叩けばいい。続けて頼むことを、私から求めることはない。

■ より深く知りたい方へ
決める前に心を整えたい方には、「決断の前夜　焚き火の祈り」を用意している。', 500, '/assets/img/market/entry-tumuel-1.webp', '{"method": "霊視・精霊対話", "required_info": "迷っていること 1 つ・お名前（ニックネーム可）", "delivery_format": "テキスト（約 700 字）", "delivery_days": "5 日以内"}', '結果や効果を保証するものではありません。お相手の気持ちや行動を変えることをお約束するものでもありません。生死・病気・投資の結果に関するご相談はお受けできません。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-47 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '【決断】動く時か待つ時か、北の風に尋ねます' AND is_demo = 1), '/assets/img/market/entry-tumuel-1.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '【決断】動く時か待つ時か、北の風に尋ねます' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'future'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '【決断】動く時か待つ時か、北の風に尋ねます' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'work'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '御影' AND is_managed = 1), (SELECT id FROM categories WHERE slug = 'reishi'), 'delivery', '【御神託】今のあなたに要る神意をお届けします', '何をお尋ねすればよいのか、それさえ分からぬ折がございます。
それは、お心が疲れておいでの証。どうぞご自身を責めませんよう。
いま最も必要な神意を、一つの御神託としてお届けします。

静かな奥の間にて神意をお受けし、人の言葉に整えてお届けすることが、御影の務めにございます。
恐れることはございません。神意とは人を脅すものではなく、足もとを照らす灯と心得ております。罰や祟りを申し立てて、お心を騒がせることはいたしません。

■ 神意に伺いますこと
・いまのあなたさまへ向けられた、一つのお言葉
・そのお言葉が指し示しているもの
・今日からお心がけいただきたいこと

■ このようなお悩みの方へ
・迷いが多く、問いを絞れない方
・節目を前に、背筋を正したい方
・初めて御影にお尋ねになる方

■ お受け取りののちに
胸に置くお言葉が一つ定まり、日々の選び方が静かに整ってまいります。

■ お返しの仕方
お受けした言葉は、一通の文にしたためてお返しいたします。
難しい言葉は用いず、日々の暮らしのなかで何をお心がけいただけばよいかまで、順を追ってお伝え申し上げます。
急ぎお決めいただくことは、何ひとつございません。

■ お書き添えいただきたいこと
お悩みは、短いお言葉で差し支えございません。順序が整っておらずとも、御影がお汲み取りいたします。お話しになりにくいことは、どうぞお伏せのままで結構でございます。

■ はじめてお越しの方へ
こちらは、御影の言葉がお心に沿うかをお確かめいただくための、ささやかな入口にございます。
まずはお尋ねをお一つに絞り、お預けくださいませ。続けてのお申し込みを、こちらからお願い申し上げることはございません。

■ より深くお尋ねになりたい方へ
霊視・神託・ご祈願をひとつにまとめた「【特別】霊視・神託・祈願を一つに承ります」もございます。', 500, '/assets/img/market/entry-mikage-1.webp', '{"method": "霊視・神託", "required_info": "お名前（ニックネーム可）・いまのお気持ちをひとこと", "delivery_format": "テキスト（約 700 字）", "delivery_days": "5 日以内"}', '結果や効果を保証するものではありません。特定の神社・寺院・教団には属しておりません。生死・病気・投資の結果に関するご相談はお受けできません。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-94 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '【御神託】今のあなたに要る神意をお届けします' AND is_demo = 1), '/assets/img/market/entry-mikage-1.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '【御神託】今のあなたに要る神意をお届けします' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'future'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '【御神託】今のあなたに要る神意をお届けします' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'luck'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = 'セレネ' AND is_managed = 1), (SELECT id FROM categories WHERE slug = 'love-consult'), 'delivery', '【彼の本音】月だけが知る隠した想いを映す鑑定', 'あの方の気持ちが分からない夜。
あなたの恋は、いま欠けているだけかもしれないわ。
月だけが知っている隠した本音を、水鏡に映してあげる。

わたくしはセレネ。禁じられた月の魔術を受け継ぐ、黒魔導師。
恋にはね、月と同じ満ち欠けがあるの。新月は願いを植える夜、上弦は育てる夜、満月は想いが照らされる夜。欠けていく月は、いらないものを手放す夜よ。欠けて見える時も、月そのものが消えたわけではないでしょう？

■ 水鏡に映すもの
・あの方が、言葉にしていない想い
・あなたの前で見せる顔と、ひとりの夜の顔
・動くか待つか、月が勧めるほう

■ わたくしの部屋へ来る方
・優しいのに、踏み込んでこない相手がいる方
・好きと言われたのに、不安が消えない方
・本当のことを知る覚悟ができた方

■ 次の月までの過ごし方
次の新月まで、あなたから試せる小さな振る舞いをひとつお渡しするわ。

■ わたくしの決めごと
誰かの心を縛る術、操る術はお断りしているわ。
あの方の心は、あの方のもの。わたくしが魔法をかけるのは、いつだって「あなた」のほう。
映ったものは、甘くても苦くても、そのままお見せするわね。

■ 扉を開ける前に
いまの想いを、夜に手紙を書くように送ってちょうだい。飾らなくていいし、順番もばらばらでいいの。あの方の本当のお名前は、書かなくて結構よ。言えないことは、月にだけ話しておいてね。

■ はじめて来た方へ
ここは、わたくしの部屋のいちばん手前の小さな扉。
問いはひとつだけ、持っていらっしゃい。わたくしの声が心地よいと思えたら、また別の夜にいらしてね。引き止める魔術は、かけないわ。

■ もっと深い夜へ進みたい方へ
満月の夜に想いを照らす「【満月の縁結び】止まった恋を月が照らす鑑定」もあるの。', 500, '/assets/img/market/entry-selene-1.webp', '{"method": "タロット・霊視", "required_info": "お相手との関係・お名前（ニックネーム可）", "delivery_format": "カードの写真 + テキスト（約 700 字）", "delivery_days": "5 日以内"}', 'お相手の気持ちや行動を変えることをお約束するものではありません。結果や効果を保証するものでもありません。生死・病気・妊娠に関するご相談はお受けできません。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-141 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '【彼の本音】月だけが知る隠した想いを映す鑑定' AND is_demo = 1), '/assets/img/market/entry-selene-1.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '【彼の本音】月だけが知る隠した想いを映す鑑定' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'love'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '星海セイラン' AND is_managed = 1), (SELECT id FROM categories WHERE slug = 'reishi'), 'delivery', '【今のわたし】宇宙から届く信号を受信します', '受信しました。あなた宛ての信号です。
「なんとなく、このままでいいのかな？」
その“なんとなく”に届いている言葉を、訳してお届けします。

わたしは眠るたびに、星の海へ渡ります。そこには光の信号がたくさん流れていて、あなた宛てのものは、少しだけ色が違います。
起きたら、それを地上の言葉に訳します。通訳みたいなお仕事です。

■ 最初の 1 行に、結論を書きます
信号はふわふわ。でも、答えは短くはっきり。つづきは、星図を広げるみたいにゆっくり読んでください。

■ 解読すること
・いま、いちばん強く届いている信号
・その信号が指している、暮らしの場所
・今日からできる、小さな返信

■ こんな方へ
・悩みがはっきりしないのに、落ち着かない方
・いまの自分に必要な言葉を知りたい方
・はじめて通信してみる方

■ 受け取ったあとに
もやもやに名前がついて、今日の過ごし方がひとつ決まります。

■ ノイズのときは
通信の状態によっては、うまく聞こえないことがあります。
そのときは「ノイズでした」と正直にお返しします。ないものを、あることにはしません。聞こえたところまでを、そのままお渡しします。

■ 送ってほしいこと
聞きたいことを 1 つ、短くどうぞ。「なんとなく」でも大丈夫です。周波数を合わせる手がかりになります。書きたくないことは、書かなくて平気です。

■ はじめての通信の方へ
これは、わたしとの電波が合うかをためす、短い通信です。
「合うかも」と思ったら、次はもう少し長い通信を。合わなかったら、そっと切ってくださいね。

■ 信号をもっと細かく読みたい方へ
「魂の航路図　使命リーディング」で、航路をくわしく読めます。', 500, '/assets/img/market/entry-seiran-1.webp', '{"method": "チャネリング", "required_info": "お名前（ニックネーム可）", "delivery_format": "テキスト（約 700 字）", "delivery_days": "5 日以内"}', '結果や効果を保証するものではありません。受け取り方はご自身でお決めください。生死・病気・投資の結果に関するご相談はお受けできません。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-188 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '【今のわたし】宇宙から届く信号を受信します' AND is_demo = 1), '/assets/img/market/entry-seiran-1.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '【今のわたし】宇宙から届く信号を受信します' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'future'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '【今のわたし】宇宙から届く信号を受信します' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'healing'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '朝比奈透子' AND is_managed = 1), (SELECT id FROM categories WHERE slug = 'love-consult'), 'delivery', '彼の本音は？視えたまま、すべて話します', '「彼、本当は私のことをどう思っているの？」
良いことも、言いにくいことも、視えたまま率直にお話しします。
やさしい言葉だけを選んで、ごまかすことはしません。

■ 私の方針
言いにくいことほど、先に言います。あとから小出しにされるほうが、しんどいでしょう？
そのかわり、言いっぱなしにはしません。厳しいことをお伝えする時も、あなたの味方でいることは変わりません。ご近所の先生に話すつもりで、気楽に書いてくださいね。

■ 視ること
・彼がいま、あなたに感じていること
・口に出していない迷いや遠慮
・二人の間で、すれ違っているところ

■ 得意なご相談
・返事はくるのに、気持ちが見えない
・付き合っているのか、はっきりしない
・聞きたいけれど、重いと思われそう

■ 鑑定のあとに
彼に聞くこと、聞かずに見ておくことの区別がつきます。

■ お約束
「じゃあ、明日からどうする？」まで、かならず書きます。視えたことをお伝えして終わり、にはしません。

■ お受けしていないこと
妊娠の有無や時期、病気のこと、生き死にのことは視ません。お医者さまなど、専門の方にご相談くださいね。

■ 書いてほしいこと
いまの状況と、いちばん聞きたいことをひとつ。箇条書きで十分です。相手の方の実名や、勤め先の名前はいりません。

■ はじめての方へ
まずは私の話し方が合うかどうか、気軽に試してみてください。
ひとつのご質問に、正直にひとつお答えします。もっと聞きたくなったら、その時にまた声をかけてくださいね。こちらから無理におすすめすることはありません。

■ もっと詳しく知りたい方へ
一年の流れを月ごとにお話しする「わが家の一年　運勢だより」もあります。', 500, '/assets/img/market/entry-toko-1.webp', '{"method": "霊視", "required_info": "お相手との関係・気になっていること・お名前（ニックネーム可）", "delivery_format": "テキスト（約 700 字）", "delivery_days": "5 日以内"}', '結果や効果を保証するものではありません。妊娠の有無や時期・病気・生死に関する判断はいたしません。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-235 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '彼の本音は？視えたまま、すべて話します' AND is_demo = 1), '/assets/img/market/entry-toko-1.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '彼の本音は？視えたまま、すべて話します' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'love'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '星見透' AND is_managed = 1), (SELECT id FROM categories WHERE slug = 'tarot'), 'delivery', '人に合わせすぎて、くたびれた夜のタロット', '帰り道、どっと疲れが出る。
人の声の調子や、部屋の空気に気づきすぎてしまう。
そんな夜のために、カードを広げています。

僕も、人の気持ちに気づきすぎる自分と、長く付き合ってきました。だから「気にしすぎだよ」とは言いません。
夜の書斎で小さな灯りをつけて、温かいお茶を淹れて、カードを広げています。うまく説明できなくても、「なんとなく、しんどい」だけで届きます。

■ カードで読むこと
・今日、受け取りすぎたもの
・いま、心がほしがっている休み方
・今夜、下ろしてもいい荷物

■ こんな夜に
・笑っていたのに、ひとりになると力が抜ける
・布団に入っても、今日の会話を思い出す
・休むことに、罪悪感がある

■ 読み終えたら
今夜は早めに灯りを消してもいい、と思えるように。

■ 大切にしていること
急かしません。否定しません。「もっとこうすべき」とも言いません。
カードに映ったものを、あなたのペースで読めるように、静かな言葉で書きます。お返事は、しなくても大丈夫です。

鑑定は、医療やカウンセリングの代わりになるものではありません。つらさが続くときは、身近な人や専門の窓口も頼ってくださいね。

■ 書けるところだけで大丈夫です
長く書けない日は、ひとことだけでも。誰のことか分かるような名前は、伏せておいてください。

■ はじめての方へ
これは、短い手紙をひとつお届けするくらいの、小さな鑑定です。
合わないと感じたら、そこで閉じてしまってかまいません。またしんどい夜が来たら、思い出してもらえたら十分です。

■ ほかの夜のために
人の気持ちとの距離に迷ったら、「人の気持ちをもらいすぎる夜の境界線タロット」も置いてあります。', 500, '/assets/img/market/entry-toru-1.webp', '{"method": "タロット", "required_info": "いまの気持ち（ひとことでも大丈夫です）", "delivery_format": "カードの写真 + テキスト（約 700 字）", "delivery_days": "5 日以内"}', '占いとしての対話です。医療やカウンセリングに代わるものではありません。結果や効果を保証するものではありません。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-282 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '人に合わせすぎて、くたびれた夜のタロット' AND is_demo = 1), '/assets/img/market/entry-toru-1.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '人に合わせすぎて、くたびれた夜のタロット' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'healing'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '尸ノ宮' AND is_managed = 1), (SELECT id FROM categories WHERE slug = 'prayer-other'), 'session', '【縁切り】悪縁断絶之儀　依頼人側の結び目を断つ', '【呪禁蔵 受付】
切っても戻る縁がある。それには記録が残っている。
帳面を開き、あなたの側の結び目を断つ。

取扱区分: 悪縁

■ 業務上の規則
一、誰かを呪う依頼は受理しない。
二、他人同士の縁を裂く依頼も受理しない。扱うのは、依頼人自身の側の結び目のみ。
三、調べて何もなければ「何もなし」と記す。実のところ、その記録は多い。
四、期限で急かさない。蔵は逃げない。

■ 業務内容
・結び目が、いつ、どこで固くなったかの検分
・依頼人の側の結び目を断つ儀
・断った日付と経緯の記録

■ 該当する方
・離れたいのに、離れられない相手がいる方
・終わった関係の連絡に、まだ身構える方
・区切りの日を、はっきり決めたい方

■ 記録の後
「この日に終わった」と言える日付が、手元に残る。

■ 記録の流れ
依頼の受理、検分または儀、帳面への記録、記録の写しの送付。以上の順に行う。
結果は誠実に記す。怖がらせるための加筆はしない。

■ 備考
暗い場所だが、怖がる必要はない。身の危険を感じる相手がいる場合は、蔵ではなく、先に警察や公的な窓口へ。

■ 提出事項
経緯を簡潔に記すこと。相手の実名、住所、連絡先は不要。書けない箇所は空欄でよい。

■ 初めて来た方へ
本件は、蔵の入口で扱う小さな業務である。一回の依頼につき、扱う案件は一件とする。
記録を読み、ここで足りると判断したなら、それで終了とする。継続の義務はない。

■ 関連する取扱
断った縁に区切りを保ちたい場合は「【結界札】縁切り後の守り　依頼人側に張る」を案内する。', 500, '/assets/img/market/entry-shinomiya-1.webp', '{"method": "遠隔での儀式", "schedule": "お申し込みから 7 日以内（日程はメッセージでご相談）", "scope": "1 回（約 15 分）・ご報告の文章（約 500 字）", "report_method": "メッセージ（文章）"}', '依頼人ご自身の気持ちの区切りのための儀式・鑑定です。他人に害を与えるご依頼はお受けしません。結果や効果を保証するものではありません。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-329 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '【縁切り】悪縁断絶之儀　依頼人側の結び目を断つ' AND is_demo = 1), '/assets/img/market/entry-shinomiya-1.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '【縁切り】悪縁断絶之儀　依頼人側の結び目を断つ' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'relation'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '月華' AND is_managed = 1), (SELECT id FROM categories WHERE slug = 'tarot'), 'delivery', 'その恋、本気？遊び？ズバッと視るわよ', 'あんた、また既読で止まってるの？
泣くのはいいわ。でも、答えを知ってから泣きなさい。
あの人の本気度、ズバッと視るわよ。

このサロンに来る子はね、みんな外では「大丈夫」って顔をしてるの。だから強がりは、入口に置いていきなさい。

■ アタシのやり方
甘いだけの占いは出さないわ。カードに出たことは、ズバッと言う。そのかわり、突き放したりしない。誰を好きでも、どう生きてても、否定なんてしないわよ。

■ カードで視ること
・あの人の本気が、どのくらいか
・甘い言葉の裏にある、本当の都合
・あんたが次に打つ一手

■ うちに来る子たち
・会うのはいつも夜、相手の都合だけって子
・「好き」は言うのに、約束はしない人がいる子
・友達には、もう相談しづらくなった子

■ 帰るころには
泣く準備じゃなくて、次の一手を持って帰れるわ。

■ 最後に、これだけは
どんなカードが出ても、最後は絶対あんたの味方。
決めるのはあんたよ。アタシは、決められるところまで一緒にいてあげる。急がなくていいから、書けるところだけ書いて送ってきなさい。

■ 送ってほしいこと
グチでもノロケでもいいから、いまの気持ちをそのまま書いてちょうだい。相手の本名はいらないわよ。

■ はじめての子へ
これは、カウンターで一杯だけ、みたいな鑑定よ。
聞きたいことをひとつに絞っていらっしゃい。アタシと合うと思ったら、またおいで。合わなかったら、振り返らずに帰っていいのよ。

■ もう一杯、付き合う？
続けるかどうかで迷ってるなら、「別れる？続ける？今夜答えを出すタロット」もあるわよ。', 500, '/assets/img/market/entry-gekka-1.webp', '{"method": "タロット", "required_info": "お相手との関係・最近あったこと", "delivery_format": "カードの写真 + テキスト（約 700 字）", "delivery_days": "5 日以内"}', '結果や効果を保証するものではありません。お相手の気持ちや行動を変えることをお約束するものでもありません。暴力など身の危険があるときは、先に警察や公的な相談窓口へご連絡ください。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-376 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = 'その恋、本気？遊び？ズバッと視るわよ' AND is_demo = 1), '/assets/img/market/entry-gekka-1.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = 'その恋、本気？遊び？ズバッと視るわよ' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'love'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = 'トゥム・エル' AND is_managed = 1), (SELECT id FROM categories WHERE slug = 'reunion-consult'), 'delivery', '【復縁】失われた縁の足跡を北の精霊とたどる', '終わった縁を思い続けるのは、未練だけが理由ではない。
雪に残った足跡は、消えたように見えて、下に形を残している。
二人の縁が今どこにあるのか、その跡をたどる。

私は北の大地に生まれ、森と雪と風の中で、精霊の声を聴いて育った。
風の向きが変わる前には、かならず静けさが来る。その静けさに耳を澄ませ、聴こえたものだけを言葉にする。飾りはつけない。慰めのために、視えたものを曲げることもしない。

■ 精霊に尋ねること
・二人の縁が、いま残している形
・離れる時に、言葉にならなかったもの
・戻る流れがあるのか、別の道へ向かう流れなのか

■ こんな方へ
・別れの理由に、今も納得できない方
・待つことに疲れはじめた方
・戻りたいのか、忘れたいのか分からない方

■ 読み終えたあとに
待つのか、歩き出すのか。自分の足の置き場が見えてくる。

■ 届け方
短い言葉で、はっきりと書く。
良いことも、そうでないことも、風が運んだままに伝える。
選ぶのは、いつもあなただ。私は風の向きを告げるだけ。

鑑定文の最後の 1 行で、「動く時か、待つ時か」を告げる。

■ 送ってほしいこと
いま起きていることを、三行ほどで書いてくれればいい。
うまくまとめる必要はない。言葉がつかえたところに、風はよく通る。書きたくないことは、書かなくていい。

■ はじめての方へ
これは、私の声が合うかどうかを確かめるための、小さな入口だ。
問いはひとつに絞ってほしい。ひとつの問いには、ひとつの答えを返す。読んでみて、もっと先を知りたいと思った時にだけ、次の扉を叩けばいい。続けて頼むことを、私から求めることはない。

■ より深く知りたい方へ
縁の流れまで整えたい方には、「【縁結び】火と精霊に願いを託す祈祷」を用意している。', 500, '/assets/img/market/entry-tumuel-2.webp', '{"method": "霊視・精霊対話", "required_info": "別れた時期と経緯・お名前（ニックネーム可）", "delivery_format": "テキスト（約 700 字）", "delivery_days": "5 日以内"}', '結果や効果を保証するものではありません。お相手の気持ちや行動を変えることをお約束するものでもありません。生死・病気・投資の結果に関するご相談はお受けできません。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-423 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '【復縁】失われた縁の足跡を北の精霊とたどる' AND is_demo = 1), '/assets/img/market/entry-tumuel-2.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '【復縁】失われた縁の足跡を北の精霊とたどる' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'love'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '御影' AND is_managed = 1), (SELECT id FROM categories WHERE slug = 'reishi'), 'delivery', '【厄・不運】流れの根を視て整え方をお届けします', 'よくないことが続くと、何かの罰ではと思われるかもしれません。
そのようなことはございません。巡りには、休む季節があるのです。
流れの根を神意に伺い、整え方をお伝えいたします。

静かな奥の間にて神意をお受けし、人の言葉に整えてお届けすることが、御影の務めにございます。
恐れることはございません。神意とは人を脅すものではなく、足もとを照らす灯と心得ております。罰や祟りを申し立てて、お心を騒がせることはいたしません。

■ 神意に伺いますこと
・うまくいかない時期が始まった折の、気の流れ
・いま控えたいこと、進めてよいこと
・巡りが移り変わる頃合いと、その備え

■ このようなお悩みの方へ
・小さなつまずきが重なっておられる方
・厄年を迎え、落ち着かない方
・何から立て直せばよいか分からない方

■ お受け取りののちに
むやみに恐れることなく、いま為すべきことを一つずつ進めていただけます。

■ お返しの仕方
お受けした言葉は、一通の文にしたためてお返しいたします。
難しい言葉は用いず、日々の暮らしのなかで何をお心がけいただけばよいかまで、順を追ってお伝え申し上げます。
急ぎお決めいただくことは、何ひとつございません。

■ お書き添えいただきたいこと
お悩みは、短いお言葉で差し支えございません。順序が整っておらずとも、御影がお汲み取りいたします。お話しになりにくいことは、どうぞお伏せのままで結構でございます。

■ はじめてお越しの方へ
こちらは、御影の言葉がお心に沿うかをお確かめいただくための、ささやかな入口にございます。
まずはお尋ねをお一つに絞り、お預けくださいませ。続けてのお申し込みを、こちらからお願い申し上げることはございません。

■ より深くお尋ねになりたい方へ
ご祈祷をお望みの方には「厄年・節目の厄除け祈祷」がございます。', 500, '/assets/img/market/entry-mikage-2.webp', '{"method": "霊視・九星気学", "required_info": "生年月日・うまくいかないと感じはじめた時期・お名前（ニックネーム可）", "delivery_format": "テキスト（約 700 字）", "delivery_days": "5 日以内"}', '結果や効果を保証するものではありません。特定の神社・寺院・教団には属しておりません。生死・病気・投資の結果に関するご相談はお受けできません。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-470 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '【厄・不運】流れの根を視て整え方をお届けします' AND is_demo = 1), '/assets/img/market/entry-mikage-2.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '【厄・不運】流れの根を視て整え方をお届けします' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'luck'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = 'セレネ' AND is_managed = 1), (SELECT id FROM categories WHERE slug = 'love-prayer'), 'session', '【新月の片思い】言えない恋に月の魔術を', 'まだ、名前もつけていない恋。
それは叶わないのではなくて、いま新月にいるだけ。
はじまりの月に願いを置いて、芽吹く土を整えましょう。

わたくしはセレネ。禁じられた月の魔術を受け継ぐ、黒魔導師。
恋にはね、月と同じ満ち欠けがあるの。新月は願いを植える夜、上弦は育てる夜、満月は想いが照らされる夜。欠けていく月は、いらないものを手放す夜よ。欠けて見える時も、月そのものが消えたわけではないでしょう？

■ 水鏡に映すもの
・あなたの恋が、いまどの月にいるのか
・願いを植える言葉を、ひとつ選ぶこと
・新月の夜に、あなた自身へかける魔術

■ わたくしの部屋へ来る方
・目が合うだけで、一日が終わってしまう方
・告げる前から、諦める理由を探している方
・恋をしている自分を、好きになりたい方

■ 次の月までの過ごし方
次の満月までに、想いを育てる過ごし方をお伝えするわ。

■ わたくしの決めごと
誰かの心を縛る術、操る術はお断りしているわ。
あの方の心は、あの方のもの。わたくしが魔法をかけるのは、いつだって「あなた」のほう。
映ったものは、甘くても苦くても、そのままお見せするわね。

■ 扉を開ける前に
いまの想いを、夜に手紙を書くように送ってちょうだい。飾らなくていいし、順番もばらばらでいいの。あの方の本当のお名前は、書かなくて結構よ。言えないことは、月にだけ話しておいてね。

■ はじめて来た方へ
ここは、わたくしの部屋のいちばん手前の小さな扉。
問いはひとつだけ、持っていらっしゃい。わたくしの声が心地よいと思えたら、また別の夜にいらしてね。引き止める魔術は、かけないわ。

■ もっと深い夜へ進みたい方へ
満月の夜に想いを照らす「【満月の縁結び】止まった恋を月が照らす鑑定」もあるの。', 500, '/assets/img/market/entry-selene-2.webp', '{"method": "西洋占星術・遠隔での月魔術", "schedule": "お申し込みから 7 日以内（日程はメッセージでご相談）", "scope": "1 回（約 15 分）・ご報告の文章（約 500 字）", "report_method": "メッセージ（文章）"}', 'お相手の気持ちや行動を変えることをお約束するものではありません。結果や効果を保証するものでもありません。生死・病気・妊娠に関するご相談はお受けできません。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-517 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '【新月の片思い】言えない恋に月の魔術を' AND is_demo = 1), '/assets/img/market/entry-selene-2.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '【新月の片思い】言えない恋に月の魔術を' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'love'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '【新月の片思い】言えない恋に月の魔術を' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'enmusubi'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '星海セイラン' AND is_managed = 1), (SELECT id FROM categories WHERE slug = 'spiritual-reading'), 'delivery', '【魂の故郷】あなたの星を探すリーディング', '受信しました。少し遠い星からです。
「どこにいても、よそから来た気がする」
その懐かしさの正体を、星図の上で探してみます。

わたしは眠るたびに、星の海へ渡ります。そこには光の信号がたくさん流れていて、あなた宛てのものは、少しだけ色が違います。
起きたら、それを地上の言葉に訳します。通訳みたいなお仕事です。

■ 最初の 1 行に、結論を書きます
信号はふわふわ。でも、答えは短くはっきり。つづきは、星図を広げるみたいにゆっくり読んでください。

■ 解読すること
・あなたの魂が、最初に光った星のようす
・そこから持ってきた、得意なこと
・地球で落ち着ける場所のヒント

■ こんな方へ
・周りとの違いを、ずっと感じてきた方
・夜空を見ると、胸がきゅっとなる方
・自分の居場所を探している方

■ 受け取ったあとに
「違う」と感じていたところが、持ってきた荷物に見えてきます。

■ ノイズのときは
通信の状態によっては、うまく聞こえないことがあります。
そのときは「ノイズでした」と正直にお返しします。ないものを、あることにはしません。聞こえたところまでを、そのままお渡しします。

■ 送ってほしいこと
聞きたいことを 1 つ、短くどうぞ。「なんとなく」でも大丈夫です。周波数を合わせる手がかりになります。書きたくないことは、書かなくて平気です。

■ はじめての通信の方へ
これは、わたしとの電波が合うかをためす、短い通信です。
「合うかも」と思ったら、次はもう少し長い通信を。合わなかったら、そっと切ってくださいね。

■ 信号をもっと細かく読みたい方へ
「魂の航路図　使命リーディング」で、航路をくわしく読めます。', 500, '/assets/img/market/entry-seiran-2.webp', '{"method": "チャネリング", "required_info": "お名前（ニックネーム可）・懐かしいと感じるもの", "delivery_format": "テキスト（約 700 字）", "delivery_days": "5 日以内"}', '結果や効果を保証するものではありません。受け取り方はご自身でお決めください。生死・病気・投資の結果に関するご相談はお受けできません。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-564 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '【魂の故郷】あなたの星を探すリーディング' AND is_demo = 1), '/assets/img/market/entry-seiran-2.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '【魂の故郷】あなたの星を探すリーディング' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'future'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '【魂の故郷】あなたの星を探すリーディング' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'healing'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '朝比奈透子' AND is_managed = 1), (SELECT id FROM categories WHERE slug = 'marriage'), 'delivery', 'この人と結婚しますか？視えたまま話します', '「この人と結婚して、本当に大丈夫？」
良いことも、言いにくいことも、視えたまま全部お話しします。
あとから小出しにはしません。

■ 私の方針
言いにくいことほど、先に言います。あとから小出しにされるほうが、しんどいでしょう？
そのかわり、言いっぱなしにはしません。厳しいことをお伝えする時も、あなたの味方でいることは変わりません。ご近所の先生に話すつもりで、気楽に書いてくださいね。

■ 視ること
・結婚へ進む流れが、いまあるかどうか
・暮らしを共にしたとき、ぶつかりやすいところ
・二人に必要な話し合い

■ 得意なご相談
・プロポーズを受けたけれど、迷っている
・長く付き合って、話が進まない
・相手の家族のことが気になる

■ 鑑定のあとに
結婚する前に二人で話しておくことが、具体的に分かります。

■ お約束
「じゃあ、明日からどうする？」まで、かならず書きます。視えたことをお伝えして終わり、にはしません。

■ お受けしていないこと
妊娠の有無や時期、病気のこと、生き死にのことは視ません。お医者さまなど、専門の方にご相談くださいね。

■ 書いてほしいこと
いまの状況と、いちばん聞きたいことをひとつ。箇条書きで十分です。相手の方の実名や、勤め先の名前はいりません。

■ はじめての方へ
まずは私の話し方が合うかどうか、気軽に試してみてください。
ひとつのご質問に、正直にひとつお答えします。もっと聞きたくなったら、その時にまた声をかけてくださいね。こちらから無理におすすめすることはありません。

■ もっと詳しく知りたい方へ
一年の流れを月ごとにお話しする「わが家の一年　運勢だより」もあります。', 500, '/assets/img/market/entry-toko-2.webp', '{"method": "霊視・タロット", "required_info": "お二人の関係・お名前（ニックネーム可）・気になっていること", "delivery_format": "カードの写真 + テキスト（約 700 字）", "delivery_days": "5 日以内"}', '結果や効果を保証するものではありません。妊娠の有無や時期・病気・生死に関する判断はいたしません。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-611 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = 'この人と結婚しますか？視えたまま話します' AND is_demo = 1), '/assets/img/market/entry-toko-2.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = 'この人と結婚しますか？視えたまま話します' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'love'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = 'この人と結婚しますか？視えたまま話します' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'future'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '星見透' AND is_managed = 1), (SELECT id FROM categories WHERE slug = 'reishi'), 'delivery', '生きづらさの根っこを、責めずに読みます', 'みんなが普通にできることが、自分には重たい。
部屋の灯りを落としても、その考えだけが残っている。
なぜ苦しいのかを責めずに、静かにほどいていきます。

僕も、人の気持ちに気づきすぎる自分と、長く付き合ってきました。だから「気にしすぎだよ」とは言いません。
夜の書斎で小さな灯りをつけて、温かいお茶を淹れて、カードを広げています。うまく説明できなくても、「なんとなく、しんどい」だけで届きます。

■ カードで読むこと
・苦しさが、いつもどこから始まるのか
・ずっと守ってきた、大切なもの
・少しだけ楽に息ができる場所

■ こんな夜に
・「甘え」という言葉が、頭から離れない
・頑張り方が、もう分からない
・自分のことを、誰かに説明するのがつらい

■ 読み終えたら
自分を責める言葉が、ひとつ減りますように。

■ 大切にしていること
急かしません。否定しません。「もっとこうすべき」とも言いません。
カードに映ったものを、あなたのペースで読めるように、静かな言葉で書きます。お返事は、しなくても大丈夫です。

鑑定は、医療やカウンセリングの代わりになるものではありません。つらさが続くときは、身近な人や専門の窓口も頼ってくださいね。

■ 書けるところだけで大丈夫です
長く書けない日は、ひとことだけでも。誰のことか分かるような名前は、伏せておいてください。

■ はじめての方へ
これは、短い手紙をひとつお届けするくらいの、小さな鑑定です。
合わないと感じたら、そこで閉じてしまってかまいません。またしんどい夜が来たら、思い出してもらえたら十分です。

■ ほかの夜のために
感じ取る力の置き場所を探す「繊細さは、あなたの才能。活きる場所を読む」もあります。', 500, '/assets/img/market/entry-toru-2.webp', '{"method": "霊視・タロット", "required_info": "書ける範囲のご相談・お名前（ニックネーム可）", "delivery_format": "カードの写真 + テキスト（約 700 字）", "delivery_days": "5 日以内"}', '占いとしての対話です。医療やカウンセリングに代わるものではありません。結果や効果を保証するものではありません。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-658 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '生きづらさの根っこを、責めずに読みます' AND is_demo = 1), '/assets/img/market/entry-toru-2.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '生きづらさの根っこを、責めずに読みます' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'healing'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '生きづらさの根っこを、責めずに読みます' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'future'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '尸ノ宮' AND is_managed = 1), (SELECT id FROM categories WHERE slug = 'prayer-other'), 'session', '【未練】忘れられぬ想いを札に移す　未練封じ', '【呪禁蔵 受付】
終わったのに、終わっていない想いがある。
恥じるものではない。蔵の棚の多くは、それで埋まっている。

取扱区分: 未練

■ 業務上の規則
一、誰かを呪う依頼は受理しない。
二、他人同士の縁を裂く依頼も受理しない。扱うのは、依頼人自身の側の結び目のみ。
三、調べて何もなければ「何もなし」と記す。実のところ、その記録は多い。
四、期限で急かさない。蔵は逃げない。

■ 業務内容
・想いの中身の聞き取りと、区分け
・執着を札に移し、封をする儀
・納めた棚番と、封の記録

■ 該当する方
・消せない写真や、連絡先がある方
・相手の近況を、つい調べてしまう方
・忘れるのではなく、しまっておきたい方

■ 記録の後
想いは消えない。ただし、置き場所が決まる。

■ 記録の流れ
依頼の受理、検分または儀、帳面への記録、記録の写しの送付。以上の順に行う。
結果は誠実に記す。怖がらせるための加筆はしない。

■ 備考
暗い場所だが、怖がる必要はない。身の危険を感じる相手がいる場合は、蔵ではなく、先に警察や公的な窓口へ。

■ 提出事項
経緯を簡潔に記すこと。相手の実名、住所、連絡先は不要。書けない箇所は空欄でよい。

■ 初めて来た方へ
本件は、蔵の入口で扱う小さな業務である。一回の依頼につき、扱う案件は一件とする。
記録を読み、ここで足りると判断したなら、それで終了とする。継続の義務はない。

■ 関連する取扱
断った縁に区切りを保ちたい場合は「【結界札】縁切り後の守り　依頼人側に張る」を案内する。', 500, '/assets/img/market/entry-shinomiya-2.webp', '{"method": "遠隔での儀式", "schedule": "お申し込みから 7 日以内（日程はメッセージでご相談）", "scope": "1 回（約 15 分）・ご報告の文章（約 500 字）", "report_method": "メッセージ（文章）"}', '依頼人ご自身の気持ちの区切りのための儀式・鑑定です。他人に害を与えるご依頼はお受けしません。結果や効果を保証するものではありません。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-705 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '【未練】忘れられぬ想いを札に移す　未練封じ' AND is_demo = 1), '/assets/img/market/entry-shinomiya-2.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '【未練】忘れられぬ想いを札に移す　未練封じ' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'love'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '【未練】忘れられぬ想いを札に移す　未練封じ' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'healing'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '月華' AND is_managed = 1), (SELECT id FROM categories WHERE slug = 'love-consult'), 'delivery', '誰を好きでも恋は恋。その行方、視るわよ', 'その恋、誰かに「普通」かどうか聞いたの？
聞かなくていいわ。性別も形も、関係ないもの。
あんたの恋の行方を、まっすぐ視てあげる。

このサロンに来る子はね、みんな外では「大丈夫」って顔をしてるの。だから強がりは、入口に置いていきなさい。

■ アタシのやり方
甘いだけの占いは出さないわ。カードに出たことは、ズバッと言う。そのかわり、突き放したりしない。誰を好きでも、どう生きてても、否定なんてしないわよ。

■ カードで視ること
・二人のあいだに流れてる、本当の空気
・相手に伝わってること、伝わってないこと
・この恋が進みやすい道

■ うちに来る子たち
・好きな人のことを、性別を伏せて話してきた子
・年の差や立場を、気にしてる子
・まず「好き」を、そのまま聞いてほしい子

■ 帰るころには
言い訳しないで「好き」って言えるようになるわよ。

■ 最後に、これだけは
どんなカードが出ても、最後は絶対あんたの味方。
決めるのはあんたよ。アタシは、決められるところまで一緒にいてあげる。急がなくていいから、書けるところだけ書いて送ってきなさい。

■ 送ってほしいこと
グチでもノロケでもいいから、いまの気持ちをそのまま書いてちょうだい。相手の本名はいらないわよ。

■ はじめての子へ
これは、カウンターで一杯だけ、みたいな鑑定よ。
聞きたいことをひとつに絞っていらっしゃい。アタシと合うと思ったら、またおいで。合わなかったら、振り返らずに帰っていいのよ。

■ もう一杯、付き合う？
続けるかどうかで迷ってるなら、「別れる？続ける？今夜答えを出すタロット」もあるわよ。', 500, '/assets/img/market/entry-gekka-2.webp', '{"method": "タロット", "required_info": "いまの恋のこと（書ける範囲で）・お名前（ニックネーム可）", "delivery_format": "カードの写真 + テキスト（約 700 字）", "delivery_days": "5 日以内"}', '結果や効果を保証するものではありません。お相手の気持ちや行動を変えることをお約束するものでもありません。暴力など身の危険があるときは、先に警察や公的な相談窓口へご連絡ください。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-752 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '誰を好きでも恋は恋。その行方、視るわよ' AND is_demo = 1), '/assets/img/market/entry-gekka-2.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '誰を好きでも恋は恋。その行方、視るわよ' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'love'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = 'トゥム・エル' AND is_managed = 1), (SELECT id FROM categories WHERE slug = 'love-consult'), 'delivery', '【音信不通】沈黙の理由を北の精霊に尋ねます', '連絡が来ない理由を、あなたは自分のせいにしていませんか。
風が止まるのには、必ずわけがあります。
その沈黙の向こうを、北の精霊に尋ねます。

私は北の大地に生まれ、森と雪と風の中で、精霊の声を聴いて育った。
風の向きが変わる前には、かならず静けさが来る。その静けさに耳を澄ませ、聴こえたものだけを言葉にする。飾りはつけない。慰めのために、視えたものを曲げることもしない。

■ 精霊に尋ねること
・言葉が途絶えた頃、相手のまわりにあった空気
・沈黙の奥に残っている想い
・こちらから声をかける時か、静かに置く時か

■ こんな方へ
・既読のまま、返事が来ない方
・最後のやり取りを何度も読み返している方
・待つしかないと、自分に言い聞かせてきた方

■ 読み終えたあとに
画面を見つめる夜が終わり、次に自分がすることが決まる。

■ 届け方
短い言葉で、はっきりと書く。
良いことも、そうでないことも、風が運んだままに伝える。
選ぶのは、いつもあなただ。私は風の向きを告げるだけ。

鑑定文の最後の 1 行で、「動く時か、待つ時か」を告げる。

■ 送ってほしいこと
いま起きていることを、三行ほどで書いてくれればいい。
うまくまとめる必要はない。言葉がつかえたところに、風はよく通る。書きたくないことは、書かなくていい。

■ はじめての方へ
これは、私の声が合うかどうかを確かめるための、小さな入口だ。
問いはひとつに絞ってほしい。ひとつの問いには、ひとつの答えを返す。読んでみて、もっと先を知りたいと思った時にだけ、次の扉を叩けばいい。続けて頼むことを、私から求めることはない。

■ より深く知りたい方へ
縁の流れまで整えたい方には、「【縁結び】火と精霊に願いを託す祈祷」を用意している。', 500, '/assets/img/market/entry-tumuel-3.webp', '{"method": "霊視", "required_info": "お二人の関係・連絡が途絶えた時期・お名前（ニックネーム可）", "delivery_format": "テキスト（約 700 字）", "delivery_days": "5 日以内"}', '結果や効果を保証するものではありません。お相手の気持ちや行動を変えることをお約束するものでもありません。生死・病気・投資の結果に関するご相談はお受けできません。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-799 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '【音信不通】沈黙の理由を北の精霊に尋ねます' AND is_demo = 1), '/assets/img/market/entry-tumuel-3.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '【音信不通】沈黙の理由を北の精霊に尋ねます' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'love'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '御影' AND is_managed = 1), (SELECT id FROM categories WHERE slug = 'spiritual-reading'), 'delivery', '【家系の因縁】代々続く流れを神意に伺います', '家族に、なぜか同じ出来事が繰り返される。
それは、どなたかの責任ではございません。
代をさかのぼり、流れの始まりを神意に伺います。

静かな奥の間にて神意をお受けし、人の言葉に整えてお届けすることが、御影の務めにございます。
恐れることはございません。神意とは人を脅すものではなく、足もとを照らす灯と心得ております。罰や祟りを申し立てて、お心を騒がせることはいたしません。

■ 神意に伺いますこと
・繰り返される出来事の、はじまりの姿
・代々受け継がれてきた、良きもの
・あなたさまの代で、結び直せること

■ このようなお悩みの方へ
・親と同じ道をたどっているように感じる方
・家のことを、誰にも相談できずにいる方
・子や孫へ穏やかな家を渡したい方

■ お受け取りののちに
家の流れを責めずに眺め、ご自身にできることを選んでいただけます。

■ お返しの仕方
お受けした言葉は、一通の文にしたためてお返しいたします。
難しい言葉は用いず、日々の暮らしのなかで何をお心がけいただけばよいかまで、順を追ってお伝え申し上げます。
急ぎお決めいただくことは、何ひとつございません。

■ お書き添えいただきたいこと
お悩みは、短いお言葉で差し支えございません。順序が整っておらずとも、御影がお汲み取りいたします。お話しになりにくいことは、どうぞお伏せのままで結構でございます。

■ はじめてお越しの方へ
こちらは、御影の言葉がお心に沿うかをお確かめいただくための、ささやかな入口にございます。
まずはお尋ねをお一つに絞り、お預けくださいませ。続けてのお申し込みを、こちらからお願い申し上げることはございません。

■ より深くお尋ねになりたい方へ
さらに詳しくは「家系の流れを拝見する霊視」にて承ります。', 500, '/assets/img/market/entry-mikage-3.webp', '{"method": "霊視", "required_info": "ご家族について気にかかること・お名前（ニックネーム可）", "delivery_format": "テキスト（約 700 字）", "delivery_days": "5 日以内"}', '結果や効果を保証するものではありません。特定の神社・寺院・教団には属しておりません。生死・病気・投資の結果に関するご相談はお受けできません。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-846 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '【家系の因縁】代々続く流れを神意に伺います' AND is_demo = 1), '/assets/img/market/entry-mikage-3.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '【家系の因縁】代々続く流れを神意に伺います' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'relation'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '【家系の因縁】代々続く流れを神意に伺います' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'luck'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = 'セレネ' AND is_managed = 1), (SELECT id FROM categories WHERE slug = 'love-consult'), 'delivery', '【満月の縁結び】止まった恋を月が照らす鑑定', '恋が止まって見える夜は、終わりの夜とは限らないの。
満ちる前の月は、いちばんゆっくり進むものよ。
満ちる月のもとで、あなたの恋の現在地を照らしましょう。

わたくしはセレネ。禁じられた月の魔術を受け継ぐ、黒魔導師。
恋にはね、月と同じ満ち欠けがあるの。新月は願いを植える夜、上弦は育てる夜、満月は想いが照らされる夜。欠けていく月は、いらないものを手放す夜よ。欠けて見える時も、月そのものが消えたわけではないでしょう？

■ 水鏡に映すもの
・あなたの恋が、止まっている場所
・満ちるために、足りないひと雫
・月が満ちる頃に、向き合うとよいこと

■ わたくしの部屋へ来る方
・進展のないまま、季節が変わった方
・出会いの気配から、遠ざかっている方
・もう一度、恋を動かしたい方

■ 次の月までの過ごし方
次の満月の夜にひとりでできる、小さな儀式をお渡しするわ。

■ わたくしの決めごと
誰かの心を縛る術、操る術はお断りしているわ。
あの方の心は、あの方のもの。わたくしが魔法をかけるのは、いつだって「あなた」のほう。
映ったものは、甘くても苦くても、そのままお見せするわね。

■ 扉を開ける前に
いまの想いを、夜に手紙を書くように送ってちょうだい。飾らなくていいし、順番もばらばらでいいの。あの方の本当のお名前は、書かなくて結構よ。言えないことは、月にだけ話しておいてね。

■ はじめて来た方へ
ここは、わたくしの部屋のいちばん手前の小さな扉。
問いはひとつだけ、持っていらっしゃい。わたくしの声が心地よいと思えたら、また別の夜にいらしてね。引き止める魔術は、かけないわ。

■ もっと深い夜へ進みたい方へ
儀式まで望む方には「新月の黒魔術　恋の願いを植える儀式」もあるの。', 500, '/assets/img/market/entry-selene-3.webp', '{"method": "西洋占星術・月魔術", "required_info": "生年月日・いまの恋の様子・お名前（ニックネーム可）", "delivery_format": "テキスト（約 700 字）", "delivery_days": "5 日以内"}', 'お相手の気持ちや行動を変えることをお約束するものではありません。結果や効果を保証するものでもありません。生死・病気・妊娠に関するご相談はお受けできません。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-893 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '【満月の縁結び】止まった恋を月が照らす鑑定' AND is_demo = 1), '/assets/img/market/entry-selene-3.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '【満月の縁結び】止まった恋を月が照らす鑑定' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'enmusubi'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '【満月の縁結び】止まった恋を月が照らす鑑定' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'love'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '星海セイラン' AND is_managed = 1), (SELECT id FROM categories WHERE slug = 'love-consult'), 'delivery', '【二人の距離】引き合う星軌道を解読します', '受信しました。二つの星の、軌道の記録です。
「近づいたと思うと、また離れてしまうのはなぜ？」
二人の軌道が重なる時期を、読んでみます。

わたしは眠るたびに、星の海へ渡ります。そこには光の信号がたくさん流れていて、あなた宛てのものは、少しだけ色が違います。
起きたら、それを地上の言葉に訳します。通訳みたいなお仕事です。

■ 最初の 1 行に、結論を書きます
信号はふわふわ。でも、答えは短くはっきり。つづきは、星図を広げるみたいにゆっくり読んでください。

■ 解読すること
・二人を引き合わせている力の種類
・離れるときに起きていること
・軌道が近づく時期の目安

■ こんな方へ
・会えばたのしいのに、続かない二人の方
・相手のペースが読めない方
・待つ時間を、不安だけで埋めたくない方

■ 受け取ったあとに
離れる時期を「終わり」と決めつけずに、過ごし方を選べます。

■ ノイズのときは
通信の状態によっては、うまく聞こえないことがあります。
そのときは「ノイズでした」と正直にお返しします。ないものを、あることにはしません。聞こえたところまでを、そのままお渡しします。

■ 送ってほしいこと
聞きたいことを 1 つ、短くどうぞ。「なんとなく」でも大丈夫です。周波数を合わせる手がかりになります。書きたくないことは、書かなくて平気です。

■ はじめての通信の方へ
これは、わたしとの電波が合うかをためす、短い通信です。
「合うかも」と思ったら、次はもう少し長い通信を。合わなかったら、そっと切ってくださいね。

■ 信号をもっと細かく読みたい方へ
「離れたあの人の想い　星間通信」で、お相手の側の信号も読めます。', 500, '/assets/img/market/entry-seiran-3.webp', '{"method": "西洋占星術・チャネリング", "required_info": "お二人の生年月日（分かる範囲で）・関係・お名前（ニックネーム可）", "delivery_format": "テキスト（約 700 字）", "delivery_days": "5 日以内"}', '結果や効果を保証するものではありません。受け取り方はご自身でお決めください。生死・病気・投資の結果に関するご相談はお受けできません。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-940 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '【二人の距離】引き合う星軌道を解読します' AND is_demo = 1), '/assets/img/market/entry-seiran-3.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '【二人の距離】引き合う星軌道を解読します' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'love'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '【二人の距離】引き合う星軌道を解読します' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'relation'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '朝比奈透子' AND is_managed = 1), (SELECT id FROM categories WHERE slug = 'love-consult'), 'delivery', '運命の人とはいつ出会う？すべて話します', '「私に、いい人なんて本当にいるの？」
いつ、どんな場所で、どんな人と。視えた輪郭をお話しします。
期待だけを持たせるような言い方はしません。

■ 私の方針
言いにくいことほど、先に言います。あとから小出しにされるほうが、しんどいでしょう？
そのかわり、言いっぱなしにはしません。厳しいことをお伝えする時も、あなたの味方でいることは変わりません。ご近所の先生に話すつもりで、気楽に書いてくださいね。

■ 視ること
・出会いが動きやすい時期
・ご縁のある場所や、きっかけ
・その人の雰囲気と、見落としやすい点

■ 得意なご相談
・職場と家の往復で、出会いがない
・婚活に少し疲れてしまった
・いつも似た人を選んでしまう

■ 鑑定のあとに
待つだけではなく、今月どこへ出かけるかまで決められます。

■ お約束
「じゃあ、明日からどうする？」まで、かならず書きます。視えたことをお伝えして終わり、にはしません。

■ お受けしていないこと
妊娠の有無や時期、病気のこと、生き死にのことは視ません。お医者さまなど、専門の方にご相談くださいね。

■ 書いてほしいこと
いまの状況と、いちばん聞きたいことをひとつ。箇条書きで十分です。相手の方の実名や、勤め先の名前はいりません。

■ はじめての方へ
まずは私の話し方が合うかどうか、気軽に試してみてください。
ひとつのご質問に、正直にひとつお答えします。もっと聞きたくなったら、その時にまた声をかけてくださいね。こちらから無理におすすめすることはありません。

■ もっと詳しく知りたい方へ
一年の流れを月ごとにお話しする「わが家の一年　運勢だより」もあります。', 500, '/assets/img/market/entry-toko-3.webp', '{"method": "霊視・西洋占星術", "required_info": "生年月日・いまの暮らしの様子・お名前（ニックネーム可）", "delivery_format": "テキスト（約 700 字）", "delivery_days": "5 日以内"}', '結果や効果を保証するものではありません。妊娠の有無や時期・病気・生死に関する判断はいたしません。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-987 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '運命の人とはいつ出会う？すべて話します' AND is_demo = 1), '/assets/img/market/entry-toko-3.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '運命の人とはいつ出会う？すべて話します' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'enmusubi'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '運命の人とはいつ出会う？すべて話します' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'love'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '星見透' AND is_managed = 1), (SELECT id FROM categories WHERE slug = 'tarot'), 'delivery', '人の気持ちをもらいすぎる夜の境界線タロット', '誰かの不機嫌が、自分のせいに思えてしまう。
家に帰っても、その人の表情がついてくる。
相手の感情と自分の感情のあいだに、そっと線を引きます。

僕も、人の気持ちに気づきすぎる自分と、長く付き合ってきました。だから「気にしすぎだよ」とは言いません。
夜の書斎で小さな灯りをつけて、温かいお茶を淹れて、カードを広げています。うまく説明できなくても、「なんとなく、しんどい」だけで届きます。

■ カードで読むこと
・いま抱えている気持ちの、本当の持ち主
・境界がにじみやすい相手や場面
・やわらかく線を引くための言葉

■ こんな夜に
・相談を聞いたあと、動けなくなる
・頼まれると断れない
・人混みに出ただけで、くたびれる

■ 読み終えたら
「これは、あの人の気持ち」と、静かに返せるように。

■ 大切にしていること
急かしません。否定しません。「もっとこうすべき」とも言いません。
カードに映ったものを、あなたのペースで読めるように、静かな言葉で書きます。お返事は、しなくても大丈夫です。

鑑定は、医療やカウンセリングの代わりになるものではありません。つらさが続くときは、身近な人や専門の窓口も頼ってくださいね。

■ 書けるところだけで大丈夫です
長く書けない日は、ひとことだけでも。誰のことか分かるような名前は、伏せておいてください。

■ はじめての方へ
これは、短い手紙をひとつお届けするくらいの、小さな鑑定です。
合わないと感じたら、そこで閉じてしまってかまいません。またしんどい夜が来たら、思い出してもらえたら十分です。

■ ほかの夜のために
働く場所での疲れには、「職場でいつも消耗する人へ、静かなタロット」も置いてあります。', 500, '/assets/img/market/entry-toru-3.webp', '{"method": "タロット", "required_info": "気になっている相手や場面（実名は不要）", "delivery_format": "カードの写真 + テキスト（約 700 字）", "delivery_days": "5 日以内"}', '占いとしての対話です。医療やカウンセリングに代わるものではありません。結果や効果を保証するものではありません。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-1034 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '人の気持ちをもらいすぎる夜の境界線タロット' AND is_demo = 1), '/assets/img/market/entry-toru-3.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '人の気持ちをもらいすぎる夜の境界線タロット' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'relation'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '人の気持ちをもらいすぎる夜の境界線タロット' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'healing'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '尸ノ宮' AND is_managed = 1), (SELECT id FROM categories WHERE slug = 'prayer-other'), 'session', '【職場・隣人】静かに距離を置く　縁切りの儀', '【呪禁蔵 受付】
毎日顔を合わせる相手とは、断ち切るだけでは済まない。
必要なのは、依頼人の側に引く一本の線である。

取扱区分: 悪縁（近接）

■ 業務上の規則
一、誰かを呪う依頼は受理しない。
二、他人同士の縁を裂く依頼も受理しない。扱うのは、依頼人自身の側の結び目のみ。
三、調べて何もなければ「何もなし」と記す。実のところ、その記録は多い。
四、期限で急かさない。蔵は逃げない。

■ 業務内容
・相手との間で、絡んでいる箇所の検分
・依頼人の側に、距離の線を引く儀
・日々の接し方についての記録

■ 該当する方
・職場に、どうしても合わない相手がいる方
・近隣との付き合いに、疲れた方
・引っ越しも退職も、今はできない方

■ 記録の後
相手は変えない。こちらの立ち位置が決まる。

■ 記録の流れ
依頼の受理、検分または儀、帳面への記録、記録の写しの送付。以上の順に行う。
結果は誠実に記す。怖がらせるための加筆はしない。

■ 備考
暗い場所だが、怖がる必要はない。身の危険を感じる相手がいる場合は、蔵ではなく、先に警察や公的な窓口へ。

■ 提出事項
経緯を簡潔に記すこと。相手の実名、住所、連絡先は不要。書けない箇所は空欄でよい。

■ 初めて来た方へ
本件は、蔵の入口で扱う小さな業務である。一回の依頼につき、扱う案件は一件とする。
記録を読み、ここで足りると判断したなら、それで終了とする。継続の義務はない。

■ 関連する取扱
断った縁に区切りを保ちたい場合は「【結界札】縁切り後の守り　依頼人側に張る」を案内する。', 500, '/assets/img/market/entry-shinomiya-3.webp', '{"method": "遠隔での儀式", "schedule": "お申し込みから 7 日以内（日程はメッセージでご相談）", "scope": "1 回（約 15 分）・ご報告の文章（約 500 字）", "report_method": "メッセージ（文章）"}', '依頼人ご自身の気持ちの区切りのための儀式・鑑定です。他人に害を与えるご依頼はお受けしません。結果や効果を保証するものではありません。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-1081 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '【職場・隣人】静かに距離を置く　縁切りの儀' AND is_demo = 1), '/assets/img/market/entry-shinomiya-3.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '【職場・隣人】静かに距離を置く　縁切りの儀' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'relation'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '【職場・隣人】静かに距離を置く　縁切りの儀' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'work'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '月華' AND is_managed = 1), (SELECT id FROM categories WHERE slug = 'love-consult'), 'delivery', 'ここだけの秘密の恋、否定しないで聞くわよ', 'それ、ずっとひとりで抱えてきたの？
よく頑張ったわね。ここでは、説教はしないわ。
誰にも言えない恋、聞くだけじゃなくて、その先も視るわよ。

このサロンに来る子はね、みんな外では「大丈夫」って顔をしてるの。だから強がりは、入口に置いていきなさい。

■ アタシのやり方
甘いだけの占いは出さないわ。カードに出たことは、ズバッと言う。そのかわり、突き放したりしない。誰を好きでも、どう生きてても、否定なんてしないわよ。

■ カードで視ること
・あの人にとっての、あんたの居場所
・あんたが見ないふりしてること
・続けた先と、降りた先の景色

■ うちに来る子たち
・スマホの通知を、いつも隠してる子
・記念日を一緒に過ごせない子
・幸せなのに、帰り道で泣く子

■ 帰るころには
隠す恋でも、自分の気持ちまで隠さなくてよくなるわ。

■ 最後に、これだけは
どんなカードが出ても、最後は絶対あんたの味方。
決めるのはあんたよ。アタシは、決められるところまで一緒にいてあげる。急がなくていいから、書けるところだけ書いて送ってきなさい。

■ 送ってほしいこと
グチでもノロケでもいいから、いまの気持ちをそのまま書いてちょうだい。相手の本名はいらないわよ。

■ はじめての子へ
これは、カウンターで一杯だけ、みたいな鑑定よ。
聞きたいことをひとつに絞っていらっしゃい。アタシと合うと思ったら、またおいで。合わなかったら、振り返らずに帰っていいのよ。

■ もう一杯、付き合う？
続けるかどうかで迷ってるなら、「別れる？続ける？今夜答えを出すタロット」もあるわよ。', 500, '/assets/img/market/entry-gekka-3.webp', '{"method": "タロット・霊視", "required_info": "書ける範囲のご事情（お相手の実名は不要）", "delivery_format": "カードの写真 + テキスト（約 700 字）", "delivery_days": "5 日以内"}', '結果や効果を保証するものではありません。お相手の気持ちや行動を変えることをお約束するものでもありません。暴力など身の危険があるときは、先に警察や公的な相談窓口へご連絡ください。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-1128 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = 'ここだけの秘密の恋、否定しないで聞くわよ' AND is_demo = 1), '/assets/img/market/entry-gekka-3.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = 'ここだけの秘密の恋、否定しないで聞くわよ' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'love'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = 'ここだけの秘密の恋、否定しないで聞くわよ' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'healing'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = 'トゥム・エル' AND is_managed = 1), (SELECT id FROM categories WHERE slug = 'love-consult'), 'delivery', '【本音】あの人の胸の奥を精霊に聴く', '優しい言葉なのに、なぜか胸がざわつく。
それは考えすぎではなく、言葉の下の流れを感じているからだ。
言葉にされていない 3 つの本音を、精霊とともに聴く。

私は北の大地に生まれ、森と雪と風の中で、精霊の声を聴いて育った。
風の向きが変わる前には、かならず静けさが来る。その静けさに耳を澄ませ、聴こえたものだけを言葉にする。飾りはつけない。慰めのために、視えたものを曲げることもしない。

■ 精霊に尋ねること
・いま、あなたをどう感じているか
・言えずに飲み込んでいること
・これからの関係に向けている気持ち

■ こんな方へ
・相手の言葉と態度が、食い違って見える方
・聞きたいけれど、聞いて壊すのが怖い方
・都合のいい解釈をやめたい方

■ 読み終えたあとに
推測をやめて、目の前の相手と向き合う支度ができる。

■ 届け方
短い言葉で、はっきりと書く。
良いことも、そうでないことも、風が運んだままに伝える。
選ぶのは、いつもあなただ。私は風の向きを告げるだけ。

鑑定文の最後の 1 行で、「動く時か、待つ時か」を告げる。

■ 送ってほしいこと
いま起きていることを、三行ほどで書いてくれればいい。
うまくまとめる必要はない。言葉がつかえたところに、風はよく通る。書きたくないことは、書かなくていい。

■ はじめての方へ
これは、私の声が合うかどうかを確かめるための、小さな入口だ。
問いはひとつに絞ってほしい。ひとつの問いには、ひとつの答えを返す。読んでみて、もっと先を知りたいと思った時にだけ、次の扉を叩けばいい。続けて頼むことを、私から求めることはない。

■ より深く知りたい方へ
縁の流れまで整えたい方には、「【縁結び】火と精霊に願いを託す祈祷」を用意している。', 500, '/assets/img/market/entry-tumuel-4.webp', '{"method": "霊視・精霊対話", "required_info": "お相手との関係・お名前（ニックネーム可）", "delivery_format": "テキスト（約 700 字）", "delivery_days": "5 日以内"}', '結果や効果を保証するものではありません。お相手の気持ちや行動を変えることをお約束するものでもありません。生死・病気・投資の結果に関するご相談はお受けできません。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-1175 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '【本音】あの人の胸の奥を精霊に聴く' AND is_demo = 1), '/assets/img/market/entry-tumuel-4.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '【本音】あの人の胸の奥を精霊に聴く' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'love'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '御影' AND is_managed = 1), (SELECT id FROM categories WHERE slug = 'prayer-other'), 'session', '【先祖供養】感謝と想いを祈りに込めてお届けします', 'お墓参りに行けていないことを、気に病んでおられませんか。
ご先祖さまは、それをお責めになる方々ではございません。
お伝えしたい感謝と想いを、供養の祈りに込めてお届けします。

静かな奥の間にて神意をお受けし、人の言葉に整えてお届けすることが、御影の務めにございます。
恐れることはございません。神意とは人を脅すものではなく、足もとを照らす灯と心得ております。罰や祟りを申し立てて、お心を騒がせることはいたしません。

■ 神意に伺いますこと
・お伝えになりたい想いを、お言葉に整えます
・御影が静かに供養の祈りを捧げます
・お祈りの折に感じましたことを、文にてご報告します

■ このようなお悩みの方へ
・遠方で、なかなかお参りできない方
・伝えられなかった「ありがとう」がある方
・命日やお彼岸に、手を合わせたい方

■ お受け取りののちに
心残りがやわらぎ、日々の暮らしのなかで自然に手を合わせていただけます。

■ お返しの仕方
お受けした言葉は、一通の文にしたためてお返しいたします。
難しい言葉は用いず、日々の暮らしのなかで何をお心がけいただけばよいかまで、順を追ってお伝え申し上げます。
急ぎお決めいただくことは、何ひとつございません。

■ お書き添えいただきたいこと
お悩みは、短いお言葉で差し支えございません。順序が整っておらずとも、御影がお汲み取りいたします。お話しになりにくいことは、どうぞお伏せのままで結構でございます。

■ はじめてお越しの方へ
こちらは、御影の言葉がお心に沿うかをお確かめいただくための、ささやかな入口にございます。
まずはお尋ねをお一つに絞り、お預けくださいませ。続けてのお申し込みを、こちらからお願い申し上げることはございません。

■ より深くお尋ねになりたい方へ
お時間をかけたご供養は「ご先祖さまへの感謝の供養」にて承ります。', 500, '/assets/img/market/entry-mikage-4.webp', '{"method": "遠隔でのご供養", "schedule": "お申し込みから 7 日以内（日程はメッセージでご相談）", "scope": "1 回（約 15 分）・ご報告の文章（約 500 字）", "report_method": "メッセージ（文章）"}', '結果や効果を保証するものではありません。特定の神社・寺院・教団には属しておりません。生死・病気・投資の結果に関するご相談はお受けできません。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-1222 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '【先祖供養】感謝と想いを祈りに込めてお届けします' AND is_demo = 1), '/assets/img/market/entry-mikage-4.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '【先祖供養】感謝と想いを祈りに込めてお届けします' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'healing'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '【先祖供養】感謝と想いを祈りに込めてお届けします' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'luck'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = 'セレネ' AND is_managed = 1), (SELECT id FROM categories WHERE slug = 'reunion-consult'), 'delivery', '【復縁】欠けた月は再び満ちるか、魔術霊視', '終わったはずの恋が、まだ胸で光っている。
それは弱さではなくて、月が欠けきっていないしるし。
再び満ちる流れがあるのか、その時期とともに視てあげる。

わたくしはセレネ。禁じられた月の魔術を受け継ぐ、黒魔導師。
恋にはね、月と同じ満ち欠けがあるの。新月は願いを植える夜、上弦は育てる夜、満月は想いが照らされる夜。欠けていく月は、いらないものを手放す夜よ。欠けて見える時も、月そのものが消えたわけではないでしょう？

■ 水鏡に映すもの
・二人の月が、いま欠けている形
・あの方に残っている、あなたの面影
・満ち直す流れと、その頃合い

■ わたくしの部屋へ来る方
・別れた日のことを、まだ話せない方
・連絡をするか、しないかで揺れている方
・戻れないなら、きちんと終わらせたい方

■ 次の月までの過ごし方
次の新月まで、追わずに自分を満たす過ごし方をお伝えするわ。

■ わたくしの決めごと
誰かの心を縛る術、操る術はお断りしているわ。
あの方の心は、あの方のもの。わたくしが魔法をかけるのは、いつだって「あなた」のほう。
映ったものは、甘くても苦くても、そのままお見せするわね。

■ 扉を開ける前に
いまの想いを、夜に手紙を書くように送ってちょうだい。飾らなくていいし、順番もばらばらでいいの。あの方の本当のお名前は、書かなくて結構よ。言えないことは、月にだけ話しておいてね。

■ はじめて来た方へ
ここは、わたくしの部屋のいちばん手前の小さな扉。
問いはひとつだけ、持っていらっしゃい。わたくしの声が心地よいと思えたら、また別の夜にいらしてね。引き止める魔術は、かけないわ。

■ もっと深い夜へ進みたい方へ
満月の夜に想いを照らす「【満月の縁結び】止まった恋を月が照らす鑑定」もあるの。', 500, '/assets/img/market/entry-selene-4.webp', '{"method": "タロット・霊視", "required_info": "別れの時期と経緯・お名前（ニックネーム可）", "delivery_format": "カードの写真 + テキスト（約 700 字）", "delivery_days": "5 日以内"}', 'お相手の気持ちや行動を変えることをお約束するものではありません。結果や効果を保証するものでもありません。生死・病気・妊娠に関するご相談はお受けできません。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-1269 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '【復縁】欠けた月は再び満ちるか、魔術霊視' AND is_demo = 1), '/assets/img/market/entry-selene-4.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '【復縁】欠けた月は再び満ちるか、魔術霊視' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'love'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '星海セイラン' AND is_managed = 1), (SELECT id FROM categories WHERE slug = 'love-consult'), 'delivery', '【離れた人の想い】星間通信で受信します', '受信しました。遠くからの、小さな波です。
「あの人は、いま何を想っているの？」
離れた相手から届く想いの波を、言葉に訳します。

わたしは眠るたびに、星の海へ渡ります。そこには光の信号がたくさん流れていて、あなた宛てのものは、少しだけ色が違います。
起きたら、それを地上の言葉に訳します。通訳みたいなお仕事です。

■ 最初の 1 行に、結論を書きます
信号はふわふわ。でも、答えは短くはっきり。つづきは、星図を広げるみたいにゆっくり読んでください。

■ 解読すること
・お相手のほうから届いている波の色
・言葉になる前の、想いの中身
・こちらから送るとよい返信のかたち

■ こんな方へ
・遠距離や、会えない事情のある方
・連絡のとれない人を気にかけている方
・ケンカ別れのまま、時間が経った方

■ 受け取ったあとに
想像でいっぱいだった頭が静かになり、送る言葉を選べます。

■ ノイズのときは
通信の状態によっては、うまく聞こえないことがあります。
そのときは「ノイズでした」と正直にお返しします。ないものを、あることにはしません。聞こえたところまでを、そのままお渡しします。

■ 送ってほしいこと
聞きたいことを 1 つ、短くどうぞ。「なんとなく」でも大丈夫です。周波数を合わせる手がかりになります。書きたくないことは、書かなくて平気です。

■ はじめての通信の方へ
これは、わたしとの電波が合うかをためす、短い通信です。
「合うかも」と思ったら、次はもう少し長い通信を。合わなかったら、そっと切ってくださいね。

■ 信号をもっと細かく読みたい方へ
「離れたあの人の想い　星間通信」で、もっと長い通信を受け取れます。', 500, '/assets/img/market/entry-seiran-4.webp', '{"method": "チャネリング・霊視", "required_info": "お相手との関係・お名前（ニックネーム可）", "delivery_format": "テキスト（約 700 字）", "delivery_days": "5 日以内"}', '結果や効果を保証するものではありません。受け取り方はご自身でお決めください。生死・病気・投資の結果に関するご相談はお受けできません。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-1316 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '【離れた人の想い】星間通信で受信します' AND is_demo = 1), '/assets/img/market/entry-seiran-4.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '【離れた人の想い】星間通信で受信します' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'love'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '朝比奈透子' AND is_managed = 1), (SELECT id FROM categories WHERE slug = 'compatibility'), 'delivery', '夫婦のこれからは？すれ違いの原因を話します', '「このまま、一緒にやっていけるのかな？」
どちらが悪いという話にはしません。でも、遠慮もしません。
すれ違いの原因と、これからの歩み方を視ます。

■ 私の方針
言いにくいことほど、先に言います。あとから小出しにされるほうが、しんどいでしょう？
そのかわり、言いっぱなしにはしません。厳しいことをお伝えする時も、あなたの味方でいることは変わりません。ご近所の先生に話すつもりで、気楽に書いてくださいね。

■ 視ること
・会話が減りはじめたきっかけ
・お相手が言えずにいること
・二人で立て直せるところ、難しいところ

■ 得意なご相談
・会話が用件だけになっている
・家事や育児の分担で、もめてしまう
・離れることも、頭をよぎる

■ 鑑定のあとに
今夜、お相手にかけるひとことが見つかります。

■ お約束
「じゃあ、明日からどうする？」まで、かならず書きます。視えたことをお伝えして終わり、にはしません。

■ お受けしていないこと
妊娠の有無や時期、病気のこと、生き死にのことは視ません。お医者さまなど、専門の方にご相談くださいね。

■ 書いてほしいこと
いまの状況と、いちばん聞きたいことをひとつ。箇条書きで十分です。相手の方の実名や、勤め先の名前はいりません。

■ はじめての方へ
まずは私の話し方が合うかどうか、気軽に試してみてください。
ひとつのご質問に、正直にひとつお答えします。もっと聞きたくなったら、その時にまた声をかけてくださいね。こちらから無理におすすめすることはありません。

■ もっと詳しく知りたい方へ
一年の流れを月ごとにお話しする「わが家の一年　運勢だより」もあります。', 500, '/assets/img/market/entry-toko-4.webp', '{"method": "霊視", "required_info": "ご夫婦の状況・お名前（ニックネーム可）", "delivery_format": "テキスト（約 700 字）", "delivery_days": "5 日以内"}', '結果や効果を保証するものではありません。妊娠の有無や時期・病気・生死に関する判断はいたしません。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-1363 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '夫婦のこれからは？すれ違いの原因を話します' AND is_demo = 1), '/assets/img/market/entry-toko-4.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '夫婦のこれからは？すれ違いの原因を話します' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'relation'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '夫婦のこれからは？すれ違いの原因を話します' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'love'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '星見透' AND is_managed = 1), (SELECT id FROM categories WHERE slug = 'work-consult'), 'delivery', '職場でいつも消耗する人へ、静かなタロット', '仕事そのものより、空気を読むことに疲れてしまう。
帰りの電車で、誰かのため息を思い出している。
気を配りすぎるあなたが、楽に働ける距離を探します。

僕も、人の気持ちに気づきすぎる自分と、長く付き合ってきました。だから「気にしすぎだよ」とは言いません。
夜の書斎で小さな灯りをつけて、温かいお茶を淹れて、カードを広げています。うまく説明できなくても、「なんとなく、しんどい」だけで届きます。

■ カードで読むこと
・職場で、いちばん力を使っているところ
・引き受けなくてもよかった役割
・明日から試せる、小さな距離の取り方

■ こんな夜に
・日曜の夕方になると、気持ちが沈む
・誰かが怒られていると、自分まで苦しい
・頼られるのに、評価されている気がしない

■ 読み終えたら
明日の朝、ひとつだけ手放してから出かけられるように。

■ 大切にしていること
急かしません。否定しません。「もっとこうすべき」とも言いません。
カードに映ったものを、あなたのペースで読めるように、静かな言葉で書きます。お返事は、しなくても大丈夫です。

鑑定は、医療やカウンセリングの代わりになるものではありません。つらさが続くときは、身近な人や専門の窓口も頼ってくださいね。

■ 書けるところだけで大丈夫です
長く書けない日は、ひとことだけでも。誰のことか分かるような名前は、伏せておいてください。

■ はじめての方へ
これは、短い手紙をひとつお届けするくらいの、小さな鑑定です。
合わないと感じたら、そこで閉じてしまってかまいません。またしんどい夜が来たら、思い出してもらえたら十分です。

■ ほかの夜のために
帰ってからの夜には、「人に合わせすぎて、くたびれた夜のタロット」も置いてあります。', 500, '/assets/img/market/entry-toru-4.webp', '{"method": "タロット", "required_info": "職場での状況（会社名や実名は不要）", "delivery_format": "カードの写真 + テキスト（約 700 字）", "delivery_days": "5 日以内"}', '占いとしての対話です。医療やカウンセリングに代わるものではありません。結果や効果を保証するものではありません。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-1410 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '職場でいつも消耗する人へ、静かなタロット' AND is_demo = 1), '/assets/img/market/entry-toru-4.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '職場でいつも消耗する人へ、静かなタロット' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'work'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '職場でいつも消耗する人へ、静かなタロット' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'relation'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '尸ノ宮' AND is_managed = 1), (SELECT id FROM categories WHERE slug = 'spiritual-reading'), 'delivery', '【腐れ縁】切っても戻る縁の因果を調べる', '【呪禁蔵 受付】
切っても戻る縁には、理由がある。
意志が弱いためと片付ける前に、その記録を開く。

取扱区分: 因縁

■ 業務上の規則
一、誰かを呪う依頼は受理しない。
二、他人同士の縁を裂く依頼も受理しない。扱うのは、依頼人自身の側の結び目のみ。
三、調べて何もなければ「何もなし」と記す。実のところ、その記録は多い。
四、期限で急かさない。蔵は逃げない。

■ 業務内容
・縁が最初に結ばれた折の記録
・戻るたびに、繰り返されている型
・断つ場合と、残す場合の見通し

■ 該当する方
・別れと復縁を、何度もくり返す方
・離れると、必ず連絡が来る相手がいる方
・縁の正体を知ってから、決めたい方

■ 記録の後
続けるにせよ断つにせよ、理由を持って選べる。

■ 記録の流れ
依頼の受理、検分または儀、帳面への記録、記録の写しの送付。以上の順に行う。
結果は誠実に記す。怖がらせるための加筆はしない。

■ 備考
暗い場所だが、怖がる必要はない。身の危険を感じる相手がいる場合は、蔵ではなく、先に警察や公的な窓口へ。

■ 提出事項
経緯を簡潔に記すこと。相手の実名、住所、連絡先は不要。書けない箇所は空欄でよい。

■ 初めて来た方へ
本件は、蔵の入口で扱う小さな業務である。一回の依頼につき、扱う案件は一件とする。
記録を読み、ここで足りると判断したなら、それで終了とする。継続の義務はない。

■ 関連する取扱
さらに代をさかのぼる場合は「因縁調べ　くり返す縁の記録」を案内する。', 500, '/assets/img/market/entry-shinomiya-4.webp', '{"method": "霊視・因縁調べ", "required_info": "くり返している関係の経緯・お名前（ニックネーム可）", "delivery_format": "テキスト（約 700 字）", "delivery_days": "5 日以内"}', '依頼人ご自身の気持ちの区切りのための儀式・鑑定です。他人に害を与えるご依頼はお受けしません。結果や効果を保証するものではありません。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-1457 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '【腐れ縁】切っても戻る縁の因果を調べる' AND is_demo = 1), '/assets/img/market/entry-shinomiya-4.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '【腐れ縁】切っても戻る縁の因果を調べる' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'relation'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '【腐れ縁】切っても戻る縁の因果を調べる' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'love'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '月華' AND is_managed = 1), (SELECT id FROM categories WHERE slug = 'tarot'), 'delivery', '別れる？続ける？今夜答えを出すタロット', 'その「もう少し様子見る」、何回目？
責めてるんじゃないの。情があるのも、愛だものね。
でも今夜は、カードと一緒にひとつ答えを出しましょ。

このサロンに来る子はね、みんな外では「大丈夫」って顔をしてるの。だから強がりは、入口に置いていきなさい。

■ アタシのやり方
甘いだけの占いは出さないわ。カードに出たことは、ズバッと言う。そのかわり、突き放したりしない。誰を好きでも、どう生きてても、否定なんてしないわよ。

■ カードで視ること
・続けたら、半年後のあんたの顔
・別れたら、最初に来るもの
・決める前に、相手に言うべきこと

■ うちに来る子たち
・嫌いじゃないけど、好きかも分からない子
・別れ話を、切り出しては戻ってる子
・ひとりになるのが怖いだけかもって子

■ 帰るころには
「なんとなく」じゃなくて、自分で決めたって言えるわよ。

■ 最後に、これだけは
どんなカードが出ても、最後は絶対あんたの味方。
決めるのはあんたよ。アタシは、決められるところまで一緒にいてあげる。急がなくていいから、書けるところだけ書いて送ってきなさい。

■ 送ってほしいこと
グチでもノロケでもいいから、いまの気持ちをそのまま書いてちょうだい。相手の本名はいらないわよ。

■ はじめての子へ
これは、カウンターで一杯だけ、みたいな鑑定よ。
聞きたいことをひとつに絞っていらっしゃい。アタシと合うと思ったら、またおいで。合わなかったら、振り返らずに帰っていいのよ。

■ もう一杯、付き合う？
そのあとの人生まで視るなら、「どん底からの再出発リーディング」もあるわよ。', 500, '/assets/img/market/entry-gekka-4.webp', '{"method": "タロット", "required_info": "いまの関係と、迷っていること", "delivery_format": "カードの写真 + テキスト（約 700 字）", "delivery_days": "5 日以内"}', '結果や効果を保証するものではありません。お相手の気持ちや行動を変えることをお約束するものでもありません。暴力など身の危険があるときは、先に警察や公的な相談窓口へご連絡ください。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-1504 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '別れる？続ける？今夜答えを出すタロット' AND is_demo = 1), '/assets/img/market/entry-gekka-4.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '別れる？続ける？今夜答えを出すタロット' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'love'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '別れる？続ける？今夜答えを出すタロット' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'future'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = 'トゥム・エル' AND is_managed = 1), (SELECT id FROM categories WHERE slug = 'work-consult'), 'delivery', '【仕事】続ける道と離れる道を北の風が視る', '辞めたいと思うのは、逃げではない。
渡り鳥は、寒さに負けたからではなく、時を知って飛び立つ。
続ける道と離れる道、それぞれの先にある景色を視る。

私は北の大地に生まれ、森と雪と風の中で、精霊の声を聴いて育った。
風の向きが変わる前には、かならず静けさが来る。その静けさに耳を澄ませ、聴こえたものだけを言葉にする。飾りはつけない。慰めのために、視えたものを曲げることもしない。

■ 精霊に尋ねること
・いまの場所に、まだ残っている学び
・離れた先に吹いている風
・動くなら、どんな時期が合うのか

■ こんな方へ
・朝、足が重くなる方
・条件は悪くないのに、心が動かない方
・次が決まらず、辞めると言えない方

■ 読み終えたあとに
続けるにしても離れるにしても、自分で選んだと思えるようになる。

■ 届け方
短い言葉で、はっきりと書く。
良いことも、そうでないことも、風が運んだままに伝える。
選ぶのは、いつもあなただ。私は風の向きを告げるだけ。

鑑定文の最後の 1 行で、「動く時か、待つ時か」を告げる。

■ 送ってほしいこと
いま起きていることを、三行ほどで書いてくれればいい。
うまくまとめる必要はない。言葉がつかえたところに、風はよく通る。書きたくないことは、書かなくていい。

■ はじめての方へ
これは、私の声が合うかどうかを確かめるための、小さな入口だ。
問いはひとつに絞ってほしい。ひとつの問いには、ひとつの答えを返す。読んでみて、もっと先を知りたいと思った時にだけ、次の扉を叩けばいい。続けて頼むことを、私から求めることはない。

■ より深く知りたい方へ
決める前に心を整えたい方には、「決断の前夜　焚き火の祈り」を用意している。', 500, '/assets/img/market/entry-tumuel-5.webp', '{"method": "霊視", "required_info": "いまのお仕事の状況（会社名や実名は不要）・お名前（ニックネーム可）", "delivery_format": "テキスト（約 700 字）", "delivery_days": "5 日以内"}', '結果や効果を保証するものではありません。お相手の気持ちや行動を変えることをお約束するものでもありません。生死・病気・投資の結果に関するご相談はお受けできません。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-1551 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '【仕事】続ける道と離れる道を北の風が視る' AND is_demo = 1), '/assets/img/market/entry-tumuel-5.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '【仕事】続ける道と離れる道を北の風が視る' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'work'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '【仕事】続ける道と離れる道を北の風が視る' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'future'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '御影' AND is_managed = 1), (SELECT id FROM categories WHERE slug = 'reishi'), 'delivery', '【住まい】地相・家相から気の巡りをお伝えします', '引っ越してから、どうも落ち着かない。
家が悪いと決めつけることはございません。整え方がございます。
引っ越しや間取りの迷いに、気の巡りからお答えします。

静かな奥の間にて神意をお受けし、人の言葉に整えてお届けすることが、御影の務めにございます。
恐れることはございません。神意とは人を脅すものではなく、足もとを照らす灯と心得ております。罰や祟りを申し立てて、お心を騒がせることはいたしません。

■ 神意に伺いますこと
・お住まいの気の巡りと、滞りやすい場所
・寝室・玄関・水まわりの整え方
・お引っ越しをお考えの折の、方角と時期

■ このようなお悩みの方へ
・引っ越し先を決めかねている方
・間取りのことで家族と意見が分かれる方
・大きな工事をせずに整えたい方

■ お受け取りののちに
家具の置き方や掃除の順など、今日から手をつけられることが分かります。

■ お返しの仕方
お受けした言葉は、一通の文にしたためてお返しいたします。
難しい言葉は用いず、日々の暮らしのなかで何をお心がけいただけばよいかまで、順を追ってお伝え申し上げます。
急ぎお決めいただくことは、何ひとつございません。

■ お書き添えいただきたいこと
お悩みは、短いお言葉で差し支えございません。順序が整っておらずとも、御影がお汲み取りいたします。お話しになりにくいことは、どうぞお伏せのままで結構でございます。

■ はじめてお越しの方へ
こちらは、御影の言葉がお心に沿うかをお確かめいただくための、ささやかな入口にございます。
まずはお尋ねをお一つに絞り、お預けくださいませ。続けてのお申し込みを、こちらからお願い申し上げることはございません。

■ より深くお尋ねになりたい方へ
お部屋の写真も拝見する「お住まいの気を拝見する霊視」もございます。', 500, '/assets/img/market/entry-mikage-5.webp', '{"method": "家相・九星気学", "required_info": "簡単な間取り図（住所の分かるものは不要）・生年月日", "delivery_format": "テキスト（約 700 字）", "delivery_days": "5 日以内"}', '結果や効果を保証するものではありません。特定の神社・寺院・教団には属しておりません。生死・病気・投資の結果に関するご相談はお受けできません。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-1598 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '【住まい】地相・家相から気の巡りをお伝えします' AND is_demo = 1), '/assets/img/market/entry-mikage-5.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '【住まい】地相・家相から気の巡りをお伝えします' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'luck'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '【住まい】地相・家相から気の巡りをお伝えします' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'future'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = 'セレネ' AND is_managed = 1), (SELECT id FROM categories WHERE slug = 'love-consult'), 'delivery', '【秘密の恋】月影に隠した想いを読むタロット', '誰にも言えない恋を、ひとりで抱えてきたのね。
ここでは、正しいかどうかは問わないわ。
夜の静けさの中で、その恋の行方をそっと読み解きましょう。

わたくしはセレネ。禁じられた月の魔術を受け継ぐ、黒魔導師。
恋にはね、月と同じ満ち欠けがあるの。新月は願いを植える夜、上弦は育てる夜、満月は想いが照らされる夜。欠けていく月は、いらないものを手放す夜よ。欠けて見える時も、月そのものが消えたわけではないでしょう？

■ 水鏡に映すもの
・その恋が、あなたに与えているもの
・隠していることで、すり減っているもの
・続けた先と、離れた先の月明かり

■ わたくしの部屋へ来る方
・友人にも打ち明けられない恋をしている方
・幸せと苦しさが、同じ重さになった方
・自分の本心を確かめたい方

■ 次の月までの過ごし方
次の月までに、自分の心を守るための約束をひとつ決めましょう。

■ わたくしの決めごと
誰かの心を縛る術、操る術はお断りしているわ。
あの方の心は、あの方のもの。わたくしが魔法をかけるのは、いつだって「あなた」のほう。
映ったものは、甘くても苦くても、そのままお見せするわね。

■ 扉を開ける前に
いまの想いを、夜に手紙を書くように送ってちょうだい。飾らなくていいし、順番もばらばらでいいの。あの方の本当のお名前は、書かなくて結構よ。言えないことは、月にだけ話しておいてね。

■ はじめて来た方へ
ここは、わたくしの部屋のいちばん手前の小さな扉。
問いはひとつだけ、持っていらっしゃい。わたくしの声が心地よいと思えたら、また別の夜にいらしてね。引き止める魔術は、かけないわ。

■ もっと深い夜へ進みたい方へ
満月の夜に想いを照らす「【満月の縁結び】止まった恋を月が照らす鑑定」もあるの。', 500, '/assets/img/market/entry-selene-5.webp', '{"method": "タロット", "required_info": "お話しできる範囲のご事情（お相手の実名は不要）", "delivery_format": "カードの写真 + テキスト（約 700 字）", "delivery_days": "5 日以内"}', 'お相手の気持ちや行動を変えることをお約束するものではありません。結果や効果を保証するものでもありません。生死・病気・妊娠に関するご相談はお受けできません。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-1645 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '【秘密の恋】月影に隠した想いを読むタロット' AND is_demo = 1), '/assets/img/market/entry-selene-5.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '【秘密の恋】月影に隠した想いを読むタロット' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'love'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '【秘密の恋】月影に隠した想いを読むタロット' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'healing'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '星海セイラン' AND is_managed = 1), (SELECT id FROM categories WHERE slug = 'spiritual-reading'), 'delivery', '【使命】あなたの魂の航海図を解読します', '受信しました。あなた宛ての信号です。
「わたしは何のために生まれたの？」
その答えを、地上の言葉に訳してお届けします。

わたしは眠るたびに、星の海へ渡ります。そこには光の信号がたくさん流れていて、あなた宛てのものは、少しだけ色が違います。
起きたら、それを地上の言葉に訳します。通訳みたいなお仕事です。

■ 最初の 1 行に、結論を書きます
信号はふわふわ。でも、答えは短くはっきり。つづきは、星図を広げるみたいにゆっくり読んでください。

■ 解読すること
・魂が出発するときに決めた、行き先
・これまでの寄り道が持っている意味
・いまの場所から見える、次の灯台

■ こんな方へ
・やりたいことが見つからない方
・がんばっているのに、進んでいる気がしない方
・人生の後半の舵を、決めなおしたい方

■ 受け取ったあとに
大きな使命が、明日できる小さな行動まで縮まります。

■ ノイズのときは
通信の状態によっては、うまく聞こえないことがあります。
そのときは「ノイズでした」と正直にお返しします。ないものを、あることにはしません。聞こえたところまでを、そのままお渡しします。

■ 送ってほしいこと
聞きたいことを 1 つ、短くどうぞ。「なんとなく」でも大丈夫です。周波数を合わせる手がかりになります。書きたくないことは、書かなくて平気です。

■ はじめての通信の方へ
これは、わたしとの電波が合うかをためす、短い通信です。
「合うかも」と思ったら、次はもう少し長い通信を。合わなかったら、そっと切ってくださいね。

■ 信号をもっと細かく読みたい方へ
「魂の航路図　使命リーディング」で、航路をくわしく読めます。', 500, '/assets/img/market/entry-seiran-5.webp', '{"method": "チャネリング・アカシックレコード", "required_info": "お名前（ニックネーム可）・生年月日・気になっていること", "delivery_format": "テキスト（約 700 字）", "delivery_days": "5 日以内"}', '結果や効果を保証するものではありません。受け取り方はご自身でお決めください。生死・病気・投資の結果に関するご相談はお受けできません。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-1692 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '【使命】あなたの魂の航海図を解読します' AND is_demo = 1), '/assets/img/market/entry-seiran-5.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '【使命】あなたの魂の航海図を解読します' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'future'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '【使命】あなたの魂の航海図を解読します' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'work'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '朝比奈透子' AND is_managed = 1), (SELECT id FROM categories WHERE slug = 'reishi'), 'delivery', '子宝を願う今、心と家族の流れを視ます', '「どうして、うちだけ」と思う日がありますよね。
あなたのせいでは、ありませんよ。まず、それを言わせてください。
授かりを願う気持ちに寄り添って、心と家族の流れを視ます。

■ 私の方針
言いにくいことほど、先に言います。あとから小出しにされるほうが、しんどいでしょう？
そのかわり、言いっぱなしにはしません。厳しいことをお伝えする時も、あなたの味方でいることは変わりません。ご近所の先生に話すつもりで、気楽に書いてくださいね。

■ 視ること
・がんばりすぎている、いまの心の様子
・ご夫婦の気持ちの、重なりとずれ
・ご家族のなかで、あなたを支えるもの

■ 得意なご相談
・周りの言葉に、傷ついてしまう
・夫婦で温度差を感じている
・少し休みたいのに、休むのが怖い

■ 鑑定のあとに
授かるかどうかの判断はしません。今日の自分をいたわる方法を、一緒に見つけます。

■ お約束
「じゃあ、明日からどうする？」まで、かならず書きます。視えたことをお伝えして終わり、にはしません。

■ お受けしていないこと
妊娠の有無や時期、病気のこと、生き死にのことは視ません。お医者さまなど、専門の方にご相談くださいね。

■ 書いてほしいこと
いまの状況と、いちばん聞きたいことをひとつ。箇条書きで十分です。相手の方の実名や、勤め先の名前はいりません。

■ はじめての方へ
まずは私の話し方が合うかどうか、気軽に試してみてください。
ひとつのご質問に、正直にひとつお答えします。もっと聞きたくなったら、その時にまた声をかけてくださいね。こちらから無理におすすめすることはありません。

■ もっと詳しく知りたい方へ
一年の流れを月ごとにお話しする「わが家の一年　運勢だより」もあります。', 500, '/assets/img/market/entry-toko-5.webp', '{"method": "霊視", "required_info": "いまのお気持ち（書ける範囲で）・お名前（ニックネーム可）", "delivery_format": "テキスト（約 700 字）", "delivery_days": "5 日以内"}', '結果や効果を保証するものではありません。妊娠の有無や時期・病気・生死に関する判断はいたしません。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-1739 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '子宝を願う今、心と家族の流れを視ます' AND is_demo = 1), '/assets/img/market/entry-toko-5.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '子宝を願う今、心と家族の流れを視ます' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'healing'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '子宝を願う今、心と家族の流れを視ます' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'relation'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '星見透' AND is_managed = 1), (SELECT id FROM categories WHERE slug = 'reishi'), 'delivery', '家族が近すぎて苦しい夜に。距離を読みます', '電話が鳴るだけで、少し身構えてしまう。
近すぎて苦しい。でも、離れると罪悪感が残る。
その間にある、ちょうどいい場所を一緒に探します。

僕も、人の気持ちに気づきすぎる自分と、長く付き合ってきました。だから「気にしすぎだよ」とは言いません。
夜の書斎で小さな灯りをつけて、温かいお茶を淹れて、カードを広げています。うまく説明できなくても、「なんとなく、しんどい」だけで届きます。

■ カードで読むこと
・家族のなかで、あなたが担ってきた役
・言えないまま、しまってある気持ち
・いまのあなたに合う距離

■ こんな夜に
・親の言葉が、ずっと胸に残っている
・実家に帰ったあと、寝込んでしまう
・家族を大切に思うほど、苦しくなる

■ 読み終えたら
離れることも近づくことも、自分で選んでいいと思えるように。

■ 大切にしていること
急かしません。否定しません。「もっとこうすべき」とも言いません。
カードに映ったものを、あなたのペースで読めるように、静かな言葉で書きます。お返事は、しなくても大丈夫です。

鑑定は、医療やカウンセリングの代わりになるものではありません。つらさが続くときは、身近な人や専門の窓口も頼ってくださいね。

■ 書けるところだけで大丈夫です
長く書けない日は、ひとことだけでも。誰のことか分かるような名前は、伏せておいてください。

■ はじめての方へ
これは、短い手紙をひとつお届けするくらいの、小さな鑑定です。
合わないと感じたら、そこで閉じてしまってかまいません。またしんどい夜が来たら、思い出してもらえたら十分です。

■ ほかの夜のために
重たい気持ちの始まりを読む「生きづらさの根っこを、責めずに読みます」もあります。', 500, '/assets/img/market/entry-toru-5.webp', '{"method": "霊視・タロット", "required_info": "ご家族との状況（書ける範囲で）・お名前（ニックネーム可）", "delivery_format": "カードの写真 + テキスト（約 700 字）", "delivery_days": "5 日以内"}', '占いとしての対話です。医療やカウンセリングに代わるものではありません。結果や効果を保証するものではありません。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-1786 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '家族が近すぎて苦しい夜に。距離を読みます' AND is_demo = 1), '/assets/img/market/entry-toru-5.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '家族が近すぎて苦しい夜に。距離を読みます' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'relation'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '家族が近すぎて苦しい夜に。距離を読みます' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'healing'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '尸ノ宮' AND is_managed = 1), (SELECT id FROM categories WHERE slug = 'reishi'), 'delivery', '【呪念検分】呪いの有無を調べ、結果のみ記す', '【呪禁蔵 受付】
「呪われている気がする」。その申し出は、珍しくない。
有るなら有る、無いなら無いと記す。それだけの業務である。

取扱区分: 呪い（検分）

■ 業務上の規則
一、誰かを呪う依頼は受理しない。
二、他人同士の縁を裂く依頼も受理しない。扱うのは、依頼人自身の側の結び目のみ。
三、調べて何もなければ「何もなし」と記す。実のところ、その記録は多い。
四、期限で急かさない。蔵は逃げない。

■ 業務内容
・気になり始めた時期の、出来事の整理
・念の有無の検分
・有無の判定と、その根拠の記録

■ 該当する方
・よくないことが、続いている方
・誰かの恨みを買ったのではと、気になる方
・他所で「憑いている」と言われ、不安な方

■ 記録の後
無いと分かれば、そこで終わる。追加の手続きは要らない。

■ 記録の流れ
依頼の受理、検分または儀、帳面への記録、記録の写しの送付。以上の順に行う。
結果は誠実に記す。怖がらせるための加筆はしない。

■ 備考
暗い場所だが、怖がる必要はない。身の危険を感じる相手がいる場合は、蔵ではなく、先に警察や公的な窓口へ。

■ 提出事項
経緯を簡潔に記すこと。相手の実名、住所、連絡先は不要。書けない箇所は空欄でよい。

■ 初めて来た方へ
本件は、蔵の入口で扱う小さな業務である。一回の依頼につき、扱う案件は一件とする。
記録を読み、ここで足りると判断したなら、それで終了とする。継続の義務はない。

■ 関連する取扱
詳しい調査報告が要る場合は「「呪われている気がする」の調査」を案内する。', 500, '/assets/img/market/entry-shinomiya-5.webp', '{"method": "霊視", "required_info": "気になり始めた時期と出来事・お名前（ニックネーム可）", "delivery_format": "テキスト（約 700 字）", "delivery_days": "5 日以内"}', '依頼人ご自身の気持ちの区切りのための儀式・鑑定です。他人に害を与えるご依頼はお受けしません。結果や効果を保証するものではありません。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-1833 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '【呪念検分】呪いの有無を調べ、結果のみ記す' AND is_demo = 1), '/assets/img/market/entry-shinomiya-5.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '【呪念検分】呪いの有無を調べ、結果のみ記す' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'luck'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '【呪念検分】呪いの有無を調べ、結果のみ記す' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'healing'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '月華' AND is_managed = 1), (SELECT id FROM categories WHERE slug = 'compatibility'), 'delivery', '触れ合えない寂しさ、心の面から視るわよ', '隣で寝てるのに、遠いのよね。
それ、あんたに魅力がないからじゃないわよ。
愛とからだのすれ違い、二人の心の面から視てあげる。

このサロンに来る子はね、みんな外では「大丈夫」って顔をしてるの。だから強がりは、入口に置いていきなさい。

■ アタシのやり方
甘いだけの占いは出さないわ。カードに出たことは、ズバッと言う。そのかわり、突き放したりしない。誰を好きでも、どう生きてても、否定なんてしないわよ。

■ カードで視ること
・触れ合いが減った頃の、相手の心
・あんたが言えずに飲み込んでる言葉
・もう一度近づくための、最初の会話

■ うちに来る子たち
・断られるのが怖くて、誘えなくなった子
・求められるのが、しんどくなった子
・夫婦や恋人だから言えない、って子

■ 帰るころには
責めずに話せる、最初のひとことを渡すわ。からだの不調のことは、お医者さんに相談しなさいね。

■ 最後に、これだけは
どんなカードが出ても、最後は絶対あんたの味方。
決めるのはあんたよ。アタシは、決められるところまで一緒にいてあげる。急がなくていいから、書けるところだけ書いて送ってきなさい。

■ 送ってほしいこと
グチでもノロケでもいいから、いまの気持ちをそのまま書いてちょうだい。相手の本名はいらないわよ。

■ はじめての子へ
これは、カウンターで一杯だけ、みたいな鑑定よ。
聞きたいことをひとつに絞っていらっしゃい。アタシと合うと思ったら、またおいで。合わなかったら、振り返らずに帰っていいのよ。

■ もう一杯、付き合う？
続けるかどうかで迷ってるなら、「別れる？続ける？今夜答えを出すタロット」もあるわよ。', 500, '/assets/img/market/entry-gekka-5.webp', '{"method": "タロット・霊視", "required_info": "お二人の関係・気になっていること（書ける範囲で）", "delivery_format": "カードの写真 + テキスト（約 700 字）", "delivery_days": "5 日以内"}', '結果や効果を保証するものではありません。お相手の気持ちや行動を変えることをお約束するものでもありません。暴力など身の危険があるときは、先に警察や公的な相談窓口へご連絡ください。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-1880 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '触れ合えない寂しさ、心の面から視るわよ' AND is_demo = 1), '/assets/img/market/entry-gekka-5.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '触れ合えない寂しさ、心の面から視るわよ' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'love'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '触れ合えない寂しさ、心の面から視るわよ' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'relation'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = 'トゥム・エル' AND is_managed = 1), (SELECT id FROM categories WHERE slug = 'spiritual-reading'), 'delivery', '【前世】魂の足跡を読み、惹かれる理由を視る', '初めて会ったのに、懐かしい。
それは思い込みと笑われるような話ではない。
なぜその人に惹かれるのか。前の世から続く足跡をたどる。

私は北の大地に生まれ、森と雪と風の中で、精霊の声を聴いて育った。
風の向きが変わる前には、かならず静けさが来る。その静けさに耳を澄ませ、聴こえたものだけを言葉にする。飾りはつけない。慰めのために、視えたものを曲げることもしない。

■ 精霊に尋ねること
・前の世で、あなたが立っていた場所
・惹かれる相手や物事との、かつての結びつき
・今の暮らしへ持ち越している約束

■ こんな方へ
・理由もなく惹かれる人がいる方
・同じ景色を、何度も夢に見る方
・自分の役目を知りたい方

■ 読み終えたあとに
惹かれる気持ちに名前がつき、その縁をどう扱うかを選べる。

■ 届け方
短い言葉で、はっきりと書く。
良いことも、そうでないことも、風が運んだままに伝える。
選ぶのは、いつもあなただ。私は風の向きを告げるだけ。

鑑定文の最後の 1 行で、「動く時か、待つ時か」を告げる。

■ 送ってほしいこと
いま起きていることを、三行ほどで書いてくれればいい。
うまくまとめる必要はない。言葉がつかえたところに、風はよく通る。書きたくないことは、書かなくていい。

■ はじめての方へ
これは、私の声が合うかどうかを確かめるための、小さな入口だ。
問いはひとつに絞ってほしい。ひとつの問いには、ひとつの答えを返す。読んでみて、もっと先を知りたいと思った時にだけ、次の扉を叩けばいい。続けて頼むことを、私から求めることはない。

■ より深く知りたい方へ
物語としてじっくり読みたい方には、「魂の足跡　前世の物語」を用意している。', 500, '/assets/img/market/entry-tumuel-6.webp', '{"method": "霊視・前世リーディング", "required_info": "お名前（ニックネーム可）・生年月日・気になっている人や物事（任意）", "delivery_format": "テキスト（約 700 字）", "delivery_days": "5 日以内"}', '結果や効果を保証するものではありません。お相手の気持ちや行動を変えることをお約束するものでもありません。生死・病気・投資の結果に関するご相談はお受けできません。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-1927 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '【前世】魂の足跡を読み、惹かれる理由を視る' AND is_demo = 1), '/assets/img/market/entry-tumuel-6.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '【前世】魂の足跡を読み、惹かれる理由を視る' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'future'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '【前世】魂の足跡を読み、惹かれる理由を視る' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'love'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '御影' AND is_managed = 1), (SELECT id FROM categories WHERE slug = 'enmusubi-prayer'), 'session', '【良縁成就】出会いと結婚の願いを神前に届けます', 'よいご縁がないのは、あなたさまに足りぬものがあるからではございません。
ご縁には、結ばれる時節というものがございます。
出会いとご結婚への願いを、謹んで神前にお届けいたします。

静かな奥の間にて神意をお受けし、人の言葉に整えてお届けすることが、御影の務めにございます。
恐れることはございません。神意とは人を脅すものではなく、足もとを照らす灯と心得ております。罰や祟りを申し立てて、お心を騒がせることはいたしません。

■ 神意に伺いますこと
・願いを、神前に奏上する言葉へ整えます
・良縁成就のご祈祷をお捧げします
・ご祈祷の折に授かった言葉を、文にてお届けします

■ このようなお悩みの方へ
・結婚を考えられる出会いを願う方
・長くお付き合いの続く方と、次へ進みたい方
・ご家族の良縁を祈りたい方

■ お受け取りののちに
願いが定まり、お心を整えて人とお会いになれます。

■ お返しの仕方
お受けした言葉は、一通の文にしたためてお返しいたします。
難しい言葉は用いず、日々の暮らしのなかで何をお心がけいただけばよいかまで、順を追ってお伝え申し上げます。
急ぎお決めいただくことは、何ひとつございません。

■ お書き添えいただきたいこと
お悩みは、短いお言葉で差し支えございません。順序が整っておらずとも、御影がお汲み取りいたします。お話しになりにくいことは、どうぞお伏せのままで結構でございます。

■ はじめてお越しの方へ
こちらは、御影の言葉がお心に沿うかをお確かめいただくための、ささやかな入口にございます。
まずはお尋ねをお一つに絞り、お預けくださいませ。続けてのお申し込みを、こちらからお願い申し上げることはございません。

■ より深くお尋ねになりたい方へ
霊視・神託・ご祈願をひとつにまとめた「【特別】霊視・神託・祈願を一つに承ります」もございます。', 500, '/assets/img/market/entry-mikage-6.webp', '{"method": "遠隔でのご祈祷", "schedule": "お申し込みから 7 日以内（日程はメッセージでご相談）", "scope": "1 回（約 15 分）・ご報告の文章（約 500 字）", "report_method": "メッセージ（文章）"}', '結果や効果を保証するものではありません。特定の神社・寺院・教団には属しておりません。生死・病気・投資の結果に関するご相談はお受けできません。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-1974 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '【良縁成就】出会いと結婚の願いを神前に届けます' AND is_demo = 1), '/assets/img/market/entry-mikage-6.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '【良縁成就】出会いと結婚の願いを神前に届けます' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'enmusubi'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '【良縁成就】出会いと結婚の願いを神前に届けます' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'love'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = 'セレネ' AND is_managed = 1), (SELECT id FROM categories WHERE slug = 'love-consult'), 'delivery', '【恋の分岐】進む恋と離れる恋を水鏡に映す', '進むのも怖い。離れるのも怖い。
それは、あなたがどちらの未来も大切に思っているからよ。
二つに分かれた恋の先を、水鏡に並べて映してあげる。

わたくしはセレネ。禁じられた月の魔術を受け継ぐ、黒魔導師。
恋にはね、月と同じ満ち欠けがあるの。新月は願いを植える夜、上弦は育てる夜、満月は想いが照らされる夜。欠けていく月は、いらないものを手放す夜よ。欠けて見える時も、月そのものが消えたわけではないでしょう？

■ 水鏡に映すもの
・進んだ先で、あなたが浮かべている表情
・離れた先で、あなたが手にしているもの
・二つの道が、分かれる夜のこと

■ わたくしの部屋へ来る方
・同じ喧嘩を、何度も繰り返している方
・二人のあいだで、心が揺れている方
・選べないまま、時間が過ぎている方

■ 次の月までの過ごし方
次の満月までに、確かめておくとよいことをひとつお渡しするわ。

■ わたくしの決めごと
誰かの心を縛る術、操る術はお断りしているわ。
あの方の心は、あの方のもの。わたくしが魔法をかけるのは、いつだって「あなた」のほう。
映ったものは、甘くても苦くても、そのままお見せするわね。

■ 扉を開ける前に
いまの想いを、夜に手紙を書くように送ってちょうだい。飾らなくていいし、順番もばらばらでいいの。あの方の本当のお名前は、書かなくて結構よ。言えないことは、月にだけ話しておいてね。

■ はじめて来た方へ
ここは、わたくしの部屋のいちばん手前の小さな扉。
問いはひとつだけ、持っていらっしゃい。わたくしの声が心地よいと思えたら、また別の夜にいらしてね。引き止める魔術は、かけないわ。

■ もっと深い夜へ進みたい方へ
満月の夜に想いを照らす「【満月の縁結び】止まった恋を月が照らす鑑定」もあるの。', 500, '/assets/img/market/entry-selene-6.webp', '{"method": "タロット・水晶", "required_info": "いま迷っている恋の状況・お名前（ニックネーム可）", "delivery_format": "カードの写真 + テキスト（約 700 字）", "delivery_days": "5 日以内"}', 'お相手の気持ちや行動を変えることをお約束するものではありません。結果や効果を保証するものでもありません。生死・病気・妊娠に関するご相談はお受けできません。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-2021 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '【恋の分岐】進む恋と離れる恋を水鏡に映す' AND is_demo = 1), '/assets/img/market/entry-selene-6.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '【恋の分岐】進む恋と離れる恋を水鏡に映す' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'love'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '【恋の分岐】進む恋と離れる恋を水鏡に映す' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'future'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '星海セイラン' AND is_managed = 1), (SELECT id FROM categories WHERE slug = 'astrology'), 'delivery', '【転機】次の扉がひらく時期を星時計で読む', '受信しました。時計の針の音がします。
「いつまで、このままなんだろう？」
次の扉がひらく時期を、宇宙の時計で読みます。

わたしは眠るたびに、星の海へ渡ります。そこには光の信号がたくさん流れていて、あなた宛てのものは、少しだけ色が違います。
起きたら、それを地上の言葉に訳します。通訳みたいなお仕事です。

■ 最初の 1 行に、結論を書きます
信号はふわふわ。でも、答えは短くはっきり。つづきは、星図を広げるみたいにゆっくり読んでください。

■ 解読すること
・いま、針が指しているところ
・扉が近づく時期の目安
・その前に、手放しておくと軽いもの

■ こんな方へ
・変化の予感だけがある方
・転職や引っ越しの時期を迷っている方
・待つことに、少し飽きてきた方

■ 受け取ったあとに
「まだかな」が「いまは準備」に変わって、することが見えます。

■ ノイズのときは
通信の状態によっては、うまく聞こえないことがあります。
そのときは「ノイズでした」と正直にお返しします。ないものを、あることにはしません。聞こえたところまでを、そのままお渡しします。

■ 送ってほしいこと
聞きたいことを 1 つ、短くどうぞ。「なんとなく」でも大丈夫です。周波数を合わせる手がかりになります。書きたくないことは、書かなくて平気です。

■ はじめての通信の方へ
これは、わたしとの電波が合うかをためす、短い通信です。
「合うかも」と思ったら、次はもう少し長い通信を。合わなかったら、そっと切ってくださいね。

■ 信号をもっと細かく読みたい方へ
「転機の座標を調べます」で、転機の場所もくわしく読めます。', 500, '/assets/img/market/entry-seiran-6.webp', '{"method": "西洋占星術", "required_info": "生年月日（分かれば出生時刻）・変わりそうだと感じていること", "delivery_format": "テキスト（約 700 字）", "delivery_days": "5 日以内"}', '結果や効果を保証するものではありません。受け取り方はご自身でお決めください。生死・病気・投資の結果に関するご相談はお受けできません。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-2068 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '【転機】次の扉がひらく時期を星時計で読む' AND is_demo = 1), '/assets/img/market/entry-seiran-6.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '【転機】次の扉がひらく時期を星時計で読む' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'future'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '【転機】次の扉がひらく時期を星時計で読む' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'work'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '朝比奈透子' AND is_managed = 1), (SELECT id FROM categories WHERE slug = 'reishi'), 'delivery', '子どもが言えない本当の気持ち、お伝えします', '「うちの子、本当は何を考えているの？」
あなたの育て方が悪い、という話ではありません。
お子さんが心の奥で感じていることを、親御さんにお伝えします。

■ 私の方針
言いにくいことほど、先に言います。あとから小出しにされるほうが、しんどいでしょう？
そのかわり、言いっぱなしにはしません。厳しいことをお伝えする時も、あなたの味方でいることは変わりません。ご近所の先生に話すつもりで、気楽に書いてくださいね。

■ 視ること
・お子さんが、いま心に置いていること
・言葉にできずに、態度に出ているもの
・親御さんに気づいてほしいこと

■ 得意なご相談
・急に話さなくなった
・学校のことを聞くと、機嫌が悪くなる
・きょうだいで、接し方に迷っている

■ 鑑定のあとに
叱る前に聞いてみたいことと、待つ時の目安が分かります。

■ お約束
「じゃあ、明日からどうする？」まで、かならず書きます。視えたことをお伝えして終わり、にはしません。

■ お受けしていないこと
妊娠の有無や時期、病気のこと、生き死にのことは視ません。お医者さまなど、専門の方にご相談くださいね。

■ 書いてほしいこと
いまの状況と、いちばん聞きたいことをひとつ。箇条書きで十分です。相手の方の実名や、勤め先の名前はいりません。

■ はじめての方へ
まずは私の話し方が合うかどうか、気軽に試してみてください。
ひとつのご質問に、正直にひとつお答えします。もっと聞きたくなったら、その時にまた声をかけてくださいね。こちらから無理におすすめすることはありません。

■ もっと詳しく知りたい方へ
一年の流れを月ごとにお話しする「わが家の一年　運勢だより」もあります。', 500, '/assets/img/market/entry-toko-6.webp', '{"method": "霊視", "required_info": "お子さんの呼び名・年齢・気になっていること", "delivery_format": "テキスト（約 700 字）", "delivery_days": "5 日以内"}', '結果や効果を保証するものではありません。妊娠の有無や時期・病気・生死に関する判断はいたしません。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-2115 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '子どもが言えない本当の気持ち、お伝えします' AND is_demo = 1), '/assets/img/market/entry-toko-6.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '子どもが言えない本当の気持ち、お伝えします' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'relation'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '星見透' AND is_managed = 1), (SELECT id FROM categories WHERE slug = 'tarot'), 'delivery', '同じ恋を繰り返すあなたへ、心の地図を読む', '尽くしすぎて、また空っぽになってしまった。
終わった恋の数だけ、自分が悪かったのだと思っている。
そうではない道が、心の地図にはきっと残っています。

僕も、人の気持ちに気づきすぎる自分と、長く付き合ってきました。だから「気にしすぎだよ」とは言いません。
夜の書斎で小さな灯りをつけて、温かいお茶を淹れて、カードを広げています。うまく説明できなくても、「なんとなく、しんどい」だけで届きます。

■ カードで読むこと
・恋のはじまりで、いつも選んでいる道
・我慢が始まる、曲がり角
・次の恋で、立ち止まってもいい場所

■ こんな夜に
・相手に合わせるうちに、自分が消える
・大切にされると、かえって不安になる
・次の恋が、少し怖い

■ 読み終えたら
「また同じ」ではなく、「ここで曲がれる」と気づけるように。

■ 大切にしていること
急かしません。否定しません。「もっとこうすべき」とも言いません。
カードに映ったものを、あなたのペースで読めるように、静かな言葉で書きます。お返事は、しなくても大丈夫です。

鑑定は、医療やカウンセリングの代わりになるものではありません。つらさが続くときは、身近な人や専門の窓口も頼ってくださいね。

■ 書けるところだけで大丈夫です
長く書けない日は、ひとことだけでも。誰のことか分かるような名前は、伏せておいてください。

■ はじめての方へ
これは、短い手紙をひとつお届けするくらいの、小さな鑑定です。
合わないと感じたら、そこで閉じてしまってかまいません。またしんどい夜が来たら、思い出してもらえたら十分です。

■ ほかの夜のために
いまの相手のことで眠れない夜には、「既読の向こうの彼の気持ち、眠れない夜に」も置いてあります。', 500, '/assets/img/market/entry-toru-6.webp', '{"method": "タロット", "required_info": "これまでの恋で繰り返していること（書ける範囲で）", "delivery_format": "カードの写真 + テキスト（約 700 字）", "delivery_days": "5 日以内"}', '占いとしての対話です。医療やカウンセリングに代わるものではありません。結果や効果を保証するものではありません。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-2162 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '同じ恋を繰り返すあなたへ、心の地図を読む' AND is_demo = 1), '/assets/img/market/entry-toru-6.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '同じ恋を繰り返すあなたへ、心の地図を読む' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'love'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '尸ノ宮' AND is_managed = 1), (SELECT id FROM categories WHERE slug = 'purification'), 'session', '【呪い解き】受けた念をほどき、離す儀', '【呪禁蔵 受付】
向けられた言葉が、いつまでも身に残ることがある。
それをほどき、依頼人から離す。送り返すことはしない。

取扱区分: 呪い（解き）

■ 業務上の規則
一、誰かを呪う依頼は受理しない。
二、他人同士の縁を裂く依頼も受理しない。扱うのは、依頼人自身の側の結び目のみ。
三、調べて何もなければ「何もなし」と記す。実のところ、その記録は多い。
四、期限で急かさない。蔵は逃げない。

■ 業務内容
・残っている念や言葉の聞き取り
・結ばれた順に、ほどいていく儀
・離したものを、蔵に納めた記録

■ 該当する方
・言われた言葉が、頭から離れない方
・嫉妬や悪意を向けられ、疲れた方
・検分を終え、区切りをつけたい方

■ 記録の後
言葉は蔵に残り、依頼人は手ぶらで帰る。

■ 記録の流れ
依頼の受理、検分または儀、帳面への記録、記録の写しの送付。以上の順に行う。
結果は誠実に記す。怖がらせるための加筆はしない。

■ 備考
暗い場所だが、怖がる必要はない。身の危険を感じる相手がいる場合は、蔵ではなく、先に警察や公的な窓口へ。

■ 提出事項
経緯を簡潔に記すこと。相手の実名、住所、連絡先は不要。書けない箇所は空欄でよい。

■ 初めて来た方へ
本件は、蔵の入口で扱う小さな業務である。一回の依頼につき、扱う案件は一件とする。
記録を読み、ここで足りると判断したなら、それで終了とする。継続の義務はない。

■ 関連する取扱
断った縁に区切りを保ちたい場合は「【結界札】縁切り後の守り　依頼人側に張る」を案内する。', 500, '/assets/img/market/entry-shinomiya-6.webp', '{"method": "遠隔での儀式", "schedule": "お申し込みから 7 日以内（日程はメッセージでご相談）", "scope": "1 回（約 15 分）・ご報告の文章（約 500 字）", "report_method": "メッセージ（文章）"}', '依頼人ご自身の気持ちの区切りのための儀式・鑑定です。他人に害を与えるご依頼はお受けしません。結果や効果を保証するものではありません。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-2209 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '【呪い解き】受けた念をほどき、離す儀' AND is_demo = 1), '/assets/img/market/entry-shinomiya-6.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '【呪い解き】受けた念をほどき、離す儀' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'luck'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '【呪い解き】受けた念をほどき、離す儀' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'healing'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '月華' AND is_managed = 1), (SELECT id FROM categories WHERE slug = 'reishi'), 'delivery', '「私らしさ」迷子のあんたへ、本音を視る霊視', 'いい子でいるの、もう疲れたでしょ。
誰かの正解で生きてると、自分の声が小さくなるのよ。
あんたの本当の望み、奥から引っぱり出してあげる。

このサロンに来る子はね、みんな外では「大丈夫」って顔をしてるの。だから強がりは、入口に置いていきなさい。

■ アタシのやり方
甘いだけの占いは出さないわ。カードに出たことは、ズバッと言う。そのかわり、突き放したりしない。誰を好きでも、どう生きてても、否定なんてしないわよ。

■ カードで視ること
・あんたが、ずっと後回しにしてきた望み
・「こうしなきゃ」を置いていった人
・今週、ひとつだけ我慢をやめるところ

■ うちに来る子たち
・何が食べたいか聞かれても、答えられない子
・人の期待には、いつも応えてきた子
・鏡の中の自分が、よその人に見える子

■ 帰るころには
小さくても「これが好き」って言えるものを、持って帰れるわよ。

■ 最後に、これだけは
どんなカードが出ても、最後は絶対あんたの味方。
決めるのはあんたよ。アタシは、決められるところまで一緒にいてあげる。急がなくていいから、書けるところだけ書いて送ってきなさい。

■ 送ってほしいこと
グチでもノロケでもいいから、いまの気持ちをそのまま書いてちょうだい。相手の本名はいらないわよ。

■ はじめての子へ
これは、カウンターで一杯だけ、みたいな鑑定よ。
聞きたいことをひとつに絞っていらっしゃい。アタシと合うと思ったら、またおいで。合わなかったら、振り返らずに帰っていいのよ。

■ もう一杯、付き合う？
続けるかどうかで迷ってるなら、「別れる？続ける？今夜答えを出すタロット」もあるわよ。', 500, '/assets/img/market/entry-gekka-6.webp', '{"method": "霊視", "required_info": "いま迷っていること・お名前（ニックネーム可）", "delivery_format": "テキスト（約 700 字）", "delivery_days": "5 日以内"}', '結果や効果を保証するものではありません。お相手の気持ちや行動を変えることをお約束するものでもありません。暴力など身の危険があるときは、先に警察や公的な相談窓口へご連絡ください。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-2256 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '「私らしさ」迷子のあんたへ、本音を視る霊視' AND is_demo = 1), '/assets/img/market/entry-gekka-6.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '「私らしさ」迷子のあんたへ、本音を視る霊視' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'healing'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '「私らしさ」迷子のあんたへ、本音を視る霊視' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'future'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = 'トゥム・エル' AND is_managed = 1), (SELECT id FROM categories WHERE slug = 'spiritual-reading'), 'delivery', '【守護】あなたを守るパワーアニマルを視ます', 'ひとりで歩いてきたと、思っていないだろうか。
雪原の足跡は、よく見れば二つ並んでいることがある。
あなたのそばで見守る、動物の姿を視る。

私は北の大地に生まれ、森と雪と風の中で、精霊の声を聴いて育った。
風の向きが変わる前には、かならず静けさが来る。その静けさに耳を澄ませ、聴こえたものだけを言葉にする。飾りはつけない。慰めのために、視えたものを曲げることもしない。

■ 精霊に尋ねること
・そばにいる動物の姿と、その気配
・なぜ、あなたのもとへ来たのか
・いま伝えたがっている言葉

■ こんな方へ
・心細い時期を過ごしている方
・自分の強さが分からなくなった方
・お守りになる言葉を持ちたい方

■ 読み終えたあとに
迷った時に思い浮かべる姿が、ひとつできる。

■ 届け方
短い言葉で、はっきりと書く。
良いことも、そうでないことも、風が運んだままに伝える。
選ぶのは、いつもあなただ。私は風の向きを告げるだけ。

鑑定文の最後の 1 行で、「動く時か、待つ時か」を告げる。

■ 送ってほしいこと
いま起きていることを、三行ほどで書いてくれればいい。
うまくまとめる必要はない。言葉がつかえたところに、風はよく通る。書きたくないことは、書かなくていい。

■ はじめての方へ
これは、私の声が合うかどうかを確かめるための、小さな入口だ。
問いはひとつに絞ってほしい。ひとつの問いには、ひとつの答えを返す。読んでみて、もっと先を知りたいと思った時にだけ、次の扉を叩けばいい。続けて頼むことを、私から求めることはない。

■ より深く知りたい方へ
精霊の声をもう少し聴きたい方には、「精霊からのひとこと」を用意している。', 500, '/assets/img/market/entry-tumuel-7.webp', '{"method": "霊視", "required_info": "お名前（ニックネーム可）", "delivery_format": "テキスト（約 700 字）", "delivery_days": "5 日以内"}', '結果や効果を保証するものではありません。お相手の気持ちや行動を変えることをお約束するものでもありません。生死・病気・投資の結果に関するご相談はお受けできません。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-2303 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '【守護】あなたを守るパワーアニマルを視ます' AND is_demo = 1), '/assets/img/market/entry-tumuel-7.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '【守護】あなたを守るパワーアニマルを視ます' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'luck'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '【守護】あなたを守るパワーアニマルを視ます' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'healing'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '御影' AND is_managed = 1), (SELECT id FROM categories WHERE slug = 'luck-prayer'), 'session', '【仕事運】商売繁盛・開運の祈りをお捧げします', '新しきことを始める折は、どなたも心細いものでございます。
それは覚悟が足りぬからではなく、真剣であられる証。
開業、昇進、挑戦。仕事の節目に祈りをお捧げします。

静かな奥の間にて神意をお受けし、人の言葉に整えてお届けすることが、御影の務めにございます。
恐れることはございません。神意とは人を脅すものではなく、足もとを照らす灯と心得ております。罰や祟りを申し立てて、お心を騒がせることはいたしません。

■ 神意に伺いますこと
・お仕事の節目と願いを、祈りの言葉に整えます
・商売繁盛・開運のご祈祷をお捧げします
・巡りから視た、心がけの要を文にてお伝えします

■ このようなお悩みの方へ
・開業や独立を控えておられる方
・昇進や異動で、立場が変わる方
・長く続けた商いを、もう一度整えたい方

■ お受け取りののちに
節目に区切りがつき、清々しいお心で初日をお迎えいただけます。

■ お返しの仕方
お受けした言葉は、一通の文にしたためてお返しいたします。
難しい言葉は用いず、日々の暮らしのなかで何をお心がけいただけばよいかまで、順を追ってお伝え申し上げます。
急ぎお決めいただくことは、何ひとつございません。

■ お書き添えいただきたいこと
お悩みは、短いお言葉で差し支えございません。順序が整っておらずとも、御影がお汲み取りいたします。お話しになりにくいことは、どうぞお伏せのままで結構でございます。

■ はじめてお越しの方へ
こちらは、御影の言葉がお心に沿うかをお確かめいただくための、ささやかな入口にございます。
まずはお尋ねをお一つに絞り、お預けくださいませ。続けてのお申し込みを、こちらからお願い申し上げることはございません。

■ より深くお尋ねになりたい方へ
日取りを定めてのご祈祷は「はじまりの日の開運祈祷」にて承ります。', 500, '/assets/img/market/entry-mikage-7.webp', '{"method": "遠隔でのご祈祷", "schedule": "お申し込みから 7 日以内（日程はメッセージでご相談）", "scope": "1 回（約 15 分）・ご報告の文章（約 500 字）", "report_method": "メッセージ（文章）"}', '結果や効果を保証するものではありません。特定の神社・寺院・教団には属しておりません。生死・病気・投資の結果に関するご相談はお受けできません。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-2350 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '【仕事運】商売繁盛・開運の祈りをお捧げします' AND is_demo = 1), '/assets/img/market/entry-mikage-7.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '【仕事運】商売繁盛・開運の祈りをお捧げします' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'work'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '【仕事運】商売繁盛・開運の祈りをお捧げします' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'luck'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '【仕事運】商売繁盛・開運の祈りをお捧げします' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'money'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = 'セレネ' AND is_managed = 1), (SELECT id FROM categories WHERE slug = 'love-prayer'), 'session', '【魅力開花】眠る輝きを呼び覚ます月の魔術', '「わたしなんて」と、今夜も言ったでしょう。
月はね、自分の光に気づかないまま夜を照らしているの。
あなたの内に眠る魅力を、月の魔術で呼び覚ましましょう。

わたくしはセレネ。禁じられた月の魔術を受け継ぐ、黒魔導師。
恋にはね、月と同じ満ち欠けがあるの。新月は願いを植える夜、上弦は育てる夜、満月は想いが照らされる夜。欠けていく月は、いらないものを手放す夜よ。欠けて見える時も、月そのものが消えたわけではないでしょう？

■ 水鏡に映すもの
・生まれた夜の空が、あなたに授けたもの
・あなたが隠してしまっている魅力
・その輝きをまとうための、色と仕草

■ わたくしの部屋へ来る方
・鏡を見るのが、少し苦手な方
・長い恋のあとで、自信をなくした方
・新しい自分で、人に会いたい方

■ 次の月までの過ごし方
次の満月まで、毎晩ひとつだけ自分を慈しむ習慣をお渡しするわ。

■ わたくしの決めごと
誰かの心を縛る術、操る術はお断りしているわ。
あの方の心は、あの方のもの。わたくしが魔法をかけるのは、いつだって「あなた」のほう。
映ったものは、甘くても苦くても、そのままお見せするわね。

■ 扉を開ける前に
いまの想いを、夜に手紙を書くように送ってちょうだい。飾らなくていいし、順番もばらばらでいいの。あの方の本当のお名前は、書かなくて結構よ。言えないことは、月にだけ話しておいてね。

■ はじめて来た方へ
ここは、わたくしの部屋のいちばん手前の小さな扉。
問いはひとつだけ、持っていらっしゃい。わたくしの声が心地よいと思えたら、また別の夜にいらしてね。引き止める魔術は、かけないわ。

■ もっと深い夜へ進みたい方へ
文章でじっくり読む「満月の魅力開花リーディング」もあるの。', 500, '/assets/img/market/entry-selene-7.webp', '{"method": "西洋占星術・遠隔での月魔術", "schedule": "お申し込みから 7 日以内（日程はメッセージでご相談）", "scope": "1 回（約 15 分）・ご報告の文章（約 500 字）", "report_method": "メッセージ（文章）"}', 'お相手の気持ちや行動を変えることをお約束するものではありません。結果や効果を保証するものでもありません。生死・病気・妊娠に関するご相談はお受けできません。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-2397 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '【魅力開花】眠る輝きを呼び覚ます月の魔術' AND is_demo = 1), '/assets/img/market/entry-selene-7.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '【魅力開花】眠る輝きを呼び覚ます月の魔術' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'love'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '【魅力開花】眠る輝きを呼び覚ます月の魔術' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'healing'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '星海セイラン' AND is_managed = 1), (SELECT id FROM categories WHERE slug = 'reishi'), 'delivery', '【お金と才能】豊かさの星雲を視て訳します', '受信しました。きらきらした、大きな雲です。
「お金のことを考えると、苦しくなるのはなぜ？」
お金と才能の流れを星雲の形で視て、広げ方を伝えます。

わたしは眠るたびに、星の海へ渡ります。そこには光の信号がたくさん流れていて、あなた宛てのものは、少しだけ色が違います。
起きたら、それを地上の言葉に訳します。通訳みたいなお仕事です。

■ 最初の 1 行に、結論を書きます
信号はふわふわ。でも、答えは短くはっきり。つづきは、星図を広げるみたいにゆっくり読んでください。

■ 解読すること
・あなたの星雲の形と、光っているところ
・流れがせまくなっている場所
・才能を外へ広げる、はじめの一歩

■ こんな方へ
・がんばりの割に、報われないと感じる方
・得意なことを、仕事に近づけたい方
・お金の話が、ちょっと苦手な方

■ 受け取ったあとに
お金への苦手な気持ちがほどけ、才能の使い道をひとつ試せます。

■ ノイズのときは
通信の状態によっては、うまく聞こえないことがあります。
そのときは「ノイズでした」と正直にお返しします。ないものを、あることにはしません。聞こえたところまでを、そのままお渡しします。

■ 送ってほしいこと
聞きたいことを 1 つ、短くどうぞ。「なんとなく」でも大丈夫です。周波数を合わせる手がかりになります。書きたくないことは、書かなくて平気です。

■ はじめての通信の方へ
これは、わたしとの電波が合うかをためす、短い通信です。
「合うかも」と思ったら、次はもう少し長い通信を。合わなかったら、そっと切ってくださいね。

■ 信号をもっと細かく読みたい方へ
「魂の航路図　使命リーディング」で、航路をくわしく読めます。', 500, '/assets/img/market/entry-seiran-7.webp', '{"method": "チャネリング", "required_info": "お名前（ニックネーム可）・好きなこと・得意なこと", "delivery_format": "テキスト（約 700 字）", "delivery_days": "5 日以内"}', '結果や効果を保証するものではありません。受け取り方はご自身でお決めください。生死・病気・投資の結果に関するご相談はお受けできません。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-2444 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '【お金と才能】豊かさの星雲を視て訳します' AND is_demo = 1), '/assets/img/market/entry-seiran-7.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '【お金と才能】豊かさの星雲を視て訳します' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'money'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '【お金と才能】豊かさの星雲を視て訳します' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'work'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '朝比奈透子' AND is_managed = 1), (SELECT id FROM categories WHERE slug = 'pet'), 'delivery', 'ペット鑑定｜この子が伝えたいこと、話します', '「うちの子、幸せだったかな？」
今いる子も、旅立った子も。あなたへの想いを視ます。
聞こえたままを、その子らしい言葉でお届けしますね。

■ 私の方針
言いにくいことほど、先に言います。あとから小出しにされるほうが、しんどいでしょう？
そのかわり、言いっぱなしにはしません。厳しいことをお伝えする時も、あなたの味方でいることは変わりません。ご近所の先生に話すつもりで、気楽に書いてくださいね。

■ 視ること
・あなたに向けている気持ち
・好きだったこと、ちょっと不満なこと
・いま伝えたがっていること

■ 得意なご相談
・最近、様子が変わって気になる
・お別れのときのことを、悔やんでいる
・新しい子を迎えるか、迷っている

■ 鑑定のあとに
今日、名前を呼んで話しかけたくなります。体調のことは、動物病院へご相談くださいね。

■ お約束
「じゃあ、明日からどうする？」まで、かならず書きます。視えたことをお伝えして終わり、にはしません。

■ お受けしていないこと
妊娠の有無や時期、病気のこと、生き死にのことは視ません。お医者さまなど、専門の方にご相談くださいね。

■ 書いてほしいこと
いまの状況と、いちばん聞きたいことをひとつ。箇条書きで十分です。相手の方の実名や、勤め先の名前はいりません。

■ はじめての方へ
まずは私の話し方が合うかどうか、気軽に試してみてください。
ひとつのご質問に、正直にひとつお答えします。もっと聞きたくなったら、その時にまた声をかけてくださいね。こちらから無理におすすめすることはありません。

■ もっと詳しく知りたい方へ
一年の流れを月ごとにお話しする「わが家の一年　運勢だより」もあります。', 500, '/assets/img/market/entry-toko-7.webp', '{"method": "霊視", "required_info": "ペットの写真 1〜2 枚・名前・年齢・聞きたいこと", "delivery_format": "テキスト（約 700 字）", "delivery_days": "5 日以内"}', '結果や効果を保証するものではありません。妊娠の有無や時期・病気・生死に関する判断はいたしません。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-2491 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = 'ペット鑑定｜この子が伝えたいこと、話します' AND is_demo = 1), '/assets/img/market/entry-toko-7.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = 'ペット鑑定｜この子が伝えたいこと、話します' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'healing'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '星見透' AND is_managed = 1), (SELECT id FROM categories WHERE slug = 'love-consult'), 'delivery', '既読の向こうの彼の気持ち、眠れない夜に', '画面を伏せて、また裏返してしまう。
短い返事の意味を、もう何通りも考えた。
考えすぎて眠れない夜に、相手の気持ちを静かに読みます。

僕も、人の気持ちに気づきすぎる自分と、長く付き合ってきました。だから「気にしすぎだよ」とは言いません。
夜の書斎で小さな灯りをつけて、温かいお茶を淹れて、カードを広げています。うまく説明できなくても、「なんとなく、しんどい」だけで届きます。

■ カードで読むこと
・返事の向こうにある、相手の様子
・あなたの不安が、大きく見せているもの
・いま送る言葉と、置いておく言葉

■ こんな夜に
・返事を待つ間、何も手につかない
・聞けば嫌われそうで、聞けない
・安心しても、すぐまた不安になる

■ 読み終えたら
今夜は画面を伏せたまま、眠れますように。

■ 大切にしていること
急かしません。否定しません。「もっとこうすべき」とも言いません。
カードに映ったものを、あなたのペースで読めるように、静かな言葉で書きます。お返事は、しなくても大丈夫です。

鑑定は、医療やカウンセリングの代わりになるものではありません。つらさが続くときは、身近な人や専門の窓口も頼ってくださいね。

■ 書けるところだけで大丈夫です
長く書けない日は、ひとことだけでも。誰のことか分かるような名前は、伏せておいてください。

■ はじめての方へ
これは、短い手紙をひとつお届けするくらいの、小さな鑑定です。
合わないと感じたら、そこで閉じてしまってかまいません。またしんどい夜が来たら、思い出してもらえたら十分です。

■ ほかの夜のために
恋の癖をゆっくり読む「同じ恋を繰り返すあなたへ、心の地図を読む」もあります。', 500, '/assets/img/market/entry-toru-7.webp', '{"method": "霊視", "required_info": "お相手との関係・いま不安なこと", "delivery_format": "テキスト（約 700 字）", "delivery_days": "5 日以内"}', '占いとしての対話です。医療やカウンセリングに代わるものではありません。結果や効果を保証するものではありません。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-2538 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '既読の向こうの彼の気持ち、眠れない夜に' AND is_demo = 1), '/assets/img/market/entry-toru-7.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '既読の向こうの彼の気持ち、眠れない夜に' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'love'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '既読の向こうの彼の気持ち、眠れない夜に' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'healing'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '尸ノ宮' AND is_managed = 1), (SELECT id FROM categories WHERE slug = 'reishi'), 'delivery', '【いわく物】手放せぬ品の念を検分し封じる', '【呪禁蔵 受付】
捨てるには重く、置いておくには落ち着かない品がある。
写真にて検分し、必要があれば封をする。品物は預からない。

取扱区分: いわく物

■ 業務上の規則
一、誰かを呪う依頼は受理しない。
二、他人同士の縁を裂く依頼も受理しない。扱うのは、依頼人自身の側の結び目のみ。
三、調べて何もなければ「何もなし」と記す。実のところ、その記録は多い。
四、期限で急かさない。蔵は逃げない。

■ 業務内容
・写真による、品の来歴と念の検分
・必要な場合に限り、遠隔にて封を行う
・残し方、手放し方の記録

■ 該当する方
・別れた相手からの贈り物が、捨てられない方
・譲り受けた古い品が、気になる方
・何もないなら、安心して使いたい方

■ 記録の後
残すか、手放すか。品の扱いが決まる。

■ 記録の流れ
依頼の受理、検分または儀、帳面への記録、記録の写しの送付。以上の順に行う。
結果は誠実に記す。怖がらせるための加筆はしない。

■ 備考
暗い場所だが、怖がる必要はない。身の危険を感じる相手がいる場合は、蔵ではなく、先に警察や公的な窓口へ。

■ 提出事項
経緯を簡潔に記すこと。相手の実名、住所、連絡先は不要。書けない箇所は空欄でよい。

■ 初めて来た方へ
本件は、蔵の入口で扱う小さな業務である。一回の依頼につき、扱う案件は一件とする。
記録を読み、ここで足りると判断したなら、それで終了とする。継続の義務はない。

■ 関連する取扱
検分のみを詳しく行う場合は「いわく物の写真鑑定」を案内する。', 500, '/assets/img/market/entry-shinomiya-7.webp', '{"method": "霊視・遠隔での祈祷", "required_info": "品物の写真 1〜3 枚・手に入れた経緯", "delivery_format": "テキスト（約 700 字）", "delivery_days": "5 日以内"}', '依頼人ご自身の気持ちの区切りのための儀式・鑑定です。他人に害を与えるご依頼はお受けしません。結果や効果を保証するものではありません。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-2585 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '【いわく物】手放せぬ品の念を検分し封じる' AND is_demo = 1), '/assets/img/market/entry-shinomiya-7.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '【いわく物】手放せぬ品の念を検分し封じる' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'healing'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '【いわく物】手放せぬ品の念を検分し封じる' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'luck'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '月華' AND is_managed = 1), (SELECT id FROM categories WHERE slug = 'tarot'), 'delivery', '人の目なんか怖くない！自信を引き出すタロット', 'あんた、誰の採点を待ってるの？
人の目が怖いのは、ちゃんと周りを見てきた証拠よ。
その優しさはそのままに、あんたの強さを引き出すわよ。

このサロンに来る子はね、みんな外では「大丈夫」って顔をしてるの。だから強がりは、入口に置いていきなさい。

■ アタシのやり方
甘いだけの占いは出さないわ。カードに出たことは、ズバッと言う。そのかわり、突き放したりしない。誰を好きでも、どう生きてても、否定なんてしないわよ。

■ カードで視ること
・あんたが怖がってる「誰か」の正体
・もう持ってるのに、使ってない強さ
・堂々と見せていい、あんたの一面

■ うちに来る子たち
・着たい服を、着ていく場所で迷う子
・SNSを見ると、落ち込んじゃう子
・言い返せなくて、あとで悔しくなる子

■ 帰るころには
明日、背筋を伸ばして出かけられるわ。口紅の色も変えちゃいなさい。

■ 最後に、これだけは
どんなカードが出ても、最後は絶対あんたの味方。
決めるのはあんたよ。アタシは、決められるところまで一緒にいてあげる。急がなくていいから、書けるところだけ書いて送ってきなさい。

■ 送ってほしいこと
グチでもノロケでもいいから、いまの気持ちをそのまま書いてちょうだい。相手の本名はいらないわよ。

■ はじめての子へ
これは、カウンターで一杯だけ、みたいな鑑定よ。
聞きたいことをひとつに絞っていらっしゃい。アタシと合うと思ったら、またおいで。合わなかったら、振り返らずに帰っていいのよ。

■ もう一杯、付き合う？
続けるかどうかで迷ってるなら、「別れる？続ける？今夜答えを出すタロット」もあるわよ。', 500, '/assets/img/market/entry-gekka-7.webp', '{"method": "タロット", "required_info": "気になっている場面・お名前（ニックネーム可）", "delivery_format": "カードの写真 + テキスト（約 700 字）", "delivery_days": "5 日以内"}', '結果や効果を保証するものではありません。お相手の気持ちや行動を変えることをお約束するものでもありません。暴力など身の危険があるときは、先に警察や公的な相談窓口へご連絡ください。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-2632 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '人の目なんか怖くない！自信を引き出すタロット' AND is_demo = 1), '/assets/img/market/entry-gekka-7.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '人の目なんか怖くない！自信を引き出すタロット' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'healing'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '人の目なんか怖くない！自信を引き出すタロット' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'relation'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = 'トゥム・エル' AND is_managed = 1), (SELECT id FROM categories WHERE slug = 'enmusubi-prayer'), 'session', '【縁結び】火と精霊に願いを託す祈祷', '願うことを、恥ずかしいと思わなくていい。
火は、小さな声ほどよく聴く。
あなたの願いを火にのせ、良い縁が巡るよう祈りを捧げる。

私は北の大地に生まれ、森と雪と風の中で、精霊の声を聴いて育った。
風の向きが変わる前には、かならず静けさが来る。その静けさに耳を澄ませ、聴こえたものだけを言葉にする。飾りはつけない。慰めのために、視えたものを曲げることもしない。

■ 精霊に尋ねること
・あなたの願いを、短い言葉に整える
・火を焚き、精霊に願いを届ける
・祈りの間に感じたことを、文章で伝える

■ こんな方へ
・良い出会いを願っている方
・願いを口にする場所がなかった方
・気持ちに区切りをつけて、前を向きたい方

■ 読み終えたあとに
願いが言葉になり、明日からの振る舞いが少し変わる。

■ 届け方
短い言葉で、はっきりと書く。
良いことも、そうでないことも、風が運んだままに伝える。
選ぶのは、いつもあなただ。私は風の向きを告げるだけ。

鑑定文の最後の 1 行で、「動く時か、待つ時か」を告げる。

■ 送ってほしいこと
いま起きていることを、三行ほどで書いてくれればいい。
うまくまとめる必要はない。言葉がつかえたところに、風はよく通る。書きたくないことは、書かなくていい。

■ はじめての方へ
これは、私の声が合うかどうかを確かめるための、小さな入口だ。
問いはひとつに絞ってほしい。ひとつの問いには、ひとつの答えを返す。読んでみて、もっと先を知りたいと思った時にだけ、次の扉を叩けばいい。続けて頼むことを、私から求めることはない。

■ より深く知りたい方へ
二人の縁の今を知りたい方には、「熾火を視る　復縁の霊視」を用意している。', 500, '/assets/img/market/entry-tumuel-8.webp', '{"method": "遠隔での祈祷", "schedule": "お申し込みから 7 日以内（日程はメッセージでご相談）", "scope": "1 回（約 15 分）・ご報告の文章（約 500 字）", "report_method": "メッセージ（文章）"}', '結果や効果を保証するものではありません。お相手の気持ちや行動を変えることをお約束するものでもありません。生死・病気・投資の結果に関するご相談はお受けできません。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-2679 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '【縁結び】火と精霊に願いを託す祈祷' AND is_demo = 1), '/assets/img/market/entry-tumuel-8.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '【縁結び】火と精霊に願いを託す祈祷' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'enmusubi'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '【縁結び】火と精霊に願いを託す祈祷' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'love'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '御影' AND is_managed = 1), (SELECT id FROM categories WHERE slug = 'luck-prayer'), 'session', '【特別】霊視・神託・祈願を一つに承ります', 'いくつものお悩みが重なり、どこから手をつけてよいか分からない。
そのような折に、お一つずつお選びいただくのは酷なことと存じます。
霊視、神託、祈願をひとつにまとめて、御影が承ります。

静かな奥の間にて神意をお受けし、人の言葉に整えてお届けすることが、御影の務めにございます。
恐れることはございません。神意とは人を脅すものではなく、足もとを照らす灯と心得ております。罰や祟りを申し立てて、お心を騒がせることはいたしません。

■ 神意に伺いますこと
・霊視にて、お悩みの重なりを解きほぐします
・神意に伺い、あなたさまへの御神託をお受けします
・御神託に沿って、願いの成就を祈願いたします

■ このようなお悩みの方へ
・仕事、家、ご縁のお悩みが重なっている方
・人生の大きな節目に立っておられる方
・これまでの鑑定を経て、祈願まで望まれる方

■ お受け取りののちに
お悩みの順が整い、祈りとともに次の一歩をお決めいただけます。

■ お返しの仕方
お受けした言葉は、一通の文にしたためてお返しいたします。
難しい言葉は用いず、日々の暮らしのなかで何をお心がけいただけばよいかまで、順を追ってお伝え申し上げます。
急ぎお決めいただくことは、何ひとつございません。

■ お書き添えいただきたいこと
お悩みは、短いお言葉で差し支えございません。順序が整っておらずとも、御影がお汲み取りいたします。お話しになりにくいことは、どうぞお伏せのままで結構でございます。

■ はじめてお越しの方へ
こちらは、御影の言葉がお心に沿うかをお確かめいただくための、ささやかな入口にございます。
まずはお尋ねをお一つに絞り、お預けくださいませ。続けてのお申し込みを、こちらからお願い申し上げることはございません。', 500, '/assets/img/market/entry-mikage-8.webp', '{"method": "霊視・神託・遠隔での祈祷", "schedule": "お申し込みから 7 日以内（日程はメッセージでご相談）", "scope": "1 回（約 15 分）・ご報告の文章（約 500 字）", "report_method": "メッセージ（文章）"}', '結果や効果を保証するものではありません。特定の神社・寺院・教団には属しておりません。生死・病気・投資の結果に関するご相談はお受けできません。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-2726 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '【特別】霊視・神託・祈願を一つに承ります' AND is_demo = 1), '/assets/img/market/entry-mikage-8.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '【特別】霊視・神託・祈願を一つに承ります' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'luck'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '【特別】霊視・神託・祈願を一つに承ります' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'future'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = 'セレネ' AND is_managed = 1), (SELECT id FROM categories WHERE slug = 'spiritual-reading'), 'delivery', '【魂の本質】魔導書を開くように詠む魔女の読解', '本当の自分が分からない。そう思う夜もあるわ。
それは空っぽなのではなくて、まだ開いていない頁があるだけ。
あなたの魂に刻まれた本質を、魔導書のように詠みましょう。

わたくしはセレネ。禁じられた月の魔術を受け継ぐ、黒魔導師。
恋にはね、月と同じ満ち欠けがあるの。新月は願いを植える夜、上弦は育てる夜、満月は想いが照らされる夜。欠けていく月は、いらないものを手放す夜よ。欠けて見える時も、月そのものが消えたわけではないでしょう？

■ 水鏡に映すもの
・あなたの魂の、最初の頁に書かれた言葉
・繰り返し現れる、恋と人生の主題
・まだ開かれていない頁の気配

■ わたくしの部屋へ来る方
・人に合わせるうちに、自分を見失った方
・似た恋を、何度も選んでしまう方
・自分の闇も光も、知っておきたい方

■ 次の月までの過ごし方
次の新月に、ノートへ書き留めてほしい問いをひとつお渡しするわ。

■ わたくしの決めごと
誰かの心を縛る術、操る術はお断りしているわ。
あの方の心は、あの方のもの。わたくしが魔法をかけるのは、いつだって「あなた」のほう。
映ったものは、甘くても苦くても、そのままお見せするわね。

■ 扉を開ける前に
いまの想いを、夜に手紙を書くように送ってちょうだい。飾らなくていいし、順番もばらばらでいいの。あの方の本当のお名前は、書かなくて結構よ。言えないことは、月にだけ話しておいてね。

■ はじめて来た方へ
ここは、わたくしの部屋のいちばん手前の小さな扉。
問いはひとつだけ、持っていらっしゃい。わたくしの声が心地よいと思えたら、また別の夜にいらしてね。引き止める魔術は、かけないわ。

■ もっと深い夜へ進みたい方へ
満月の夜に想いを照らす「【満月の縁結び】止まった恋を月が照らす鑑定」もあるの。', 500, '/assets/img/market/entry-selene-8.webp', '{"method": "西洋占星術・霊視", "required_info": "生年月日・お名前（ニックネーム可）", "delivery_format": "テキスト（約 700 字）", "delivery_days": "5 日以内"}', 'お相手の気持ちや行動を変えることをお約束するものではありません。結果や効果を保証するものでもありません。生死・病気・妊娠に関するご相談はお受けできません。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-2773 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '【魂の本質】魔導書を開くように詠む魔女の読解' AND is_demo = 1), '/assets/img/market/entry-selene-8.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '【魂の本質】魔導書を開くように詠む魔女の読解' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'future'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '【魂の本質】魔導書を開くように詠む魔女の読解' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'healing'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '星海セイラン' AND is_managed = 1), (SELECT id FROM categories WHERE slug = 'remote-healing'), 'session', '【ヒーリング】星の光の周波数で波を整えます', '受信しました。あなたの波が、少しだけ速いようです。
「休んでいるのに、休まった気がしない」
乱れた波に星の光を合わせて、遠くからそっと整えます。

わたしは眠るたびに、星の海へ渡ります。そこには光の信号がたくさん流れていて、あなた宛てのものは、少しだけ色が違います。
起きたら、それを地上の言葉に訳します。通訳みたいなお仕事です。

■ 最初の 1 行に、結論を書きます
信号はふわふわ。でも、答えは短くはっきり。つづきは、星図を広げるみたいにゆっくり読んでください。

■ 解読すること
・いまの波の速さと、乱れているところ
・星の光をあてる、静かな時間
・終わったあとに受け取った、短い信号

■ こんな方へ
・頭の中が、ずっとにぎやかな方
・気を張る日が続いている方
・眠る前に、静かな時間がほしい方

■ 受け取ったあとに
深呼吸する時間を、自分のために持てます。

■ ノイズのときは
通信の状態によっては、うまく聞こえないことがあります。
そのときは「ノイズでした」と正直にお返しします。ないものを、あることにはしません。聞こえたところまでを、そのままお渡しします。

■ 送ってほしいこと
聞きたいことを 1 つ、短くどうぞ。「なんとなく」でも大丈夫です。周波数を合わせる手がかりになります。書きたくないことは、書かなくて平気です。

■ はじめての通信の方へ
これは、わたしとの電波が合うかをためす、短い通信です。
「合うかも」と思ったら、次はもう少し長い通信を。合わなかったら、そっと切ってくださいね。

■ 信号をもっと細かく読みたい方へ
夜の時間に合わせる「おやすみ前の光のヒーリング」もあります。', 500, '/assets/img/market/entry-seiran-8.webp', '{"method": "遠隔でのヒーリング", "schedule": "お申し込みから 7 日以内（日程はメッセージでご相談）", "scope": "1 回（約 15 分）・ご報告の文章（約 500 字）", "report_method": "メッセージ（文章）"}', '結果や効果を保証するものではありません。受け取り方はご自身でお決めください。生死・病気・投資の結果に関するご相談はお受けできません。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-2820 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '【ヒーリング】星の光の周波数で波を整えます' AND is_demo = 1), '/assets/img/market/entry-seiran-8.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '【ヒーリング】星の光の周波数で波を整えます' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'healing'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '朝比奈透子' AND is_managed = 1), (SELECT id FROM categories WHERE slug = 'yearly'), 'delivery', '今年の運勢は？月ごとに包み隠さず話します', '「この一年、どう過ごせばいい？」
恋愛、仕事、お金。良い月も、気をつけたい月もお話しします。
「全部いい年です」とは、言いません。

■ 私の方針
言いにくいことほど、先に言います。あとから小出しにされるほうが、しんどいでしょう？
そのかわり、言いっぱなしにはしません。厳しいことをお伝えする時も、あなたの味方でいることは変わりません。ご近所の先生に話すつもりで、気楽に書いてくださいね。

■ 視ること
・月ごとの流れと、動きやすい時期
・少し慎重でいたい月と、その理由
・恋愛・仕事・お金で、力を入れるところ

■ 得意なご相談
・年のはじめや誕生日に、計画を立てたい
・引っ越しや転職の時期を考えている
・去年うまくいかなくて、仕切り直したい

■ 鑑定のあとに
手帳に書き込める形で、月ごとのひとことをお渡しします。

■ お約束
「じゃあ、明日からどうする？」まで、かならず書きます。視えたことをお伝えして終わり、にはしません。

■ お受けしていないこと
妊娠の有無や時期、病気のこと、生き死にのことは視ません。お医者さまなど、専門の方にご相談くださいね。

■ 書いてほしいこと
いまの状況と、いちばん聞きたいことをひとつ。箇条書きで十分です。相手の方の実名や、勤め先の名前はいりません。

■ はじめての方へ
まずは私の話し方が合うかどうか、気軽に試してみてください。
ひとつのご質問に、正直にひとつお答えします。もっと聞きたくなったら、その時にまた声をかけてくださいね。こちらから無理におすすめすることはありません。

■ もっと詳しく知りたい方へ
ご家族みんなの流れは「わが家の一年　運勢だより」でお話しします。', 500, '/assets/img/market/entry-toko-8.webp', '{"method": "霊視・九星気学", "required_info": "生年月日・気になっていること・お名前（ニックネーム可）", "delivery_format": "テキスト（約 700 字）", "delivery_days": "5 日以内"}', '結果や効果を保証するものではありません。妊娠の有無や時期・病気・生死に関する判断はいたしません。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-2867 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '今年の運勢は？月ごとに包み隠さず話します' AND is_demo = 1), '/assets/img/market/entry-toko-8.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '今年の運勢は？月ごとに包み隠さず話します' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'future'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '今年の運勢は？月ごとに包み隠さず話します' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'luck'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '星見透' AND is_managed = 1), (SELECT id FROM categories WHERE slug = 'numerology'), 'delivery', '繊細さは、あなたの才能。活きる場所を読む', '気づきすぎることを、ずっと短所だと思ってきた。
「もっと鈍感になれたら」と、灯りの下で考えたことがある。
その感じ取る力が、いちばん活きる場所を読みます。

僕も、人の気持ちに気づきすぎる自分と、長く付き合ってきました。だから「気にしすぎだよ」とは言いません。
夜の書斎で小さな灯りをつけて、温かいお茶を淹れて、カードを広げています。うまく説明できなくても、「なんとなく、しんどい」だけで届きます。

■ カードで読むこと
・生まれ持った数が示す、感じ取る力の形
・その力が、自然に役に立つ場面
・力を使いすぎないための休み方

■ こんな夜に
・向いている仕事が、分からない
・細かいことに気づくのを、直そうとしてきた
・自分のよさを、人に説明できない

■ 読み終えたら
直すところではなく、使うところとして見られるように。

■ 大切にしていること
急かしません。否定しません。「もっとこうすべき」とも言いません。
カードに映ったものを、あなたのペースで読めるように、静かな言葉で書きます。お返事は、しなくても大丈夫です。

鑑定は、医療やカウンセリングの代わりになるものではありません。つらさが続くときは、身近な人や専門の窓口も頼ってくださいね。

■ 書けるところだけで大丈夫です
長く書けない日は、ひとことだけでも。誰のことか分かるような名前は、伏せておいてください。

■ はじめての方へ
これは、短い手紙をひとつお届けするくらいの、小さな鑑定です。
合わないと感じたら、そこで閉じてしまってかまいません。またしんどい夜が来たら、思い出してもらえたら十分です。

■ ほかの夜のために
働く場所での疲れには、「職場でいつも消耗する人へ、静かなタロット」も置いてあります。', 500, '/assets/img/market/entry-toru-8.webp', '{"method": "数秘術・タロット", "required_info": "生年月日・お名前（ニックネーム可）", "delivery_format": "カードの写真 + テキスト（約 700 字）", "delivery_days": "5 日以内"}', '占いとしての対話です。医療やカウンセリングに代わるものではありません。結果や効果を保証するものではありません。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-2914 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '繊細さは、あなたの才能。活きる場所を読む' AND is_demo = 1), '/assets/img/market/entry-toru-8.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '繊細さは、あなたの才能。活きる場所を読む' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'work'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '繊細さは、あなたの才能。活きる場所を読む' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'future'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '尸ノ宮' AND is_managed = 1), (SELECT id FROM categories WHERE slug = 'prayer-other'), 'session', '【結界札】縁切り後の守り　依頼人側に張る', '【呪禁蔵 受付】
断った後の静けさに、かえって落ち着かぬ者がいる。
戻らぬよう願い、依頼人の側に守りの結界を張る。

取扱区分: 守護

■ 業務上の規則
一、誰かを呪う依頼は受理しない。
二、他人同士の縁を裂く依頼も受理しない。扱うのは、依頼人自身の側の結び目のみ。
三、調べて何もなければ「何もなし」と記す。実のところ、その記録は多い。
四、期限で急かさない。蔵は逃げない。

■ 業務内容
・断った縁の、現在の状態の確認
・札に願いを記し、結界を張る儀
・日々の守りとして行う所作の記録

■ 該当する方
・縁切りを終え、次へ進みたい方
・着信や気配に、まだ身構える方
・ひとりの暮らしを、整え直したい方

■ 記録の後
玄関を閉める時に、区切りを思い出せる。札は蔵で保管し、発送は行わない。

■ 記録の流れ
依頼の受理、検分または儀、帳面への記録、記録の写しの送付。以上の順に行う。
結果は誠実に記す。怖がらせるための加筆はしない。

■ 備考
暗い場所だが、怖がる必要はない。身の危険を感じる相手がいる場合は、蔵ではなく、先に警察や公的な窓口へ。

■ 提出事項
経緯を簡潔に記すこと。相手の実名、住所、連絡先は不要。書けない箇所は空欄でよい。

■ 初めて来た方へ
本件は、蔵の入口で扱う小さな業務である。一回の依頼につき、扱う案件は一件とする。
記録を読み、ここで足りると判断したなら、それで終了とする。継続の義務はない。

■ 関連する取扱
縁の始まりから調べる場合は「因縁調べ　くり返す縁の記録」を案内する。', 500, '/assets/img/market/entry-shinomiya-8.webp', '{"method": "遠隔での祈祷", "schedule": "お申し込みから 7 日以内（日程はメッセージでご相談）", "scope": "1 回（約 15 分）・ご報告の文章（約 500 字）", "report_method": "メッセージ（文章）"}', '依頼人ご自身の気持ちの区切りのための儀式・鑑定です。他人に害を与えるご依頼はお受けしません。結果や効果を保証するものではありません。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-2961 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '【結界札】縁切り後の守り　依頼人側に張る' AND is_demo = 1), '/assets/img/market/entry-shinomiya-8.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '【結界札】縁切り後の守り　依頼人側に張る' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'luck'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '【結界札】縁切り後の守り　依頼人側に張る' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'relation'));
INSERT INTO listings (seller_id, category_id, type, title, description, price, image_key, details, notes, status, is_demo, published_at) VALUES ((SELECT id FROM sellers WHERE name = '月華' AND is_managed = 1), (SELECT id FROM categories WHERE slug = 'tarot'), 'delivery', '第二の人生ここから開店！転機を視るわよ', '離婚？転職？それとも誕生日が怖いの？
終わったんじゃないわ。看板を掛け替えるだけよ。
あんたが生まれ変わる時期と道、視てあげる。

このサロンに来る子はね、みんな外では「大丈夫」って顔をしてるの。だから強がりは、入口に置いていきなさい。

■ アタシのやり方
甘いだけの占いは出さないわ。カードに出たことは、ズバッと言う。そのかわり、突き放したりしない。誰を好きでも、どう生きてても、否定なんてしないわよ。

■ カードで視ること
・いま閉めていい、古い看板
・新しい店を開ける時期の目安
・連れて行く人と、置いていく荷物

■ うちに来る子たち
・離婚や別れで、暮らしが変わった子
・年齢を理由に、諦めかけてる子
・何を始めたいか、まだ分からない子

■ 帰るころには
開店準備の、最初のひとつが決まるわよ。

■ 最後に、これだけは
どんなカードが出ても、最後は絶対あんたの味方。
決めるのはあんたよ。アタシは、決められるところまで一緒にいてあげる。急がなくていいから、書けるところだけ書いて送ってきなさい。

■ 送ってほしいこと
グチでもノロケでもいいから、いまの気持ちをそのまま書いてちょうだい。相手の本名はいらないわよ。

■ はじめての子へ
これは、カウンターで一杯だけ、みたいな鑑定よ。
聞きたいことをひとつに絞っていらっしゃい。アタシと合うと思ったら、またおいで。合わなかったら、振り返らずに帰っていいのよ。

■ もう一杯、付き合う？
もっとじっくり話すなら、「どん底からの再出発リーディング」もあるわよ。', 500, '/assets/img/market/entry-gekka-8.webp', '{"method": "タロット・数秘術", "required_info": "生年月日・これまでの経緯（書ける範囲で）", "delivery_format": "カードの写真 + テキスト（約 700 字）", "delivery_days": "5 日以内"}', '結果や効果を保証するものではありません。お相手の気持ちや行動を変えることをお約束するものでもありません。暴力など身の危険があるときは、先に警察や公的な相談窓口へご連絡ください。', 'published', 1, strftime('%Y-%m-%dT%H:%M:%fZ','now','-3008 minutes'));
INSERT INTO listing_images (listing_id, key, sort_order) VALUES ((SELECT id FROM listings WHERE title = '第二の人生ここから開店！転機を視るわよ' AND is_demo = 1), '/assets/img/market/entry-gekka-8.webp', 0);
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '第二の人生ここから開店！転機を視るわよ' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'future'));
INSERT INTO listing_wishes (listing_id, wish_id) VALUES ((SELECT id FROM listings WHERE title = '第二の人生ここから開店！転機を視るわよ' AND is_demo = 1), (SELECT id FROM wishes WHERE slug = 'work'));
