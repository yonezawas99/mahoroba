// 画像: R2 に保存し、カスタムドメイン（IMAGE_BASE_URL）から直接配信する。Worker は配信に関与しない
import type { Bindings } from '../env';
import { randomHex } from './util';

export const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
export const IMAGES_PER_PAGE = 30;

export type ImageRow = { id: number; key: string; mime: string; size: number; original_name: string; created_at: string };

/** 先頭バイトから画像形式を判定する（拡張子や申告された Content-Type は信用しない） */
function sniff(b: Uint8Array): { mime: string; ext: string } | null {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return { mime: 'image/jpeg', ext: 'jpg' };
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return { mime: 'image/png', ext: 'png' };
  if (b[0] === 0x47 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x38) return { mime: 'image/gif', ext: 'gif' };
  if (b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50) return { mime: 'image/webp', ext: 'webp' };
  return null;
}

/** userId は管理ユーザーの id。会員がアップロードしたものは null */
export async function saveImage(env: Bindings, file: File, userId: number | null, maxBytes = MAX_IMAGE_BYTES): Promise<{ ok: true; key: string } | { ok: false; error: string }> {
  if (file.size === 0) return { ok: false, error: 'ファイルを選択してください' };
  if (file.size > maxBytes) return { ok: false, error: `${Math.floor(maxBytes / 1024 / 1024)}MB 以下の画像にしてください` };
  const buf = await file.arrayBuffer();
  const kind = sniff(new Uint8Array(buf, 0, Math.min(12, buf.byteLength)));
  if (!kind) return { ok: false, error: 'JPEG / PNG / GIF / WebP のみアップロードできます' };
  const now = new Date();
  const key = `images/${now.getUTCFullYear()}/${String(now.getUTCMonth() + 1).padStart(2, '0')}/${randomHex(16)}.${kind.ext}`;
  // キーは毎回ランダム = 内容が変わらないので長期キャッシュさせる
  await env.IMAGES.put(key, buf, { httpMetadata: { contentType: kind.mime, cacheControl: 'public, max-age=31536000, immutable' } });
  await env.DB.prepare('INSERT INTO images (key, mime, size, original_name, uploaded_by) VALUES (?, ?, ?, ?, ?)')
    .bind(key, kind.mime, file.size, file.name.slice(0, 200), userId)
    .run();
  return { ok: true, key };
}

/** 新しい順。OFFSET を使わず id で続きを引く（件数が増えても読み取り行数が増えない） */
export async function listImages(db: D1Database, beforeId?: number): Promise<{ rows: ImageRow[]; nextBefore: number | null }> {
  const { results } = await db
    .prepare('SELECT id, key, mime, size, original_name, created_at FROM images WHERE id < ? ORDER BY id DESC LIMIT ?')
    .bind(beforeId && beforeId > 0 ? beforeId : Number.MAX_SAFE_INTEGER, IMAGES_PER_PAGE + 1)
    .all<ImageRow>();
  const rows = results.slice(0, IMAGES_PER_PAGE);
  return { rows, nextBefore: results.length > IMAGES_PER_PAGE ? rows[rows.length - 1].id : null };
}

export async function deleteImage(env: Bindings, id: number): Promise<boolean> {
  const row = await env.DB.prepare('SELECT key FROM images WHERE id = ?').bind(id).first<{ key: string }>();
  if (!row) return false;
  await env.IMAGES.delete(row.key);
  await env.DB.prepare('DELETE FROM images WHERE id = ?').bind(id).run();
  return true;
}
