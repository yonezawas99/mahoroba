# 設計

- ルート: `src/routes/admin/admins.tsx`（`/mahoroba_admin/admins`、`/admins/:id`、`/admins/:id/password`）。メニューは「設定」の下
- スキーマ変更なし（`admin_users` をそのまま使う）。権限は 1 種類のまま（U9 は未定のまま）
- 削除はせず無効化（操作履歴・メッセージの担当者名を残すため）。無効化・再発行で対象の `admin_sessions` を削除
- 自分自身は無効化・再発行できない（ロックアウト防止。自分のパスワードは `/password`）
- ユーザー名は英数字と `_ . -` の 3〜64 文字、大文字小文字を区別せず重複不可。あとから変更不可
- 操作履歴の対象種別 `admin` を追加（`/logs` から `/admins/:id` にリンク）
