// パスワードのハッシュ化（PBKDF2-SHA256）とポリシー検証
// 形式: pbkdf2-sha256$<iterations>$<salt_b64>$<hash_b64>
// このファイルは import を持たない（scripts/hash-password.mjs が Node から直接読み込むため）。型注釈以外の TS 構文も使わない

const PREFIX = 'pbkdf2-sha256';
/** Workers の WebCrypto PBKDF2 は 100,000 回が上限 */
export const PBKDF2_ITERATIONS = 100000;

const b64 = (u8: Uint8Array): string => btoa(String.fromCharCode(...u8));
const unb64 = (s: string): Uint8Array => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

async function derive(password: string, salt: Uint8Array, iterations: number): Promise<Uint8Array> {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: salt as BufferSource, iterations }, key, 256);
  return new Uint8Array(bits);
}

export async function hashPassword(password: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const hash = await derive(password, salt, PBKDF2_ITERATIONS);
  return `${PREFIX}$${PBKDF2_ITERATIONS}$${b64(salt)}$${b64(hash)}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const parts = stored.split('$');
  if (parts.length !== 4 || parts[0] !== PREFIX) return false;
  const iterations = parseInt(parts[1], 10);
  if (!Number.isFinite(iterations) || iterations < 1000 || iterations > PBKDF2_ITERATIONS) return false;
  try {
    const got = b64(await derive(password, unb64(parts[2]), iterations));
    const want = parts[3];
    if (got.length !== want.length) return false;
    let r = 0;
    for (let i = 0; i < got.length; i++) r |= got.charCodeAt(i) ^ want.charCodeAt(i);
    return r === 0;
  } catch {
    return false;
  }
}

const WEAK_WORDS = ['password', 'passw0rd', 'p@ssw0rd', 'p@ssword', 'qwerty', 'admin', 'letmein', 'welcome', 'iloveyou', 'abc123', 'mahoroba', 'まほろば'];
const KEY_ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm', '1234567890'];

/** 4 文字以上の連番（1234 / abcd / dcba）やキーボード並び（qwer / asdf）を含むか */
function hasSequence(lower: string): boolean {
  let up = 1;
  let down = 1;
  for (let i = 1; i < lower.length; i++) {
    const d = lower.charCodeAt(i) - lower.charCodeAt(i - 1);
    const alnum = /[a-z0-9]/.test(lower[i]) && /[a-z0-9]/.test(lower[i - 1]);
    up = alnum && d === 1 ? up + 1 : 1;
    down = alnum && d === -1 ? down + 1 : 1;
    if (up >= 4 || down >= 4) return true;
  }
  for (const row of KEY_ROWS) {
    const rev = row.split('').reverse().join('');
    for (let i = 0; i + 4 <= row.length; i++) {
      if (lower.includes(row.slice(i, i + 4)) || lower.includes(rev.slice(i, i + 4))) return true;
    }
  }
  return false;
}

/**
 * パスワードポリシー（厳格）。違反理由の配列を返す（空なら OK）。緩めないこと。
 *   12〜128 文字 / 英大文字・英小文字・数字・記号を各 1 文字以上 / 空白なし / 8 種類以上の文字 /
 *   ユーザー名を含まない / 推測しやすい語を含まない / 同じ文字の 3 連続なし / 4 文字以上の連番・キーボード並びなし
 */
export function validatePasswordPolicy(password: string, username = ''): string[] {
  const errs: string[] = [];
  const lower = password.toLowerCase();
  if (password.length < 12) errs.push('12文字以上にしてください');
  if (password.length > 128) errs.push('128文字以下にしてください');
  if (!/[a-z]/.test(password)) errs.push('英小文字を含めてください');
  if (!/[A-Z]/.test(password)) errs.push('英大文字を含めてください');
  if (!/[0-9]/.test(password)) errs.push('数字を含めてください');
  if (!/[^A-Za-z0-9\s]/.test(password)) errs.push('記号を含めてください');
  if (/\s/.test(password)) errs.push('空白は使用できません');
  if (new Set(password).size < 8) errs.push('8種類以上の文字を使ってください');
  if (username && lower.includes(username.toLowerCase())) errs.push('ユーザー名を含めないでください');
  if (WEAK_WORDS.some((w) => lower.includes(w))) errs.push('推測しやすい語（password, admin, mahoroba 等）は含められません');
  if (/(.)\1{2,}/.test(password)) errs.push('同じ文字を3回以上連続させないでください');
  if (hasSequence(lower)) errs.push('連番やキーボード並び（1234, abcd, qwer 等）は含められません');
  return errs;
}
