-- 占い師 8 名のアイコンを、画材・背景色・構図の違う絵に差し替える（一覧で同じに見えないように）
UPDATE sellers SET avatar_key = replace(avatar_key, '/avatar-', '/icon-'), updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')
 WHERE is_managed = 1 AND avatar_key IN (
  '/assets/img/market/avatar-tumuel.webp', '/assets/img/market/avatar-mikage.webp', '/assets/img/market/avatar-selene.webp', '/assets/img/market/avatar-seiran.webp',
  '/assets/img/market/avatar-toko.webp', '/assets/img/market/avatar-toru.webp', '/assets/img/market/avatar-shinomiya.webp', '/assets/img/market/avatar-gekka.webp');
