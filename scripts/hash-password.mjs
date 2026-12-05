#!/usr/bin/env node
// 管理ユーザー投入用: パスワードをハッシュ化し、D1 に流す INSERT 文を出力する
//   使い方: npm run hash-password -- '<password>' [username] [email] [display_name]
//   ハッシュ化とポリシー検証は Worker と同じ src/lib/password.ts を使う（Node 22.18 以上が .ts を直接読める）
import { hashPassword, validatePasswordPolicy } from '../src/lib/password.ts';

const [password, username = 'admin', email = '', displayName = '管理者'] = process.argv.slice(2);
if (!password) {
  console.error("使い方: npm run hash-password -- '<password>' [username] [email] [display_name]");
  process.exit(1);
}
if (!/^[A-Za-z0-9_.-]{3,64}$/.test(username)) {
  console.error('ユーザー名は英数字と _ . - の 3〜64 文字にしてください');
  process.exit(1);
}
const errs = validatePasswordPolicy(password, username);
if (errs.length) {
  console.error('パスワードポリシー違反:\n- ' + errs.join('\n- '));
  process.exit(1);
}
const q = (s) => `'${String(s).replace(/'/g, "''")}'`;
const hash = await hashPassword(password);
console.log('-- D1 コンソール（ダッシュボード）または wrangler d1 execute mahoroba --remote --command "..." で実行する');
console.log('-- must_change_password = 1: 初回ログインでパスワード変更を強制');
console.log(`INSERT INTO admin_users (username, email, display_name, password_hash, must_change_password) VALUES (${q(username)}, ${q(email)}, ${q(displayName)}, ${q(hash)}, 1);`);
