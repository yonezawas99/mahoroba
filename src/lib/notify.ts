// 会員への通知（サイト内の通知一覧 + メール）と、管理画面の操作履歴
import type { Context } from 'hono';
import type { AppEnv } from '../env';
import { cfg } from '../env';
import { translateTexts } from './i18n';
import { sendMail } from './ses';

export type Note = { kind: 'message' | 'request' | 'review' | 'admin' | 'info'; title: string; body?: string; link?: string };

/**
 * 会員に通知する。通知一覧に 1 件足し、メール通知を止めていなければメールも送る（応答は待たせない）。
 * force = true は利用停止など、通知設定にかかわらず伝えるもの
 */
export async function notify(c: Context<AppEnv>, userId: number | null | undefined, n: Note, opts: { mail?: boolean; force?: boolean } = {}): Promise<void> {
  if (!userId) return;
  const db = c.env.DB;
  await db
    .prepare('INSERT INTO notifications (user_id, kind, title, body, link) VALUES (?, ?, ?, ?, ?)')
    .bind(userId, n.kind, n.title.slice(0, 120), (n.body || '').slice(0, 1000), n.link || '')
    .run();
  if (opts.mail === false) return;
  c.executionCtx.waitUntil(
    (async () => {
      const u = await db.prepare('SELECT email, display_name, mail_notify, lang FROM users WHERE id = ? AND deleted_at IS NULL').bind(userId).first<{ email: string; display_name: string; mail_notify: number; lang: string }>();
      if (!u || (!u.mail_notify && !opts.force)) return;
      const conf = cfg(c.env);
      const [subject, text] = await translateTexts(db, u.lang, [
        `【${conf.siteName}】${n.title}`,
        `${u.display_name || '会員'} 様\n\n${n.title}\n${n.body ? `\n${n.body}\n` : ''}${n.link ? `\n${conf.siteUrl}${n.link}\n` : ''}\n--\n${conf.siteName}\nメール通知は、マイページの「設定」から止められます。`,
      ]);
      await sendMail(c.env, { to: [u.email], subject, text });
    })()
  );
}

/** 管理画面での操作を記録する（誰が・何を・何に） */
export const logAdmin = (c: Context<AppEnv>, action: string, targetType: string, targetId: number | null, detail = '') =>
  c.env.DB.prepare('INSERT INTO admin_logs (admin_id, action, target_type, target_id, detail) VALUES (?, ?, ?, ?, ?)')
    .bind(c.get('user').id, action, targetType, targetId, detail.slice(0, 500))
    .run();
