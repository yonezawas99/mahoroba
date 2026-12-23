// 専用オファー（購入希望の詳細の中に出す）: 購入希望者側の一覧と返事 / 出品者側の一覧と作成
import type { FC } from 'hono/jsx';
import { yen } from '../../lib/market';
import type { Offer, OfferListing, OfferValues } from '../../lib/offers';
import { OFFER_BODY_MAX, OFFER_DAYS, canOffer, offerDate, offerLabel, offerLive } from '../../lib/offers';
import { Field } from './member';

const OfferBody: FC<{ o: Offer }> = ({ o }) => (
  <>
    <p class="offer__head">
      <span class={`status status--offer-${offerLive(o) ? 'live' : o.status === 'accepted' ? 'accepted' : 'closed'}`}>{offerLabel(o)}</span>
      <strong class="offer__price">{yen(o.price)}</strong>
    </p>
    <p class="offer__title">{o.title}</p>
    <p class="offer__body">{o.body}</p>
    <dl class="offer__meta">
      <dt>有効期限</dt>
      <dd>{offerDate(o.expires_at)}</dd>
    </dl>
  </>
);

export const BuyerOffers: FC<{ offers: Offer[]; listingId: number; status: string }> = ({ offers, listingId, status }) =>
  offers.length ? (
    <section class="offers" id="offers">
      <h2 class="offers__title">あなたへの専用オファー</h2>
      <p class="offers__lead">出品者が、あなただけに個別の価格で提案した内容です。受けるかどうかは自由にお選びください。</p>
      {offers.map((o) => (
        <article class={`offer${offerLive(o) ? ' offer--live' : ''}`}>
          <OfferBody o={o} />
          {offerLive(o) && (
            <>
              <p class="note note--payment">オファーを受けると、この価格の購入希望として登録されます。現在は先行公開中のため、お支払いは発生しません。</p>
              {o.listing_id === listingId && status === 'requested' && <p class="note">同じ出品へのオファーのため、受けると、このページの購入希望は取り消しになります。</p>}
              <div class="offer__actions">
                <form method="post" action={`/offers/${o.id}/accept`}>
                  <button class="btn btn--primary" type="submit">
                    オファーを受ける
                  </button>
                </form>
                <form method="post" action={`/offers/${o.id}/decline`}>
                  <button class="btn btn--ghost" type="submit">
                    見送る
                  </button>
                </form>
              </div>
            </>
          )}
          {o.new_request_id && (
            <a class="btn btn--ghost" href={`/requests/${o.new_request_id}`}>
              成立した購入希望を見る
            </a>
          )}
        </article>
      ))}
    </section>
  ) : null;

export type SellerOfferProps = { offers: Offer[]; listings: OfferListing[]; v?: OfferValues };

export const SellerOffers: FC<SellerOfferProps & { requestId: number; status: string }> = ({ offers, listings, v, requestId, status }) => {
  const live = offers.some(offerLive);
  return (
    <section class="offers" id="offers">
      <h2 class="offers__title">専用オファー</h2>
      <p class="offers__lead">この購入希望者だけに、あなたの出品を個別の価格で提案できます。受けてもらうと、その価格の購入希望になります。</p>
      {offers.map((o) => (
        <article class={`offer${offerLive(o) ? ' offer--live' : ''}`}>
          <OfferBody o={o} />
          {offerLive(o) && (
            <form method="post" action={`/seller/requests/${requestId}/offers/${o.id}/withdraw`}>
              <button class="btn btn--ghost" type="submit">
                オファーを取り下げる
              </button>
            </form>
          )}
          {o.new_request_id && (
            <a class="btn btn--ghost" href={`/seller/requests/${o.new_request_id}`}>
              成立した購入希望を見る
            </a>
          )}
        </article>
      ))}
      {canOffer(status) && !live && listings.length > 0 && (
        <details class="offer-new" open={!!v}>
          <summary>専用オファーを作る</summary>
          <form method="post" action={`/seller/requests/${requestId}/offers`} class="form">
            <Field label="オファーする出品" required>
              <select name="listing_id" required>
                {listings.map((l) => (
                  <option value={l.id} selected={v?.listing_id === l.id}>
                    {`${l.title}（${yen(l.price)}）`}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="この方への価格（円）" hint="100〜9,999,999 円。" required>
              <input type="text" name="price" inputmode="numeric" maxlength={9} value={v?.price ?? ''} required />
            </Field>
            <Field label="有効期限" required>
              <select name="days" required>
                {OFFER_DAYS.map((d) => (
                  <option value={d} selected={d === (v?.days ?? 7)}>{`${d} 日後まで`}</option>
                ))}
              </select>
            </Field>
            <Field label="オファーの内容" hint="提供する内容と納品の目安を、1,000 字までで書いてください。不安をあおる表現、効果を保証する表現、サイト外への誘導は禁止です。" required>
              <textarea name="body" rows={6} maxlength={OFFER_BODY_MAX} required>
                {v?.body ?? ''}
              </textarea>
            </Field>
            <p class="note">見送られたあとは、相手からメッセージが届くまで次のオファーは送れません。</p>
            <button class="btn btn--primary" type="submit">
              オファーを送る
            </button>
          </form>
        </details>
      )}
    </section>
  );
};
