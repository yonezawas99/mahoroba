// 会員まわりのページ: ログイン / 登録 / 再設定 / マイページ / お気に入り / 購入希望 / お問い合わせ / 通報
// 出品者メニュー・メッセージ・通知は seller.tsx
import type { Child, FC } from 'hono/jsx';
import type { Cfg } from '../../env';
import type { Member } from '../../lib/member';
import type { CardListing } from '../../lib/market';
import type { Msg } from '../../lib/messages';
import { MESSAGE_MAX } from '../../lib/messages';
import type { Offer } from '../../lib/offers';
import { imageUrl, REPORT_REASONS, REQUEST_STATUS, yen } from '../../lib/market';
import { BuyerOffers } from './offer';
import { Breadcrumbs, NoPaymentNote, PageHead, ProductCard, SiteLayout } from './parts';

export const jst = (iso: string) => new Date(new Date(iso).getTime() + 9 * 3600000).toISOString().slice(0, 16).replace('T', ' ').replace(/-/g, '/');

export const Errors: FC<{ errors?: string[] }> = ({ errors }) =>
  errors && errors.length ? (
    <ul class="alert alert--error" role="alert">
      {errors.map((e) => (
        <li>{e}</li>
      ))}
    </ul>
  ) : null;

export const Field: FC<{ label: string; hint?: string; required?: boolean; children?: Child }> = ({ label, hint, required, children }) => (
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

type MenuItem = { href: string; label: string; exact?: boolean; badge?: number };
const accountMenu = (me: Member): { title?: string; items: MenuItem[] }[] => [
  {
    items: [
      { href: '/account', label: 'マイページ', exact: true },
      { href: '/notifications', label: '通知', badge: me.unread },
      { href: '/messages', label: 'メッセージ' },
      { href: '/requests', label: '購入希望' },
      { href: '/favorites', label: 'お気に入り' },
      { href: '/account/profile', label: 'プロフィール' },
      { href: '/account/settings', label: '設定' },
    ],
  },
  {
    title: '出品者メニュー',
    items: me.seller_id
      ? [
          { href: '/seller', label: '出品者ホーム', exact: true },
          { href: '/seller/listings', label: '出品の管理' },
          { href: '/seller/requests', label: '届いた購入希望' },
          { href: '/seller/profile', label: '出品者プロフィール' },
        ]
      : [{ href: '/seller/start', label: '出品をはじめる' }],
  },
];

/** マイページ系の共通レイアウト（左メニュー + 本文。スマホはメニューを横スクロール） */
export const AccountLayout: FC<{ conf: Cfg; me: Member; path: string; title: string; crumbs?: { href?: string; label: string }[]; notice?: string; errors?: string[]; children?: Child }> = ({ conf, me, path, title, crumbs, notice, errors, children }) => (
  <SiteLayout conf={conf} title={title} path={path} noindex>
    <Breadcrumbs items={crumbs || (path === '/account' ? [{ label: 'マイページ' }] : [{ href: '/account', label: 'マイページ' }, { label: title }])} />
    <div class="container account">
      <nav class="account__nav" aria-label="マイページメニュー">
        {accountMenu(me).map((g) => (
          <>
            {g.title && <p class="account__nav-title">{g.title}</p>}
            {g.items.map((m) => (
              <a class={path === m.href || (!m.exact && path.startsWith(m.href + '/')) ? 'is-current' : ''} href={m.href}>
                {m.label}
                {!!m.badge && <span class="count">{m.badge}</span>}
              </a>
            ))}
          </>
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

/** メッセージのやり取り。mine = 自分側の送信者、names = 送信者ごとの表示名 */
export const Thread: FC<{ msgs: Msg[]; mine: Msg['sender']; names: Partial<Record<Msg['sender'], string>>; action: string; closed?: string; title?: string }> = ({ msgs, mine, names, action, closed, title = 'メッセージ' }) => (
  <section class="thread" id="thread">
    <h2 class="thread__title">{title}</h2>
    {msgs.length > 0 ? (
      <ol class="thread__list">
        {msgs.map((m) => (
          <li class={`msg msg--${m.sender === mine ? 'mine' : m.sender === 'admin' ? 'admin' : 'other'}`}>
            <p class="msg__meta">
              <span class="msg__name">{m.sender === mine ? 'あなた' : names[m.sender] || ''}</span>
              <time datetime={m.created_at}>{jst(m.created_at)}</time>
            </p>
            <p class="msg__body">{m.body}</p>
          </li>
        ))}
      </ol>
    ) : (
      <p class="thread__empty">まだメッセージはありません。</p>
    )}
    {closed ? (
      <p class="note">{closed}</p>
    ) : (
      <form class="thread__form form" method="post" action={action}>
        <Field label="メッセージを書く" hint={`${MESSAGE_MAX.toLocaleString('ja-JP')} 字まで。住所・電話番号などの個人情報や、サイト外での取引への誘導は書かないでください。安全のため、運営が内容を確認することがあります。`}>
          <textarea name="body" rows={4} maxlength={MESSAGE_MAX} required></textarea>
        </Field>
        <button class="btn btn--primary" type="submit">
          送信する
        </button>
      </form>
    )}
  </section>
);

export type AccountCounts = { requests: number; favorites: number; seller_requests: number; listings: number };

export const AccountPage: FC<{ conf: Cfg; me: Member; notice?: string; counts: AccountCounts }> = ({ conf, me, notice, counts }) => (
  <AccountLayout conf={conf} me={me} path="/account" title="マイページ" notice={notice}>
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
      <a class="tile" href="/notifications">
        <strong>{me.unread}</strong>
        <span>未読の通知</span>
      </a>
      <a class="tile" href="/requests">
        <strong>{counts.requests}</strong>
        <span>購入希望</span>
      </a>
      <a class="tile" href="/favorites">
        <strong>{counts.favorites}</strong>
        <span>お気に入り</span>
      </a>
      {me.seller_id ? (
        <>
          <a class="tile" href="/seller/requests">
            <strong>{counts.seller_requests}</strong>
            <span>対応待ちの購入希望（出品者）</span>
          </a>
          <a class="tile" href="/seller/listings">
            <strong>{counts.listings}</strong>
            <span>出品</span>
          </a>
        </>
      ) : (
        <a class="tile" href="/seller/start">
          <strong>出品</strong>
          <span>出品をはじめる</span>
        </a>
      )}
    </div>
  </AccountLayout>
);

export const ProfilePage: FC<{ conf: Cfg; me: Member; notice?: string; errors?: string[] }> = ({ conf, me, notice, errors }) => (
  <AccountLayout conf={conf} me={me} path="/account/profile" title="プロフィール" notice={notice} errors={errors}>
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

export const SettingsPage: FC<{ conf: Cfg; me: Member; notice?: string; errors?: string[] }> = ({ conf, me, notice, errors }) => (
  <AccountLayout conf={conf} me={me} path="/account/settings" title="設定" notice={notice} errors={errors}>
    <section class="setting">
      <h2 class="setting__title">メール通知</h2>
      <form method="post" action="/account/notify" class="form form--narrow">
        <label class="check">
          <input type="checkbox" name="mail_notify" value="1" checked={!!me.mail_notify} />
          <span>メッセージ・購入希望・運営からの連絡の通知をメールでも受け取る</span>
        </label>
        <p class="field__hint">止めても、サイト内の「通知」には届きます。登録の確認など大切なご連絡はメールでお送りします。</p>
        <button class="btn btn--primary" type="submit">
          保存する
        </button>
      </form>
    </section>
    <section class="setting">
      <h2 class="setting__title">パスワード変更</h2>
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
    </section>
    <section class="setting">
      <h2 class="setting__title">退会</h2>
      <p class="note">退会すると、ログインできなくなり、出品は公開されなくなります。</p>
      <a class="btn btn--ghost" href="/account/leave">
        退会の手続きへ
      </a>
    </section>
  </AccountLayout>
);

export const LeavePage: FC<{ conf: Cfg; me: Member; errors?: string[] }> = ({ conf, me, errors }) => (
  <AccountLayout conf={conf} me={me} path="/account/leave" title="退会" errors={errors}>
    <ul class="doc-list">
      <li>退会すると、このアカウントではログインできなくなります。</li>
      <li>お気に入り・通知は削除されます。出品者として登録している場合、出品は公開されなくなります。</li>
      <li>やり取りの記録（購入希望・メッセージ）は、トラブル対応のため一定期間保管します。</li>
      <li>進行中の購入希望がある場合は、先に相手へご連絡ください。</li>
    </ul>
    <form method="post" action="/account/leave" class="form form--narrow">
      <Field label="パスワード" hint="確認のため、現在のパスワードを入力してください。">
        <input type="password" name="current" autocomplete="current-password" maxlength={128} required />
      </Field>
      <label class="check">
        <input type="checkbox" name="confirm" value="1" required />
        <span>上記を確認し、退会します</span>
      </label>
      <button class="btn btn--danger" type="submit">
        退会する
      </button>
    </form>
  </AccountLayout>
);

export const FavoritesPage: FC<{ conf: Cfg; me: Member; items: CardListing[] }> = ({ conf, me, items }) => (
  <AccountLayout conf={conf} me={me} path="/favorites" title="お気に入り">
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

export type RequestRow = { id: number; status: string; message: string; created_at: string; listing_id: number; title: string; price: number; image_key: string | null; seller_name: string; buyer_name?: string; offer_body?: string | null; has_offer?: number };

export const RequestsPage: FC<{ conf: Cfg; me: Member; rows: RequestRow[]; next: number | null }> = ({ conf, me, rows, next }) => (
  <AccountLayout conf={conf} me={me} path="/requests" title="購入希望">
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
                {!!r.has_offer && <span class="request-row__offer">専用オファーが届いています</span>}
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

/** やり取りを続けられる状態か（完了・辞退・キャンセル後は書き込めない） */
export const requestOpen = (status: string): boolean => !['completed', 'declined', 'cancelled'].includes(status);

export const RequestDetailPage: FC<{ conf: Cfg; me: Member; r: RequestRow; msgs: Msg[]; offers: Offer[]; notice?: string; errors?: string[] }> = ({ conf, me, r, msgs, offers, notice, errors }) => (
  <AccountLayout conf={conf} me={me} path={`/requests/${r.id}`} title="購入希望の詳細" crumbs={[{ href: '/account', label: 'マイページ' }, { href: '/requests', label: '購入希望' }, { label: '詳細' }]} notice={notice} errors={errors}>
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
      {r.offer_body ? (
        <>
          <dt>専用オファーの内容</dt>
          <dd class="prose">{r.offer_body}</dd>
        </>
      ) : (
        <>
          <dt>伝えた内容</dt>
          <dd class="prose">{r.message || '（なし）'}</dd>
        </>
      )}
    </dl>
    <NoPaymentNote />
    <BuyerOffers offers={offers} listingId={r.listing_id} status={r.status} />
    <Thread msgs={msgs} mine="buyer" names={{ seller: r.seller_name, admin: `${conf.siteName} 運営` }} action={`/requests/${r.id}/messages`} closed={requestOpen(r.status) ? undefined : 'この購入希望は終了しているため、メッセージは送れません。'} title="出品者とのメッセージ" />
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
