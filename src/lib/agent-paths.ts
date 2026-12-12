// Markdown 版（AI エージェント向け）がある公開ページの URL パターン。views からも読むので依存を持たない
// 固定ページ（views/site/pages.tsx の PAGES）は StaticPage が md を指定する

export const MD_PATTERNS = [
  /^\/$/,
  /^\/(explore|categories|wishes|sellers|column)$/,
  /^\/(categories|wishes)\/[a-z0-9-]{1,60}$/,
  /^\/(items|sellers)\/[0-9]{1,10}$/,
  /^\/column\/category\/[a-z]{1,20}$/,
  /^\/column\/authors\/[a-z0-9-]{1,60}$/,
  /^\/column\/[a-z0-9-]{1,60}$/,
];
/** ページの Markdown 版の URL（トップは /index.md） */
export const mdUrl = (path: string): string => (path === '/' ? '/index.md' : `${path}.md`);
