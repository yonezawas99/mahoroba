// 管理ユーザー: 管理画面にログインできるアカウントの一覧・追加・編集・仮パスワードの再発行
//   - 権限は 1 種類（全員が同じ操作をできる）。削除はせず「無効」にする（操作履歴の担当者名を残すため）
//   - 追加・再発行は仮パスワードを設定し、本人の初回ログインで変更させる（must_change_password = 1）
//   - 自分自身は無効にできない・仮パスワードを再発行できない（自分のパスワードは /password で変える）
import { Hono } from 'hono';
import type { AppEnv } from '../../env';
import { ADMIN_BASE } from '../../lib/auth';
import { logAdmin } from '../../lib/notify';
import { hashPassword, validatePasswordPolicy } from '../../lib/password';
import { isValidEmail, nowIso } from '../../lib/util';
import { Badge, Csrf, Row, dateJst } from '../../views/admin';
import type { Body, C } from './common';
import { adminPage, back, flag, str } from './common';

export const admins = new Hono<AppEnv>();

type AdminRow = { id: number; username: string; email: string; display_name: string; is_active: number; must_change_password: number; last_login_at: string | null; created_at: string };
type Input = { username: string; display_name: string; email: string };

const USERNAME_RE = /^[A-Za-z0-9_.-]{3,64}$/;
const PW_HINT = '12文字以上・英大文字／英小文字／数字／記号をすべて含む・8種類以上の文字。ユーザー名、推測しやすい語、同じ文字の3連続、連番やキーボード並びは使えません。本人には別の手段（対面・電話など）で伝えてください。';
const raw = (b: Body, k: string) => (typeof b[k] === 'string' ? (b[k] as string) : '');

const checkProfile = (v: Pick<Input, 'display_name' | 'email'>): string[] => {
  const errors: string[] = [];
  if (!v.display_name) errors.push('表示名を入力してください');
  if (v.email && !isValidEmail(v.email)) errors.push('メールアドレスの形式が正しくありません');
  return errors;
};

const list = async (c: C, errors?: string[], v: Input = { username: '', display_name: '', email: '' }) => {
  const { results } = await c.env.DB.prepare(
    'SELECT id, username, email, display_name, is_active, must_change_password, last_login_at, created_at FROM admin_users ORDER BY is_active DESC, id ASC LIMIT 200'
  ).all<AdminRow>();
  const me = c.get('user').id;
  return adminPage(
    c,
    '管理ユーザー',
    <div class="split">
      <div class="split__form">
        <form method="post" action={`${ADMIN_BASE}/admins`} class="form panel" autocomplete="off">
          <Csrf token={c.get('session').csrf_token} />
          <h2 class="panel__title">管理ユーザーを追加</h2>
          <Row label="ユーザー名" required hint="ログインに使います。英数字と _ . - の 3〜64 文字。あとから変更できません。">
            <input type="text" name="username" value={v.username} pattern="[A-Za-z0-9_.\-]{3,64}" maxlength={64} required autocomplete="off" />
          </Row>
          <Row label="表示名" required hint="操作履歴やメッセージの「入力:」に出ます。">
            <input type="text" name="display_name" value={v.display_name} maxlength={50} required />
          </Row>
          <Row label="メールアドレス" hint="運営あての通知メールの宛先になります。">
            <input type="email" name="email" value={v.email} maxlength={254} />
          </Row>
          <Row label="仮パスワード" required hint={PW_HINT}>
            <input type="password" name="password" minlength={12} maxlength={128} required autocomplete="new-password" />
          </Row>
          <Row label="仮パスワード（確認）" required>
            <input type="password" name="password2" minlength={12} maxlength={128} required autocomplete="new-password" />
          </Row>
          <p class="hint">追加した人は、初回ログイン時にパスワードの変更を求められます。管理ユーザーは全員が同じ操作（管理ユーザーの追加を含む）をできます。</p>
          <div class="form__actions">
            <button type="submit" class="btn btn--primary">
              追加する
            </button>
          </div>
        </form>
      </div>
      <div class="split__list">
        <table class="table table--list">
          <thead>
            <tr>
              <th>ユーザー名</th>
              <th>メールアドレス</th>
              <th>状態</th>
              <th>最終ログイン</th>
            </tr>
          </thead>
          <tbody>
            {results.map((r) => (
              <tr>
                <td class="col-title">
                  <a class="row-title" href={`${ADMIN_BASE}/admins/${r.id}`}>
                    {r.display_name || r.username}
                  </a>
                  <p class="row-excerpt">
                    {r.username}
                    {r.id === me && '（自分）'}
                  </p>
                </td>
                <td data-label="メール">{r.email || '—'}</td>
                <td data-label="状態">
                  {r.is_active ? <Badge kind="active">有効</Badge> : <Badge kind="muted">無効</Badge>} {!!r.is_active && !!r.must_change_password && <Badge kind="pending">初回変更待ち</Badge>}
                </td>
                <td data-label="最終ログイン">{dateJst(r.last_login_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>,
    { errors, status: errors ? 400 : 200 }
  );
};

admins.get('/', (c) => list(c));

admins.post('/', async (c) => {
  const b = (await c.req.parseBody()) as Body;
  const v: Input = { username: str(b, 'username', 64), display_name: str(b, 'display_name', 50), email: str(b, 'email', 254).toLowerCase() };
  const pw = raw(b, 'password');
  const errors: string[] = [];
  if (!USERNAME_RE.test(v.username)) errors.push('ユーザー名は英数字と _ . - の 3〜64 文字にしてください');
  errors.push(...checkProfile(v));
  if (pw !== raw(b, 'password2')) errors.push('仮パスワードが一致しません');
  errors.push(...validatePasswordPolicy(pw, v.username));
  if (!errors.length && (await c.env.DB.prepare('SELECT 1 FROM admin_users WHERE username = ? COLLATE NOCASE').bind(v.username).first())) errors.push('そのユーザー名はすでに使われています');
  if (errors.length) return list(c, errors, v);

  const res = await c.env.DB.prepare('INSERT INTO admin_users (username, email, display_name, password_hash, must_change_password) VALUES (?, ?, ?, ?, 1)')
    .bind(v.username, v.email, v.display_name, await hashPassword(pw))
    .run();
  const id = Number(res.meta.last_row_id);
  await logAdmin(c, '管理ユーザーを追加', 'admin', id, `${v.username}（${v.display_name}）`);
  return back(c, `/admins/${id}`, 'created');
});

const editPage = async (c: C, id: number, errors?: string[]) => {
  const db = c.env.DB;
  const [row, logs] = await Promise.all([
    db.prepare('SELECT id, username, email, display_name, is_active, must_change_password, last_login_at, created_at FROM admin_users WHERE id = ?').bind(id).first<AdminRow>(),
    db
      .prepare("SELECT g.action, g.detail, g.created_at, COALESCE(NULLIF(a.display_name, ''), a.username) AS admin_name FROM admin_logs g LEFT JOIN admin_users a ON a.id = g.admin_id WHERE g.target_type = 'admin' AND g.target_id = ? ORDER BY g.id DESC LIMIT 20")
      .bind(id)
      .all<{ action: string; detail: string; created_at: string; admin_name: string | null }>(),
  ]);
  if (!row) return back(c, '/admins', 'notfound');
  const self = row.id === c.get('user').id;
  const csrf = c.get('session').csrf_token;
  return adminPage(
    c,
    `管理ユーザー: ${row.display_name || row.username}`,
    <div class="edit-layout">
      <div>
        <form method="post" action={`${ADMIN_BASE}/admins/${row.id}`} class="form panel">
          <Csrf token={csrf} />
          <h2 class="panel__title">基本情報</h2>
          <Row label="ユーザー名" hint="変更できません。">
            <input type="text" value={row.username} readonly />
          </Row>
          <Row label="表示名" required>
            <input type="text" name="display_name" value={row.display_name} maxlength={50} required />
          </Row>
          <Row label="メールアドレス">
            <input type="email" name="email" value={row.email} maxlength={254} />
          </Row>
          <Row label="状態" hint={self ? '自分自身は無効にできません。' : '無効にすると、すぐにログアウトされ、ログインできなくなります。'}>
            <label class="check">
              <input type="checkbox" name="is_active" value="1" checked={!!row.is_active} disabled={self} />
              有効（ログインできる）
            </label>
            {self && <input type="hidden" name="is_active" value="1" />}
          </Row>
          <div class="form__actions">
            <button type="submit" class="btn btn--primary">
              保存する
            </button>
          </div>
        </form>

        {self ? (
          <p class="notice notice--info">
            自分のパスワードは <a href={`${ADMIN_BASE}/password`}>パスワード変更</a> から変えてください。
          </p>
        ) : (
          <form method="post" action={`${ADMIN_BASE}/admins/${row.id}/password`} class="form panel" autocomplete="off" data-confirm="仮パスワードを設定します。この人はログアウトされ、次回ログイン時にパスワードの変更を求められます。よろしいですか？">
            <Csrf token={csrf} />
            <h2 class="panel__title">仮パスワードを再発行</h2>
            <p class="hint">パスワードを忘れたときに使います。設定するとこの人の全端末がログアウトされ、次回ログイン時に変更を求められます。</p>
            <Row label="仮パスワード" required hint={PW_HINT}>
              <input type="password" name="password" minlength={12} maxlength={128} required autocomplete="new-password" />
            </Row>
            <Row label="仮パスワード（確認）" required>
              <input type="password" name="password2" minlength={12} maxlength={128} required autocomplete="new-password" />
            </Row>
            <div class="form__actions">
              <button type="submit" class="btn btn--outline">
                仮パスワードを設定する
              </button>
            </div>
          </form>
        )}
      </div>
      <div>
        <section class="panel">
          <h2 class="panel__title">情報</h2>
          <dl class="meta">
            <dt>状態</dt>
            <dd>
              {row.is_active ? <Badge kind="active">有効</Badge> : <Badge kind="muted">無効</Badge>} {!!row.is_active && !!row.must_change_password && <Badge kind="pending">初回変更待ち</Badge>}
            </dd>
            <dt>最終ログイン</dt>
            <dd>{dateJst(row.last_login_at)}</dd>
            <dt>追加日</dt>
            <dd>{dateJst(row.created_at)}</dd>
          </dl>
        </section>
        <section class="panel">
          <h2 class="panel__title">操作履歴</h2>
          {logs.results.length ? (
            <ul class="dash-list">
              {logs.results.map((g) => (
                <li>
                  {g.action}
                  <small>
                    {g.detail && `${g.detail}・`}
                    {g.admin_name || '—'}・{dateJst(g.created_at)}
                  </small>
                </li>
              ))}
            </ul>
          ) : (
            <p class="hint">記録はまだありません。</p>
          )}
        </section>
      </div>
    </div>,
    { errors, status: errors ? 400 : 200, action: { href: '/admins', label: '一覧へ戻る' } }
  );
};

admins.get('/:id{[0-9]+}', (c) => editPage(c, Number(c.req.param('id'))));

admins.post('/:id{[0-9]+}', async (c) => {
  const id = Number(c.req.param('id'));
  const db = c.env.DB;
  const row = await db.prepare('SELECT id, username, email, display_name, is_active FROM admin_users WHERE id = ?').bind(id).first<AdminRow>();
  if (!row) return back(c, '/admins', 'notfound');
  const b = (await c.req.parseBody()) as Body;
  const self = id === c.get('user').id;
  const v = { display_name: str(b, 'display_name', 50), email: str(b, 'email', 254).toLowerCase(), is_active: self ? 1 : flag(b, 'is_active') };
  const errors = checkProfile(v);
  if (errors.length) return editPage(c, id, errors);

  const stmts = [db.prepare('UPDATE admin_users SET display_name = ?, email = ?, is_active = ?, updated_at = ? WHERE id = ?').bind(v.display_name, v.email, v.is_active, nowIso(), id)];
  if (!v.is_active) stmts.push(db.prepare('DELETE FROM admin_sessions WHERE user_id = ?').bind(id));
  await db.batch(stmts);

  const changed = [v.display_name !== row.display_name && '表示名', v.email !== row.email && 'メールアドレス'].filter(Boolean).join('・');
  if (changed) await logAdmin(c, '管理ユーザーの情報を変更', 'admin', id, changed);
  if (v.is_active !== row.is_active) await logAdmin(c, v.is_active ? '管理ユーザーを有効化' : '管理ユーザーを無効化', 'admin', id, row.username);
  return back(c, `/admins/${id}`, 'saved');
});

admins.post('/:id{[0-9]+}/password', async (c) => {
  const id = Number(c.req.param('id'));
  if (id === c.get('user').id) return back(c, '/password');
  const db = c.env.DB;
  const row = await db.prepare('SELECT id, username FROM admin_users WHERE id = ?').bind(id).first<{ id: number; username: string }>();
  if (!row) return back(c, '/admins', 'notfound');
  const b = (await c.req.parseBody()) as Body;
  const pw = raw(b, 'password');
  const errors: string[] = [];
  if (pw !== raw(b, 'password2')) errors.push('仮パスワードが一致しません');
  errors.push(...validatePasswordPolicy(pw, row.username));
  if (errors.length) return editPage(c, id, errors);

  const now = nowIso();
  await db.batch([
    db.prepare('UPDATE admin_users SET password_hash = ?, must_change_password = 1, password_changed_at = ?, updated_at = ? WHERE id = ?').bind(await hashPassword(pw), now, now, id),
    db.prepare('DELETE FROM admin_sessions WHERE user_id = ?').bind(id),
  ]);
  await logAdmin(c, '管理ユーザーの仮パスワードを再発行', 'admin', id, row.username);
  return back(c, `/admins/${id}`, 'pwreset');
});
