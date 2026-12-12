# 設計

| 項目 | 内容 |
|---|---|
| `/llms.txt` | llmstxt.org 形式。サイト概要・注意事項・探す導線・ガイド・コラム一覧（.md へのリンク） |
| `/llms-full.txt` | llms.txt + ガイド・運営情報の固定ページ + コラム最大 50 本の全文 |
| `.md` 版 | 公開ページの URL + `.md`（トップは `/index.md`）。`Accept: text/markdown`（text/html を含まない）でも同じ URL で返す |
| 実装 | `src/lib/agent.ts`（生成）・`src/lib/agent-paths.ts`（対象 URL）・`src/routes/site.tsx`（ミドルウェア・キャッシュ 600 秒） |
| ヘッダー | `Link: <HTML の URL>; rel="canonical"`、`Vary: Accept`。公開前（SITE_INDEXABLE ≠ 1）は `X-Robots-Tag: noindex` |
| HTML | 対象ページの head に `<link rel="alternate" type="text/markdown">`。トップに WebSite の JSON-LD（SearchAction・運営会社） |
| robots.txt | 公開後は AI の検索・回答用クローラーを明示的に許可。`Content-Signal: search=yes, ai-input=yes, ai-train=yes`（学習も許可。2026-12-12 ユーザー決定） |
