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
