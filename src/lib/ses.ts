// AWS SES v2 SendEmail（aws4fetch で SigV4 署名。SDK 不使用・バンドル最小）
import { AwsClient } from 'aws4fetch';
import type { Bindings } from '../env';
import { cfg } from '../env';
import { b64encode } from './util';

export type MailInput = { to: string[]; subject: string; text: string; replyTo?: string };
export type MailResult = { ok: boolean; error?: string };

export const sesConfigured = (env: Bindings): boolean => !!(env.AWS_SES_ACCESS_KEY_ID && env.AWS_SES_SECRET_ACCESS_KEY);

/** 有効なアドレスだけに絞る（ヘッダインジェクション防止） */
const clean = (list: string[]) => list.map((s) => s.trim()).filter((s) => /^[^\s<>@,;]+@[^\s<>@,;]+$/.test(s));

/** `表示名 <addr>` の表示名が非 ASCII なら RFC 2047（B エンコード）にする */
function encodeFrom(from: string): string {
  const m = /^(.*?)\s*<([^<>\s]+)>$/.exec(from);
  if (!m || /^[\x20-\x7e]*$/.test(m[1])) return from;
  return `=?UTF-8?B?${b64encode(new TextEncoder().encode(m[1].replace(/^"|"$/g, '')))}?= <${m[2]}>`;
}

export async function sendMail(env: Bindings, mail: MailInput): Promise<MailResult> {
  if (!sesConfigured(env)) return { ok: false, error: 'SES が未設定です（AWS_SES_ACCESS_KEY_ID / AWS_SES_SECRET_ACCESS_KEY）' };
  const { sesRegion, mailFrom } = cfg(env);
  const to = clean(mail.to);
  if (!to.length) return { ok: false, error: '宛先がありません' };
  const replyTo = clean(mail.replyTo ? [mail.replyTo] : []);
  const aws = new AwsClient({ accessKeyId: env.AWS_SES_ACCESS_KEY_ID!, secretAccessKey: env.AWS_SES_SECRET_ACCESS_KEY!, region: sesRegion, service: 'ses' });
  try {
    const res = await aws.fetch(`https://email.${sesRegion}.amazonaws.com/v2/email/outbound-emails`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        FromEmailAddress: encodeFrom(mailFrom),
        Destination: { ToAddresses: to },
        ReplyToAddresses: replyTo.length ? replyTo : undefined,
        Content: { Simple: { Subject: { Data: mail.subject.replace(/[\r\n]+/g, ' '), Charset: 'UTF-8' }, Body: { Text: { Data: mail.text, Charset: 'UTF-8' } } } },
      }),
    });
    if (!res.ok) {
      const t = await res.text();
      console.error('SES error', res.status, t);
      return { ok: false, error: `SES ${res.status}: ${t.slice(0, 300)}` };
    }
    return { ok: true };
  } catch (e) {
    console.error('SES fetch failed', e);
    return { ok: false, error: String(e) };
  }
}
