// Cloudflare Turnstile サーバー側検証
const VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

export async function verifyTurnstile(secret: string | undefined, token: string | undefined, ip?: string): Promise<boolean> {
  if (!secret) {
    // シークレット未設定 = 設定ミス。安全側に倒して常に失敗させる
    console.error('TURNSTILE_SECRET_KEY is not set');
    return false;
  }
  if (!token || token.length > 2048) return false;
  const body = new URLSearchParams({ secret, response: token });
  if (ip) body.set('remoteip', ip);
  try {
    const res = await fetch(VERIFY_URL, { method: 'POST', body });
    if (!res.ok) return false;
    const json = (await res.json()) as { success?: boolean };
    return json.success === true;
  } catch (e) {
    console.error('turnstile verify failed', e);
    return false;
  }
}
