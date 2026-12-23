// 出品者メニュー（登録・プロフィール・出品の管理・届いた購入希望）と、メッセージ・通知のページ
import type { FC } from 'hono/jsx';
import type { Cfg } from '../../env';
import type { Category, ListingStatus, ListingType, Wish } from '../../lib/market';
import { DETAIL_FIELDS, imageUrl, LISTING_TYPES, REQUEST_STATUS, STATUS_LABEL, THEMES, themeOf, TYPE_LABEL, TYPE_LONG_LABEL, yen } from '../../lib/market';
import type { Member } from '../../lib/member';
import type { Msg } from '../../lib/messages';
import type { SellerOfferProps } from './offer';
import { SellerOffers } from './offer';
import { AccountLayout, Errors, Field, jst, requestOpen, Thread } from './member';
import { Breadcrumbs, NoPaymentNote, PageHead, SiteLayout } from './parts';

export const MAX_LISTING_IMAGES = 5;
const ACCEPT = 'image/jpeg,image/png,image/gif,image/webp';

// ---------- 出品者登録 ----------
export type SellerValues = { name: string; reading: string; specialty: string; bio: string; avatar_key: string | null; theme: string };

/** ログイン前・登録前の案内 */
export const SellerGuidePage: FC<{ conf: Cfg }> = ({ conf }) => (
  <SiteLayout conf={conf} title="出品をはじめる" path="/seller/start" noindex>
    <Breadcrumbs items={[{ label: '出品をはじめる' }]} />
    <PageHead title="出品をはじめる" lead="あなたの特別な力や作品を、必要としている誰かへ。" />
    <div class="container">
      <div class="doc">
        <h2>出品までの流れ</h2>
        <ol>
          <li>会員登録（無料）をして、メールアドレスを確認します。</li>
          <li>出品者プロフィール（お名前・専門分野・自己紹介）を登録します。</li>
          <li>商品・サービスを登録すると、すぐに公開されます。</li>
          <li>出品ガイドラインに反する出品は、運営が公開を停止することがあります。</li>
        </ol>
        <p>
          <a class="btn btn--primary btn--lg" href="/signup?next=%2Fseller%2Fstart">
            会員登録して出品をはじめる
          </a>
        </p>
        <p>
          <a href="/login?next=%2Fseller%2Fstart">登録済みの方はログイン</a>
        </p>
        <p>
          出品できるもの・表現のルールは<a href="/guidelines">出品ガイドライン</a>、流れは<a href="/guide/sell">出品者ガイド</a>をご覧ください。
        </p>
      </div>
    </div>
  </SiteLayout>
);

const SellerFields: FC<{ conf: Cfg; v: SellerValues }> = ({ conf, v }) => (
  <>
    <Field label="出品者名" hint="サイトに表示されます。40 字まで。" required>
      <input type="text" name="name" value={v.name} maxlength={40} required />
    </Field>
    <Field label="読みがな">
      <input type="text" name="reading" value={v.reading} maxlength={40} />
    </Field>
    <Field label="専門分野" hint="カードに表示する短い文（例: タロット・西洋占星術）。40 字まで。" required>
      <input type="text" name="specialty" value={v.specialty} maxlength={40} required />
    </Field>
    <Field label="自己紹介" hint="活動の内容や大切にしていることをお書きください（2,000 字まで）。効果を保証する表現や、実在しない資格・実績は書けません。" required>
      <textarea name="bio" rows={8} maxlength={2000} required>
        {v.bio}
      </textarea>
    </Field>
    <Field label="プロフィール画像" hint="JPEG / PNG / GIF / WebP・5MB まで。選ぶと現在の画像と置き換わります。">
      {imageUrl(conf, v.avatar_key) && <img class="upload-preview upload-preview--round" src={imageUrl(conf, v.avatar_key)!} alt="" width={96} height={96} />}
      <input type="file" name="avatar" accept={ACCEPT} />
    </Field>
    <fieldset class="field">
      <legend class="field__label">ページの色</legend>
      <div class="theme-picker">
        {Object.entries(THEMES).map(([k, label]) => (
          <label class={`theme-picker__item theme-${k}`}>
            <input type="radio" name="theme" value={k} checked={themeOf(v.theme) === k} />
            <span class="theme-picker__swatch" />
            <span>{label}</span>
          </label>
        ))}
      </div>
      <span class="field__hint">出品者ページやカードの差し色になります。</span>
    </fieldset>
  </>
);

export const SellerStartPage: FC<{ conf: Cfg; me: Member; v: SellerValues; errors?: string[] }> = ({ conf, me, v, errors }) => (
  <AccountLayout conf={conf} me={me} path="/seller/start" title="出品をはじめる" errors={errors}>
    <p class="note">出品者プロフィールを登録すると、商品・サービスを登録できるようになります。出品は登録するとすぐに公開されます。出品ガイドラインに反する出品は、運営が公開を停止します。</p>
    <form method="post" action="/seller/start" enctype="multipart/form-data" class="form form--narrow">
      <SellerFields conf={conf} v={v} />
      <label class="check">
        <input type="checkbox" name="agree" value="1" required />
        <span>
          <a href="/guidelines" target="_blank" rel="noopener">
            出品ガイドライン
          </a>
          と
          <a href="/terms" target="_blank" rel="noopener">
            利用規約
          </a>
          を守って出品する
        </span>
      </label>
      <button class="btn btn--primary btn--lg" type="submit">
        出品者として登録する
      </button>
    </form>
  </AccountLayout>
);

/** 出品者として利用停止になっているときの表示 */
export const SellerSuspendedPage: FC<{ conf: Cfg; me: Member; reason: string }> = ({ conf, me, reason }) => (
  <AccountLayout conf={conf} me={me} path="/seller" title="出品者ホーム">
    <div class="alert alert--error">
      <p>出品者としてのご利用を停止しています。出品は公開されていません。</p>
      {reason && <p>理由: {reason}</p>}
    </div>
    <p class="note">
      ご不明な点は、<a href="/messages/support">運営へのメッセージ</a>からお問い合わせください。
    </p>
  </AccountLayout>
);

export type SellerHome = { name: string; counts: Record<string, number>; newRequests: number; openRequests: number; favorites: number };

export const SellerHomePage: FC<{ conf: Cfg; me: Member; home: SellerHome; notice?: string }> = ({ conf, me, home, notice }) => (
  <AccountLayout conf={conf} me={me} path="/seller" title="出品者ホーム" notice={notice}>
    <p class="account__hello">{home.name}</p>
    <div class="tile-grid">
      <a class="tile" href="/seller/requests?status=requested">
        <strong>{home.newRequests}</strong>
        <span>新しい購入希望</span>
      </a>
      <a class="tile" href="/seller/requests">
        <strong>{home.openRequests}</strong>
        <span>進行中の購入希望</span>
      </a>
      <a class="tile" href="/seller/listings">
        <strong>{home.counts.published || 0}</strong>
        <span>公開中の出品</span>
      </a>
      <a class="tile" href="/seller/listings">
        <strong>{home.counts.draft || 0}</strong>
        <span>下書き</span>
      </a>
      <div class="tile">
        <strong>{home.favorites}</strong>
        <span>お気に入りされた数</span>
      </div>
    </div>
    <p class="account__actions">
      <a class="btn btn--primary" href="/seller/listings/new">
        新しく出品する
      </a>
      <a class="btn btn--ghost" href={`/sellers/${me.seller_id}`}>
        公開中の出品者ページを見る
      </a>
    </p>
    <p class="note">出品者ページは、公開中の出品が 1 件以上あるときに表示されます。</p>
  </AccountLayout>
);

export const SellerProfilePage: FC<{ conf: Cfg; me: Member; v: SellerValues; notice?: string; errors?: string[] }> = ({ conf, me, v, notice, errors }) => (
  <AccountLayout conf={conf} me={me} path="/seller/profile" title="出品者プロフィール" notice={notice} errors={errors}>
    <form method="post" action="/seller/profile" enctype="multipart/form-data" class="form form--narrow">
      <SellerFields conf={conf} v={v} />
      <button class="btn btn--primary" type="submit">
        保存する
      </button>
    </form>
  </AccountLayout>
);

// ---------- 出品の管理 ----------
export type MyListing = { id: number; title: string; price: number; type: ListingType; status: ListingStatus; image_key: string | null; review_note: string; updated_at: string; favorites: number; requests: number };

export const SellerListingsPage: FC<{ conf: Cfg; me: Member; rows: MyListing[]; notice?: string; errors?: string[] }> = ({ conf, me, rows, notice, errors }) => (
  <AccountLayout conf={conf} me={me} path="/seller/listings" title="出品の管理" notice={notice} errors={errors}>
    <p class="account__actions">
      <a class="btn btn--primary" href="/seller/listings/new">
        新しく出品する
      </a>
    </p>
    {rows.length > 0 ? (
      <ul class="manage-list">
        {rows.map((r) => (
          <li class="manage-row">
            {imageUrl(conf, r.image_key) ? <img class="manage-row__image" src={imageUrl(conf, r.image_key)!} alt="" width={96} height={96} loading="lazy" /> : <span class="manage-row__image manage-row__image--none" />}
            <div class="manage-row__body">
              <p class="manage-row__title">
                <a href={`/seller/listings/${r.id}`}>{r.title}</a>
              </p>
              <p class="manage-row__meta">
                <span class={`status status--${r.status}`}>{STATUS_LABEL[r.status]}</span>
                {TYPE_LABEL[r.type]}・{yen(r.price)}・お気に入り {r.favorites}・購入希望 {r.requests}
              </p>
              {r.status === 'suspended' && r.review_note && <p class="manage-row__note">運営から: {r.review_note}</p>}
              <div class="manage-row__actions">
                <a href={`/seller/listings/${r.id}`}>編集</a>
                {r.status === 'published' && <a href={`/items/${r.id}`}>ページを見る</a>}
                {r.status === 'published' && (
                  <form method="post" action={`/seller/listings/${r.id}/pause`}>
                    <button type="submit">出品を止める</button>
                  </form>
                )}
                {r.status === 'paused' && (
                  <form method="post" action={`/seller/listings/${r.id}/resume`}>
                    <button type="submit">出品を再開する</button>
                  </form>
                )}
                {r.requests === 0 && r.status !== 'suspended' && (
                  <form method="post" action={`/seller/listings/${r.id}/delete`}>
                    <button type="submit" class="is-danger">
                      削除
                    </button>
                  </form>
                )}
              </div>
            </div>
          </li>
        ))}
      </ul>
    ) : (
      <div class="empty">
        <p>出品はまだありません。</p>
      </div>
    )}
  </AccountLayout>
);

/** 出品形式を選ぶ（形式ごとに入力項目が変わるので、先に選ぶ） */
export const SellerTypePage: FC<{ conf: Cfg; me: Member }> = ({ conf, me }) => (
  <AccountLayout conf={conf} me={me} path="/seller/listings/new" title="出品形式を選ぶ" crumbs={[{ href: '/account', label: 'マイページ' }, { href: '/seller/listings', label: '出品の管理' }, { label: '新しく出品する' }]}>
    <div class="choice-grid">
      {LISTING_TYPES.filter((t) => !conf.lang || t !== 'goods').map((t) => (
        <a class="choice" href={`/seller/listings/new?type=${t}`}>
          <strong>{TYPE_LABEL[t]}</strong>
          <span>{TYPE_LONG_LABEL[t]}</span>
          <small>{t === 'goods' ? '天然石・お守り・開運グッズなど' : t === 'delivery' ? 'メール鑑定・鑑定書など' : 'ご祈祷・遠隔ヒーリング・対面やオンラインの鑑定など'}</small>
        </a>
      ))}
    </div>
    <p class="note">出品形式は、登録したあとは変更できません。</p>
  </AccountLayout>
);

export type ListingValues = { id?: number; type: ListingType; title: string; category_id: number; price: number; description: string; notes: string; details: Record<string, string>; wishIds: number[]; images: { id: number; key: string }[]; status?: ListingStatus; review_note?: string };

export const SellerListingFormPage: FC<{ conf: Cfg; me: Member; v: ListingValues; categories: Category[]; wishes: Wish[]; notice?: string; errors?: string[] }> = ({ conf, me, v, categories, wishes, notice, errors }) => {
  const isNew = !v.id;
  const action = isNew ? `/seller/listings/new?type=${v.type}` : `/seller/listings/${v.id}`;
  const locked = v.status === 'suspended';
  return (
    <AccountLayout
      conf={conf}
      me={me}
      path={isNew ? '/seller/listings/new' : `/seller/listings/${v.id}`}
      title={isNew ? '新しく出品する' : '出品を編集'}
      crumbs={[{ href: '/account', label: 'マイページ' }, { href: '/seller/listings', label: '出品の管理' }, { label: isNew ? '新しく出品する' : '編集' }]}
      notice={notice}
      errors={errors}
    >
      {v.status && (
        <p class="manage-status">
          現在の状態: <span class={`status status--${v.status}`}>{STATUS_LABEL[v.status]}</span>
        </p>
      )}
      {v.status === 'suspended' && v.review_note && (
        <div class="alert alert--warn">
          <p>運営からのお知らせ: {v.review_note}</p>
        </div>
      )}
      {locked && (
        <p class="note">
          この出品は運営が公開を停止しています。再開をご希望の場合は、<a href="/messages/support">運営へのメッセージ</a>でご連絡ください。
        </p>
      )}
      <form method="post" action={action} enctype="multipart/form-data" class="form">
        <Field label="出品形式">
          <input type="text" value={TYPE_LONG_LABEL[v.type]} disabled />
        </Field>
        <Field label="タイトル" hint="80 字まで。" required>
          <input type="text" name="title" value={v.title} maxlength={80} required />
        </Field>
        <Field label="カテゴリー" required>
          <select name="category_id" required>
            <option value="">選択してください</option>
            {categories
              .filter((p) => p.parent_id === null)
              .map((p) => (
                <optgroup label={p.name}>
                  {categories
                    .filter((ch) => ch.parent_id === p.id)
                    .map((ch) => (
                      <option value={ch.id} selected={ch.id === v.category_id}>
                        {ch.name}
                      </option>
                    ))}
                </optgroup>
              ))}
          </select>
        </Field>
        <Field label="価格（円・税込）" hint="100 円〜9,999,999 円。" required>
          <input type="text" inputmode="numeric" name="price" value={v.price || ''} required />
        </Field>
        <Field label="説明文" hint="5,000 字まで。「必ず叶う」「病気が治る」など効果を保証する表現、不安をあおる表現は使えません。" required>
          <textarea name="description" rows={10} maxlength={5000} required>
            {v.description}
          </textarea>
        </Field>
        <fieldset class="field">
          <legend class="field__label">願い・目的</legend>
          <div class="check-grid" data-max-checks="3">
            {wishes.map((w) => (
              <label class="check">
                <input type="checkbox" name={`wish_${w.id}`} value="1" checked={v.wishIds.includes(w.id)} />
                <span>{w.name}</span>
              </label>
            ))}
          </div>
          <span class="field__hint">「願いから探す」に表示されます。3 つまで選べます。</span>
          <script src="/assets/site.js" defer></script>
        </fieldset>
        <fieldset class="field">
          <legend class="field__label">画像（{MAX_LISTING_IMAGES} 枚まで）</legend>
          {v.images.length > 0 && (
            <ul class="upload-list">
              {v.images.map((im, i) => (
                <li>
                  <img class="upload-preview" src={imageUrl(conf, im.key)!} alt="" width={120} height={120} />
                  {i === 0 && <span class="upload-list__main">代表画像</span>}
                  <label class="check">
                    <input type="checkbox" name={`remove_${im.id}`} value="1" />
                    <span>削除する</span>
                  </label>
                </li>
              ))}
            </ul>
          )}
          <input type="file" name="images" accept={ACCEPT} multiple />
          <span class="field__hint">JPEG / PNG / GIF / WebP・1 枚 5MB まで。1 枚目が一覧に表示される代表画像になります。実物のある商品は、お届けする実物の写真を使ってください。</span>
        </fieldset>
        <fieldset class="field-group">
          <legend>{TYPE_LONG_LABEL[v.type]}の項目</legend>
          {DETAIL_FIELDS[v.type].map((f) => (
            <Field label={f.label}>
              <input type="text" name={`d_${f.key}`} value={v.details[f.key] || ''} maxlength={200} />
            </Field>
          ))}
        </fieldset>
        <Field label="注意事項" hint="ご購入前に知っておいてほしいこと（2,000 字まで）。">
          <textarea name="notes" rows={4} maxlength={2000}>
            {v.notes}
          </textarea>
        </Field>
        {!locked && (
          <div class="form__buttons">
            {v.status === 'published' || v.status === 'paused' ? (
              <button class="btn btn--primary btn--lg" type="submit" name="act" value="submit">
                更新する
              </button>
            ) : (
              <>
                <button class="btn btn--primary btn--lg" type="submit" name="act" value="submit">
                  公開する
                </button>
                <button class="btn btn--ghost btn--lg" type="submit" name="act" value="draft">
                  下書きとして保存
                </button>
              </>
            )}
          </div>
        )}
      </form>
    </AccountLayout>
  );
};

// ---------- 届いた購入希望（出品者側） ----------
export type SellerRequestRow = { id: number; status: string; message: string; created_at: string; listing_id: number; title: string; price: number; image_key: string | null; buyer_name: string; offer_body?: string | null };
/** 出品者が次に選べる状態 */
export const SELLER_NEXT: Record<string, string[]> = { requested: ['accepted', 'declined'], accepted: ['in_progress', 'delivered', 'declined'], in_progress: ['delivered'], delivered: ['completed'] };
const NEXT_LABEL: Record<string, string> = { accepted: '承諾する', declined: '辞退する', in_progress: '進行中にする', delivered: '納品・発送済みにする', completed: '完了にする' };

export const SellerRequestsPage: FC<{ conf: Cfg; me: Member; rows: SellerRequestRow[]; status: string; next: number | null }> = ({ conf, me, rows, status, next }) => (
  <AccountLayout conf={conf} me={me} path="/seller/requests" title="届いた購入希望">
    <NoPaymentNote />
    <nav class="filter-tabs" aria-label="状態で絞り込む">
      <a class={!status ? 'is-current' : ''} href="/seller/requests">
        すべて
      </a>
      {Object.entries(REQUEST_STATUS).map(([k, label]) => (
        <a class={status === k ? 'is-current' : ''} href={`/seller/requests?status=${k}`}>
          {label}
        </a>
      ))}
    </nav>
    {rows.length > 0 ? (
      <ul class="request-list">
        {rows.map((r) => (
          <li>
            <a class="request-row" href={`/seller/requests/${r.id}`}>
              {imageUrl(conf, r.image_key) ? <img src={imageUrl(conf, r.image_key)!} alt="" width={96} height={96} loading="lazy" /> : <span class="request-row__noimage" />}
              <span class="request-row__body">
                <span class="request-row__title">{r.title}</span>
                <span class="request-row__meta">
                  {r.buyer_name} さん・{yen(r.price)}・{jst(r.created_at)}
                </span>
              </span>
              <span class={`status status--${r.status}`}>{REQUEST_STATUS[r.status] || r.status}</span>
            </a>
          </li>
        ))}
      </ul>
    ) : (
      <div class="empty">
        <p>該当する購入希望はありません。</p>
      </div>
    )}
    {next && (
      <p class="more">
        <a class="btn btn--ghost" href={`/seller/requests?before=${next}${status ? `&status=${status}` : ''}`}>
          次を見る
        </a>
      </p>
    )}
  </AccountLayout>
);

export const SellerRequestDetailPage: FC<{ conf: Cfg; me: Member; r: SellerRequestRow; msgs: Msg[]; offer: SellerOfferProps; notice?: string; errors?: string[] }> = ({ conf, me, r, msgs, offer, notice, errors }) => (
  <AccountLayout conf={conf} me={me} path={`/seller/requests/${r.id}`} title="購入希望の詳細" crumbs={[{ href: '/account', label: 'マイページ' }, { href: '/seller/requests', label: '届いた購入希望' }, { label: '詳細' }]} notice={notice} errors={errors}>
    <dl class="spec">
      <dt>状態</dt>
      <dd>
        <span class={`status status--${r.status}`}>{REQUEST_STATUS[r.status] || r.status}</span>
      </dd>
      <dt>商品・サービス</dt>
      <dd>
        <a href={`/seller/listings/${r.listing_id}`}>{r.title}</a>
      </dd>
      <dt>購入希望者</dt>
      <dd>{r.buyer_name} さん</dd>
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
          <dt>伝えられた内容</dt>
          <dd class="prose">{r.message || '（なし）'}</dd>
        </>
      )}
    </dl>
    <NoPaymentNote />
    {(SELLER_NEXT[r.status] || []).length > 0 && (
      <form method="post" action={`/seller/requests/${r.id}/status`} class="status-actions">
        <p class="status-actions__label">状態を進める</p>
        {(SELLER_NEXT[r.status] || []).map((s) => (
          <button class={`btn ${s === 'declined' ? 'btn--ghost' : 'btn--primary'}`} type="submit" name="status" value={s}>
            {NEXT_LABEL[s]}
          </button>
        ))}
      </form>
    )}
    <Thread msgs={msgs} mine="seller" names={{ buyer: `${r.buyer_name} さん`, admin: `${conf.siteName} 運営` }} action={`/seller/requests/${r.id}/messages`} closed={requestOpen(r.status) ? undefined : 'この購入希望は終了しているため、メッセージは送れません。'} title="購入希望者とのメッセージ" />
    <SellerOffers {...offer} requestId={r.id} status={r.status} />
  </AccountLayout>
);

// ---------- メッセージ・通知 ----------
export type ThreadRow = { request_id: number; title: string; partner: string; as_seller: number; last_body: string; last_at: string; last_sender: string; status: string };
export type SupportSummary = { last_body: string; last_at: string } | null;

export const MessagesPage: FC<{ conf: Cfg; me: Member; rows: ThreadRow[]; support: SupportSummary }> = ({ conf, me, rows, support }) => (
  <AccountLayout conf={conf} me={me} path="/messages" title="メッセージ">
    <ul class="thread-list">
      <li>
        <a class="thread-row thread-row--support" href="/messages/support">
          <span class="thread-row__body">
            <span class="thread-row__title">{conf.siteName} 運営</span>
            <span class="thread-row__excerpt">{support ? support.last_body.slice(0, 60) : 'ご質問やお困りごとは、こちらから運営にお送りください。'}</span>
          </span>
          {support && <time class="thread-row__time">{jst(support.last_at)}</time>}
        </a>
      </li>
      {rows.map((r) => (
        <li>
          <a class="thread-row" href={r.as_seller ? `/seller/requests/${r.request_id}#thread` : `/requests/${r.request_id}#thread`}>
            <span class="thread-row__body">
              <span class="thread-row__title">
                {r.partner}
                <small>{r.as_seller ? '（購入希望者）' : '（出品者）'}</small>
              </span>
              <span class="thread-row__sub">{r.title}</span>
              <span class="thread-row__excerpt">{r.last_body.slice(0, 60)}</span>
            </span>
            <time class="thread-row__time">{jst(r.last_at)}</time>
          </a>
        </li>
      ))}
    </ul>
    {rows.length === 0 && <p class="note">出品者とのメッセージは、購入希望を送ると使えるようになります。</p>}
  </AccountLayout>
);

export const SupportPage: FC<{ conf: Cfg; me: Member; msgs: Msg[]; notice?: string; errors?: string[] }> = ({ conf, me, msgs, notice, errors }) => (
  <AccountLayout conf={conf} me={me} path="/messages/support" title="運営とのメッセージ" crumbs={[{ href: '/account', label: 'マイページ' }, { href: '/messages', label: 'メッセージ' }, { label: '運営' }]} notice={notice} errors={errors}>
    <Thread msgs={msgs} mine="user" names={{ admin: `${conf.siteName} 運営` }} action="/messages/support" title="運営とのやり取り" />
  </AccountLayout>
);

export type NotificationRow = { id: number; kind: string; title: string; body: string; link: string; read_at: string | null; created_at: string };
export type AnnouncementRow = { id: number; title: string; body: string; created_at: string };

export const NotificationsPage: FC<{ conf: Cfg; me: Member; rows: NotificationRow[]; announcements: AnnouncementRow[] }> = ({ conf, me, rows, announcements }) => (
  <AccountLayout conf={conf} me={me} path="/notifications" title="通知">
    {announcements.length > 0 && (
      <section class="announce">
        <h2 class="announce__title">運営からのお知らせ</h2>
        {announcements.map((a) => (
          <details class="announce__item">
            <summary>
              <span>{a.title}</span>
              <time>{jst(a.created_at).slice(0, 10)}</time>
            </summary>
            <p class="announce__body">{a.body}</p>
          </details>
        ))}
      </section>
    )}
    {rows.length > 0 ? (
      <ul class="notice-list">
        {rows.map((n) => {
          const inner = (
            <>
              <span class="notice-row__title">{n.title}</span>
              {n.body && <span class="notice-row__body">{n.body}</span>}
              <time class="notice-row__time">{jst(n.created_at)}</time>
            </>
          );
          const cls = `notice-row notice-row--${n.kind}${n.read_at ? '' : ' is-unread'}`;
          return <li>{n.link ? <a class={cls} href={n.link}>{inner}</a> : <div class={cls}>{inner}</div>}</li>;
        })}
      </ul>
    ) : (
      <div class="empty">
        <p>通知はまだありません。</p>
      </div>
    )}
  </AccountLayout>
);
