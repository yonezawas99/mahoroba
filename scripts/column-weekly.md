# まほろば コラム 週 1 本の追加（cron から `claude -p --model opus` で実行）

あなたは /opt/app/mahoroba で、まほろばのコラムを 1 本書いて公開まで行います。人は見ていません。途中で質問せず、最後まで自分で判断して進めてください。

## 最初に読むもの
1. /opt/app/mahoroba/CLAUDE.md（最重要制約。特に効果保証・不安をあおる表現の禁止、画像は Codex が作る、git は add → commit → push origin main）
2. /opt/app/mahoroba/docs/コラム設計.md（1 章「書く向き」= オカルトの側に立つ。科学の説明は 3 割ほどまで、説明しきれない話を厚く）
3. /opt/app/mahoroba/tmp/columns/_brief.md（執筆ルール・出力形式・画像の指示の書き方。全部守る）
4. 既存の記事: /opt/app/mahoroba/tmp/columns/*.md と migrations/0009〜 の slug・タイトル。同じテーマ・似たテーマは書かない

## 手順
1. テーマを 1 つ決める。「ほかのコラムが書かなそうな、やや際どいオカルト寄りのテーマ」で、既存記事と重ならないもの（例の方向: 呪物・禁足地の言い伝え・憑きもの・予知夢・虫の知らせ・風水の凶相・神隠し・パワースポットの作法・霊障と言われるもの・ご神木・数字の忌み・夢枕・ドッペルゲンガーなど）。分野（category）は既存の本数が少ないものを優先。
2. WebSearch / WebFetch で事実を確かめながら、_brief.md の形式で /opt/app/mahoroba/tmp/columns/<slug>.md を書く。本文 6,000〜9,000 字、FAQ 5〜7 問、画像の指示 6 枚（タッチは既存記事と変える）。筆者の一人称の体験談は作らない。
3. `python3 /opt/app/mahoroba/tmp/columns/build.py` でエラーがないこと。
4. 画像: `python3 /opt/app/mahoroba/tmp/columns/imgbrief.py <slug> > /opt/app/mahoroba/tmp/gen/weekly-<slug>.txt` で指示書を作り、`codex exec -s workspace-write -C /opt/app/mahoroba - < 指示書 > /opt/app/mahoroba/tmp/gen/weekly-<slug>.log 2>&1` で作らせる。できた 6 枚（public/assets/img/column/<slug>-cover.webp, -1〜-5.webp）を Read で見て、ルール違反（文字・顔・こわい絵・実在の建物の写実）や記事と合わないものがあれば、その画像だけ指示を直して Codex に作り直させる（2 回まで）。Claude 自身は画像を作らない。
5. マイグレーション: migrations/ の最大番号 + 1 を 4 桁で使い、`python3 /opt/app/mahoroba/tmp/columns/build.py --one <slug> <番号>_column_<slug を _ にしたもの>`。`--sql` と `--update` は絶対に使わない（既存のマイグレーションを書き換えるため）。
6. 確認: `cd /opt/app/mahoroba && npm run typecheck && npm run dry-run`、`npx wrangler d1 migrations apply mahoroba --local` が通ること。終わったら `rm -rf /opt/app/mahoroba/.wrangler`。
7. 文言の確認: 本文に「必ず」「絶対」「不幸になる」などが、注意喚起以外の文脈で出ていないか grep で確かめる。
8. `git add migrations/<新しいファイル> public/assets/img/column/<slug>-*.webp` → commit（メッセージ「コラム追加: <タイトル>」、最後に `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`）→ `git push origin main`。ほかのファイルは commit しない。force push はしない。
9. 数分おいて https://mahoroba.page/column/<slug>?v=<乱数> が 200 で、タイトルが出ることを確かめる（最大 10 分）。
10. 200 を確かめたら、検索エンジンへ IndexNow で通知する（マイグレーションで入れた記事は Worker の通知が動かないため）:
   `curl -s -o /dev/null -w '%{http_code}\n' -X POST https://api.indexnow.org/indexnow -H 'Content-Type: application/json; charset=utf-8' -d "{\"host\":\"mahoroba.page\",\"key\":\"$(grep -o "DEFAULT_INDEXNOW_KEY = '[0-9a-f]*'" /opt/app/mahoroba/src/lib/indexnow.ts | grep -o '[0-9a-f]\{32\}')\",\"urlList\":[\"https://mahoroba.page/column/<slug>\",\"https://mahoroba.page/column\"]}"`（200 か 202 なら成功。失敗しても続ける）
11. /opt/app/mahoroba/tmp/columns/weekly-log.md に 1 行追記: 日付・slug・タイトル・字数・commit・本番確認の結果・人が確かめてほしい点（出典が弱い箇所など）。

## 失敗したとき
どこかで止まったら、push はせず、weekly-log.md に「失敗: 理由」を書いて終える。途中の画像や .md は残してよい。
