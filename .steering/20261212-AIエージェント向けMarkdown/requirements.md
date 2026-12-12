# 要件 — AI エージェント向け Markdown

- ChatGPT・Claude・Perplexity などの AI 検索・エージェントに、まほろばの内容を読み取りやすい形で渡す
- Cloudflare の有料機能（Markdown for Agents）は使わず、Worker で自前に生成する（コスト最優先）
- 公開ページと同じ公開中のデータだけを使い、全員に同じ内容を返してキャッシュする
- 先行公開中（決済なし）・効果を保証しないことを Markdown 版にも明記する
