# タスク

- [x] Markdown 生成（トップ・一覧・詳細・出品者・コラム・固定ページ）
- [x] /llms.txt・/llms-full.txt
- [x] .md ルートと Accept による振り分け・キャッシュ
- [x] head の alternate リンク・トップの JSON-LD
- [x] robots.txt の AI クローラー許可
- [ ] 本番で /llms.txt・/index.md・/items/:id.md・/column/:slug.md を確認
- [ ] Cloudflare の AI クローラーブロック設定（Security > Bots / AI Crawl Control）が無効か確認
- [x] IndexNow: キーファイル `/<キー>.txt`、出品（`purgeListingPages`）とコラム（`purgeColumnPages`）の変更時に api.indexnow.org へ通知（公開前は送らない）
- [ ] 本番で キーファイルが開けるか・Bing Webmaster Tools の IndexNow に送信履歴が出るか確認
- [x] よくある質問を 34 問・5 分類に拡充（本文は `src/lib/faq.ts`。HTML・FAQPage の構造化データ・/faq.md で共通）
- [x] /about を書き直し（サービスの定義・できること・流れ・方針・名前・運営会社。AboutPage + Organization の構造化データ）。既定の meta description とトップの説明・llms.txt の概要を強化
