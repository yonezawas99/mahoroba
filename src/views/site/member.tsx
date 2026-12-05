// 会員まわりのページ: ログイン / 登録 / 再設定 / マイページ / お気に入り / 購入希望 / お問い合わせ / 通報
import type { Child, FC } from 'hono/jsx';
import type { Cfg } from '../../env';
import type { Member } from '../../lib/member';
import type { CardListing } from '../../lib/market';
import { imageUrl, REPORT_REASONS, REQUEST_STATUS, yen } from '../../lib/market';
import { Breadcrumbs, NoPaymentNote, PageHead, ProductCard, SiteLayout } from './parts';

const jst = (iso: string) => new Date(new Date(iso).getTime() + 9 * 3600000).toISOString().slice(0, 16).replace('T', ' ').replace(/-/g, '/');

const Errors: FC<{ errors?: string[] }> = ({ errors }) =>
  errors && errors.length ? (
    <ul class="alert alert--error" role="alert">
      {errors.map((e) => (
        <li>{e}</li>
      ))}
    </ul>
  ) : null;

const Field: FC<{ label: string; hint?: string; required?: boolean; children?: Child }> = ({ label, hint, required, children }) => (
  <label class="field">
    <span class="field__label">
      {label}
      {required && <em>必須</em>}
    </span>
    {children}
    {hint && <span class="field__hint">{hint}</span>}
  </label>
);

const Turnstile: FC<{ conf: Cfg }> = ({ conf }) => <div class="cf-turnstile" data-sitekey={conf.turnstileSiteKey}></div>;

/** 入力フォーム 1 枚のページ（ログイン・登録など） */
const FormPage: FC<{ conf: Cfg; path: string; title: string; lead?: string; errors?: string[]; turnstile?: boolean; children?: Child }> = ({ conf, path, title, lead, errors, turnstile, children }) => (
  <SiteLayout conf={conf} title={title} path={path} noindex turnstile={turnstile}>
    <div class="container narrow">
      <section class="card-form">
        <h1 class="card-form__title">{title}</h1>
        {lead && <p class="card-form__lead">{lead}</p>}
        <Errors errors={errors} />
        {children}
      </section>
    </div>
  </SiteLayout>
);

export const LoginPage: FC<{ conf: Cfg; next: string; email?: string; errors?: string[] }> = ({ conf, next, email, errors }) => (
  <FormPage conf={conf} path="/login" title="ログイン" errors={errors} turnstile>
    <form method="post" action="/login" class="form">
      <input type="hidden" name="next" value={next} />
      <Field label="メールアドレス">
        <input type="email" name="email" value={email || ''} autocomplete="email" maxlength={254} required />
      </Field>
      <Field label="パスワード">
        <input type="password" name="password" autocomplete="current-password" maxlength={128} required />
      </Field>
      <Turnstile conf={conf} />
      <button class="btn btn--primary btn--lg btn--block" type="submit">
        ログイン
      </button>
    </form>
    <p class="card-form__links">
      <a href="/password/reset">パスワードを忘れた方</a>
      <a href={`/signup${next !== '/account' ? `?next=${encodeURIComponent(next)}` : ''}`}>はじめての方は会員登録（無料）</a>
    </p>
  </FormPage>
);

export const SignupPage: FC<{ conf: Cfg; next: string; v?: { email: string; display_name: string }; errors?: string[] }> = ({ conf, next, v, errors }) => (
  <FormPage conf={conf} path="/signup" title="会員登録（無料）" lead="購入希望の送信やお気に入りの保存に使います。" errors={errors} turnstile>
    <form method="post" action="/signup" class="form">
      <input type="hidden" name="next" value={next} />
      <Field label="メールアドレス" required>
        <input type="email" name="email" value={v?.email || ''} autocomplete="email" maxlength={254} required />
      </Field>
      <Field label="表示名" hint="出品者や運営とのやり取りで表示されます。ニックネームで構いません。" required>
        <input type="text" name="display_name" value={v?.display_name || ''} maxlength={30} required />
      </Field>
      <Field label="パスワード" hint="10 文字以上。英字と数字を両方含めてください。" required>
        <input type="password" name="password" autocomplete="new-password" minlength={10} maxlength={128} required />
      </Field>
      <label class="check">
        <input type="checkbox" name="agree" value="1" required />
        <span>
          <a href="/terms" target="_blank" rel="noopener">
            利用規約
          </a>
          と
          <a href="/privacy" target="_blank" rel="noopener">
            プライバシーポリシー
          </a>
          に同意する
        </span>
      </label>
      <Turnstile conf={conf} />
      <button class="btn btn--primary btn--lg btn--block" type="submit">
        登録する
      </button>
    </form>
    <p class="card-form__links">
      <a href="/login">登録済みの方はログイン</a>
    </p>
  </FormPage>
);

export const ResetRequestPage: FC<{ conf: Cfg; errors?: string[] }> = ({ conf, errors }) => (
  <FormPage conf={conf} path="/password/reset" title="パスワードの再設定" lead="登録のメールアドレスに、再設定用のリンクをお送りします。" errors={errors} turnstile>
    <form method="post" action="/password/reset" class="form">
      <Field label="メールアドレス">
        <input type="email" name="email" autocomplete="email" maxlength={254} required />
      </Field>
      <Turnstile conf={conf} />
      <button class="btn btn--primary btn--lg btn--block" type="submit">
        メールを送る
      </button>
    </form>
  </FormPage>
);

export const ResetPage: FC<{ conf: Cfg; token: string; errors?: string[] }> = ({ conf, token, errors }) => (
  <FormPage conf={conf} path="/password/new" title="新しいパスワード" errors={errors}>
    <form method="post" action="/password/new" class="form">
      <input type="hidden" name="token" value={token} />
      <Field label="新しいパスワード" hint="10 文字以上。英字と数字を両方含めてください。">
        <input type="password" name="password" autocomplete="new-password" minlength={10} maxlength={128} required />
      </Field>
      <button class="btn btn--primary btn--lg btn--block" type="submit">
        変更する
      </button>
    </form>
  </FormPage>
);

/** 結果や案内を伝えるだけのページ */
export const MessagePage: FC<{ conf: Cfg; path: string; title: string; text: string; link?: { href: string; label: string } }> = ({ conf, path, title, text, link }) => (
  <FormPage conf={conf} path={path} title={title}>
    <p class="card-form__text">{text}</p>
    {link && (
      <p class="card-form__actions">
        <a class="btn btn--primary" href={link.href}>
          {link.label}
        </a>
      </p>
    )}
  </FormPage>
);

const ACCOUNT_MENU = [
  { href: '/account', label: 'マイページ' },
  { href: '/requests', label: '購入希望' },
  { href: '/favorites', label: 'お気に入り' },
  { href: '/account/profile', label: 'プロフィール' },
  { href: '/account/settings', label: 'パスワード変更' },
];

/** マイページ系の共通レイアウト（左メニュー + 本文。スマホはメニューを横スクロール） */
const AccountLayout: FC<{ conf: Cfg; path: string; title: string; notice?: string; errors?: string[]; children?: Child }> = ({ conf, path, title, notice, errors, children }) => (
  <SiteLayout conf={conf} title={title} path={path} noindex>
    <Breadcrumbs items={path === '/account' ? [{ label: 'マイページ' }] : [{ href: '/account', label: 'マイページ' }, { label: title }]} />
    <div class="container account">
      <nav class="account__nav" aria-label="マイページメニュー">
        {ACCOUNT_MENU.map((m) => (
          <a class={path === m.href || (m.href !== '/account' && path.startsWith(m.href)) ? 'is-current' : ''} href={m.href}>
            {m.label}
          </a>
        ))}
        <form method="post" action="/logout">
          <button type="submit">ログアウト</button>
        </form>
      </nav>
      <div class="account__main">
        <h1 class="account__title">{title}</h1>
        {notice && <p class="alert alert--success">{notice}</p>}
        <Errors errors={errors} />
        {children}
      </div>
    </div>
  </SiteLayout>
);

export const AccountPage: FC<{ conf: Cfg; me: Member; notice?: string; counts: { requests: number; favorites: number } }> = ({ conf, me, notice, counts }) => (
  <AccountLayout conf={conf} path="/account" title="マイページ" notice={notice}>
    <p class="account__hello">{me.display_name || me.email} さん</p>
    {!me.email_verified_at && (
      <div class="alert alert--warn">
        <p>メールアドレスの確認が済んでいません。届いたメールのリンクを開いてください。</p>
        <form method="post" action="/verify/resend">
          <button class="btn btn--ghost" type="submit">
            確認メールをもう一度送る
          </button>
        </form>
      </div>
    )}
    <div class="tile-grid">
      <a class="tile" href="/requests">
        <strong>{counts.requests}</strong>
        <span>購入希望</span>
      </a>
      <a class="tile" href="/favorites">
        <strong>{counts.favorites}</strong>
        <span>お気に入り</span>
      </a>
      <a class="tile" href="/seller/start">
        <strong>出品</strong>
        <span>出品者の事前登録</span>
      </a>
    </div>
  </AccountLayout>
);

export const ProfilePage: FC<{ conf: Cfg; me: Member; notice?: string; errors?: string[] }> = ({ conf, me, notice, errors }) => (
  <AccountLayout conf={conf} path="/account/profile" title="プロフィール" notice={notice} errors={errors}>
    <form method="post" action="/account/profile" class="form form--narrow">
      <Field label="メールアドレス" hint="変更をご希望の場合はお問い合わせください。">
        <input type="email" value={me.email} disabled />
      </Field>
      <Field label="表示名" required>
        <input type="text" name="display_name" value={me.display_name} maxlength={30} required />
      </Field>
      <button class="btn btn--primary" type="submit">
        保存する
      </button>
    </form>
  </AccountLayout>
);

export const SettingsPage: FC<{ conf: Cfg; notice?: string; errors?: string[] }> = ({ conf, notice, errors }) => (
  <AccountLayout conf={conf} path="/account/settings" title="パスワード変更" notice={notice} errors={errors}>
    <form method="post" action="/account/settings" class="form form--narrow">
      <Field label="現在のパスワード">
        <input type="password" name="current" autocomplete="current-password" maxlength={128} required />
      </Field>
      <Field label="新しいパスワード" hint="10 文字以上。英字と数字を両方含めてください。">
        <input type="password" name="password" autocomplete="new-password" minlength={10} maxlength={128} required />
      </Field>
      <button class="btn btn--primary" type="submit">
        変更する
      </button>
    </form>
  </AccountLayout>
);

export const FavoritesPage: FC<{ conf: Cfg; items: CardListing[] }> = ({ conf, items }) => (
  <AccountLayout conf={conf} path="/favorites" title="お気に入り">
    {items.length > 0 ? (
      <div class="product-grid product-grid--list">
        {items.map((item) => (
          <ProductCard conf={conf} item={item} favorite />
        ))}
      </div>
    ) : (
      <div class="empty">
        <p>お気に入りはまだありません。気になる商品・サービスのハートを押すと、ここに保存されます。</p>
        <a class="btn btn--ghost" href="/explore">
          商品・サービスを探す
        </a>
      </div>
    )}
  </AccountLayout>
);

export type RequestRow = { id: number; status: string; message: string; created_at: string; listing_id: number; title: string; price: number; image_key: string | null; seller_name: string };

export const RequestsPage: FC<{ conf: Cfg; rows: RequestRow[]; next: number | null }> = ({ conf, rows, next }) => (
  <AccountLayout conf={conf} path="/requests" title="購入希望">
    <NoPaymentNote />
    {rows.length > 0 ? (
      <ul class="request-list">
        {rows.map((r) => (
          <li>
            <a class="request-row" href={`/requests/${r.id}`}>
              {imageUrl(conf, r.image_key) ? <img src={imageUrl(conf, r.image_key)!} alt="" width={96} height={96} loading="lazy" /> : <span class="request-row__noimage" />}
              <span class="request-row__body">
                <span class="request-row__title">{r.title}</span>
                <span class="request-row__meta">
                  {r.seller_name}・{yen(r.price)}・{jst(r.created_at)}
                </span>
              </span>
              <span class={`status status--${r.status}`}>{REQUEST_STATUS[r.status] || r.status}</span>
            </a>
          </li>
        ))}
      </ul>
    ) : (
      <div class="empty">
        <p>購入希望はまだありません。</p>
        <a class="btn btn--ghost" href="/explore">
          商品・サービスを探す
        </a>
      </div>
    )}
    {next && (
      <p class="more">
        <a class="btn btn--ghost" href={`/requests?before=${next}`}>
          次を見る
        </a>
      </p>
    )}
  </AccountLayout>
);

export const RequestDetailPage: FC<{ conf: Cfg; r: RequestRow; notice?: string }> = ({ conf, r, notice }) => (
  <AccountLayout conf={conf} path={`/requests/${r.id}`} title="購入希望の詳細" notice={notice}>
    <dl class="spec">
      <dt>状態</dt>
      <dd>
        <span class={`status status--${r.status}`}>{REQUEST_STATUS[r.status] || r.status}</span>
      </dd>
      <dt>商品・サービス</dt>
      <dd>
        <a href={`/items/${r.listing_id}`}>{r.title}</a>
      </dd>
      <dt>出品者</dt>
      <dd>{r.seller_name}</dd>
      <dt>価格</dt>
      <dd>{yen(r.price)}</dd>
      <dt>申込日時</dt>
      <dd>{jst(r.created_at)}</dd>
      <dt>伝えた内容</dt>
      <dd class="prose">{r.message || '（なし）'}</dd>
    </dl>
    <NoPaymentNote />
    <p class="note">内容を確認のうえ、登録のメールアドレスにご連絡します。</p>
    {r.status === 'requested' && (
      <form method="post" action={`/requests/${r.id}/cancel`}>
        <button class="btn btn--ghost" type="submit">
          この購入希望を取り消す
        </button>
      </form>
    )}
  </AccountLayout>
);

export const RequestNewPage: FC<{ conf: Cfg; item: { id: number; title: string; price: number; image_key: string | null; seller_name: string }; message?: string; errors?: string[] }> = ({ conf, item, message, errors }) => (
  <SiteLayout conf={conf} title="購入希望を送る" path="/requests/new" noindex>
    <Breadcrumbs items={[{ href: `/items/${item.id}`, label: item.title }, { label: '購入希望を送る' }]} />
    <div class="container narrow">
      <section class="card-form">
        <h1 class="card-form__title">購入希望を送る</h1>
        <Errors errors={errors} />
        <div class="request-item">
          {imageUrl(conf, item.image_key) && <img src={imageUrl(conf, item.image_key)!} alt="" width={160} height={160} />}
          <div>
            <p class="request-item__title">{item.title}</p>
            <p class="request-item__meta">
              {item.seller_name}・{yen(item.price)}
            </p>
          </div>
        </div>
        <NoPaymentNote />
        <form method="post" action="/requests/new" class="form">
          <input type="hidden" name="listing_id" value={item.id} />
          <Field label="出品者に伝えたいこと" hint="ご相談内容やご希望があればお書きください（1,000 字まで）。住所・電話番号などは書かないでください。">
            <textarea name="message" rows={6} maxlength={1000}>
              {message || ''}
            </textarea>
          </Field>
          <button class="btn btn--primary btn--lg btn--block" type="submit">
            この内容で購入希望を送る
          </button>
        </form>
      </section>
    </div>
  </SiteLayout>
);

export const ContactPage: FC<{ conf: Cfg; v: { name: string; email: string; subject: string; body: string }; errors?: string[] }> = ({ conf, v, errors }) => (
  <SiteLayout conf={conf} title="お問い合わせ" path="/contact" turnstile>
    <Breadcrumbs items={[{ label: 'お問い合わせ' }]} />
    <PageHead title="お問い合わせ" lead="内容を確認のうえ、メールでご連絡します。" />
    <div class="container narrow">
      <section class="card-form">
        <Errors errors={errors} />
        <form method="post" action="/contact" class="form">
          <Field label="お名前" required>
            <input type="text" name="name" value={v.name} maxlength={60} required />
          </Field>
          <Field label="メールアドレス" required>
            <input type="email" name="email" value={v.email} autocomplete="email" maxlength={254} required />
          </Field>
          <Field label="件名" required>
            <input type="text" name="subject" value={v.subject} maxlength={100} required />
          </Field>
          <Field label="内容" required>
            <textarea name="body" rows={8} maxlength={3000} required>
              {v.body}
            </textarea>
          </Field>
          <Turnstile conf={conf} />
          <button class="btn btn--primary btn--lg btn--block" type="submit">
            送信する
          </button>
        </form>
      </section>
    </div>
  </SiteLayout>
);

export const ReportPage: FC<{ conf: Cfg; item: { id: number; title: string }; errors?: string[] }> = ({ conf, item, errors }) => (
  <FormPage conf={conf} path="/report" title="出品を通報する" lead={`対象: ${item.title}`} errors={errors} turnstile>
    <form method="post" action="/report" class="form">
      <input type="hidden" name="listing_id" value={item.id} />
      <Field label="理由" required>
        <select name="reason" required>
          {REPORT_REASONS.map((r) => (
            <option value={r}>{r}</option>
          ))}
        </select>
      </Field>
      <Field label="詳しい内容" hint="1,000 字まで。">
        <textarea name="detail" rows={5} maxlength={1000}></textarea>
      </Field>
      <Turnstile conf={conf} />
      <button class="btn btn--primary btn--lg btn--block" type="submit">
        通報する
      </button>
    </form>
  </FormPage>
);

export const SellerStartPage: FC<{ conf: Cfg }> = ({ conf }) => (
  <SiteLayout conf={conf} title="出品者の事前登録" path="/seller/start">
    <Breadcrumbs items={[{ label: '出品者の事前登録' }]} />
    <PageHead title="出品者の事前登録" lead="あなたの特別な力や作品を、必要としている誰かへ。" />
    <div class="container">
      <div class="doc">
        <p>出品の機能は準備中です。現在は事前登録を受け付けており、公開の準備ができしだい、運営からご連絡します。</p>
        <h2>事前登録の方法</h2>
        <ol>
          <li>下のボタンからお問い合わせフォームを開きます。</li>
          <li>出品したい内容（占い・ご祈祷・天然石・お守り など）と、活動のご紹介をお書きください。</li>
          <li>運営が内容を確認し、メールでご連絡します。</li>
        </ol>
        <p>
          <a class="btn btn--primary btn--lg" href="/contact?subject=seller">
            事前登録を申し込む
          </a>
        </p>
        <p>
          出品できるもの・表現のルールは<a href="/guidelines">出品ガイドライン</a>、流れと手数料は<a href="/guide/sell">出品者ガイド</a>をご覧ください。
        </p>
      </div>
    </div>
  </SiteLayout>
);

export const ComingSoonPage: FC<{ conf: Cfg; path: string; title: string; text: string }> = ({ conf, path, title, text }) => (
  <MessagePage conf={conf} path={path} title={title} text={text} link={{ href: '/account', label: 'マイページへ' }} />
);
