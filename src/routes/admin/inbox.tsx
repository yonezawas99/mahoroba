// 対応が必要なもの: 購入希望（状態と対応メモの更新）/ 通報 / お問い合わせ（状態と対応メモの更新）
import { Hono } from 'hono';
import type { AppEnv } from '../../env';
import { ADMIN_BASE } from '../../lib/auth';
import { REQUEST_STATUS, yen } from '../../lib/market';
import { cfg } from '../../env';
import { cleanBody } from '../../lib/messages';
import { logAdmin, notify } from '../../lib/notify';
import type { OfferValues } from '../../lib/offers';
import { OFFER_BODY_MAX, OFFER_DAYS, canOffer, createOffer, offerDate, offerLabel, offerListings, offerLive, readOffer, requestOffers, withdrawOffer } from '../../lib/offers';
import { nowIso } from '../../lib/util';
import { Badge, Csrf, MessageLog, Pager, Row, Tabs, dateJst } from '../../views/admin';
import type { Body, C } from './common';
import { PER_PAGE, adminPage, adminThread, back, beforeOf, str } from './common';

export const inbox = new Hono<AppEnv>();

// ============================================================
// 購入希望（決済導入前の暫定。運営代行の出品者の分は運営が対応する）
// ============================================================
type RequestRow = { id: number; status: string; message: string; created_at: string; listing_id: number; title: string; price: number; buyer_email: string; buyer_name: string; seller_name: string; is_managed: number };

inbox.get('/requests', async (c) => {
  const status = c.req.query('status') || '';
  const filtered = status in REQUEST_STATUS;
  // 絞り込みは固定の断片だけを足す。値はすべて bind で渡す
  const where = ['r.id < ?'];
  const binds: (string | number)[] = [beforeOf(c)];
  if (filtered) {
    where.push('r.status = ?');
    binds.push(status);
  }
  const sellerId = Number(c.req.query('seller'));
  const listingId = Number(c.req.query('listing'));
  let extra = '';
  if (Number.isInteger(sellerId) && sellerId > 0) {
    where.push('r.seller_id = ?');
    binds.push(sellerId);
    extra += `&seller=${sellerId}`;
  }
  if (Number.isInteger(listingId) && listingId > 0) {
    where.push('r.listing_id = ?');
    binds.push(listingId);
    extra += `&listing=${listingId}`;
  }
  const [{ results }, counts] = await Promise.all([
    c.env.DB.prepare(
      `SELECT r.id, r.status, r.message, r.created_at, l.id AS listing_id, l.title, COALESCE(o.price, l.price) AS price, u.email AS buyer_email, u.display_name AS buyer_name, s.name AS seller_name, s.is_managed
         FROM purchase_requests r JOIN listings l ON l.id = r.listing_id JOIN users u ON u.id = r.buyer_id JOIN sellers s ON s.id = r.seller_id LEFT JOIN offers o ON o.id = r.offer_id
        WHERE ${where.join(' AND ')} ORDER BY r.id DESC LIMIT ?`
    )
      .bind(...binds, PER_PAGE + 1)
      .all<RequestRow>(),
    c.env.DB.prepare('SELECT status, COUNT(*) AS n FROM purchase_requests GROUP BY status').all<{ status: string; n: number }>(),
  ]);
  const n = Object.fromEntries(counts.results.map((r) => [r.status, r.n]));
  const rows = results.slice(0, PER_PAGE);
  return adminPage(
    c,
    '購入希望',
    <>
      <p class="notice notice--info">決済導入前のため、購入希望は正式な注文ではありません。運営代行の出品者への購入希望は、運営が詳細画面のメッセージで購入希望者に連絡し、状態を更新します。</p>
      {extra && (
        <p class="notice notice--info">
          出品者または出品で絞り込んでいます。<a href={`${ADMIN_BASE}/requests`}>絞り込みを解除</a>
        </p>
      )}
      <div class="list-tools">
        <Tabs items={[{ href: '/requests', label: 'すべて', current: !filtered }, ...Object.entries(REQUEST_STATUS).map(([k, label]) => ({ href: `/requests?status=${k}`, label, count: n[k] || 0, current: status === k }))]} />
      </div>
      <table class="table table--list">
        <thead>
          <tr>
            <th>出品</th>
            <th>購入希望者</th>
            <th>出品者</th>
            <th class="col-num">価格</th>
            <th>状態</th>
            <th>申込日</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr>
              <td class="col-title">
                <a class="row-title" href={`${ADMIN_BASE}/requests/${r.id}`}>
                  {r.title}
                </a>
                {r.message && <p class="row-excerpt">{r.message.slice(0, 80)}</p>}
              </td>
              <td data-label="購入希望者">{r.buyer_name || r.buyer_email}</td>
              <td data-label="出品者">
                {r.seller_name}
                {!!r.is_managed && <Badge kind="managed">運営代行</Badge>}
              </td>
              <td class="col-num" data-label="価格">
                {yen(r.price)}
              </td>
              <td data-label="状態">
                <Badge kind={r.status}>{REQUEST_STATUS[r.status] || r.status}</Badge>
              </td>
              <td data-label="申込日">{dateJst(r.created_at)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {rows.length === 0 && <p class="empty">購入希望はまだありません。</p>}
      <Pager nextHref={results.length > PER_PAGE ? `/requests?before=${rows[rows.length - 1].id}${filtered ? `&status=${status}` : ''}${extra}` : null} />
    </>
  );
});

const findRequest = (db: D1Database, id: number) =>
  db
    .prepare(
      `SELECT r.id, r.status, r.message, r.admin_note, r.created_at, r.updated_at, l.id AS listing_id, l.title, COALESCE(o.price, l.price) AS price, o.body AS offer_body, u.id AS buyer_id, u.email AS buyer_email, u.display_name AS buyer_name, s.id AS seller_id, s.name AS seller_name, s.is_managed, s.user_id AS seller_user_id
         FROM purchase_requests r JOIN listings l ON l.id = r.listing_id JOIN users u ON u.id = r.buyer_id JOIN sellers s ON s.id = r.seller_id LEFT JOIN offers o ON o.id = r.offer_id WHERE r.id = ?`
    )
    .bind(id)
    .first<RequestRow & { admin_note: string; updated_at: string; seller_id: number; buyer_id: number; seller_user_id: number | null; offer_body: string | null }>();

inbox.get('/requests/:id{[0-9]+}', (c) => requestPage(c));

async function requestPage(c: C, offerErrors?: string[], v?: OfferValues) {
  const r = await findRequest(c.env.DB, Number(c.req.param('id')));
  if (!r) return back(c, '/requests', 'notfound');
  const msgs = await adminThread(c.env.DB, { requestId: r.id });
  const conf = cfg(c.env);
  // 会員がいない出品者（運営が作成）と運営代行の出品者は、運営が出品者として返信する
  const asSeller = !!r.is_managed || !r.seller_user_id;
  const [offers, listings] = await Promise.all([requestOffers(c.env.DB, r.id), asSeller ? offerListings(c.env.DB, r.seller_id) : []]);
  const newOffer = asSeller && canOffer(r.status) && !offers.some(offerLive) && listings.length > 0;
  return adminPage(
    c,
    `購入希望 #${r.id}`,
    <div class="edit-layout">
      <div class="edit-layout__main">
        <section class="panel">
          <h2 class="panel__title">内容</h2>
          <dl class="detail">
            <dt>出品</dt>
            <dd>
              <a href={`${ADMIN_BASE}/listings/${r.listing_id}`}>{r.title}</a>（{yen(r.price)}）
            </dd>
            <dt>出品者</dt>
            <dd>
              <a href={`${ADMIN_BASE}/sellers/${r.seller_id}`}>{r.seller_name}</a>
              {!!r.is_managed && <Badge kind="managed">運営代行</Badge>}
            </dd>
            <dt>購入希望者</dt>
            <dd>
              <a href={`${ADMIN_BASE}/users/${r.buyer_id}`}>{r.buyer_name}</a>（{r.buyer_email}）
            </dd>
            <dt>伝えられた内容</dt>
            <dd class="pre">{r.message || '（なし）'}</dd>
            {r.offer_body && (
              <>
                <dt>専用オファーの内容</dt>
                <dd class="pre">{r.offer_body}</dd>
              </>
            )}
            <dt>申込日時</dt>
            <dd>{dateJst(r.created_at)}</dd>
            <dt>更新日時</dt>
            <dd>{dateJst(r.updated_at)}</dd>
          </dl>
        </section>
        <section class="panel" id="message">
          <h2 class="panel__title">メッセージ</h2>
          <MessageLog msgs={msgs} names={{ buyer: `${r.buyer_name}（購入希望者）`, seller: `${r.seller_name}（出品者）`, admin: `${conf.siteName} 運営` }} />
          <form method="post" action={`${ADMIN_BASE}/requests/${r.id}/message`} class="form">
            <Csrf token={c.get('session').csrf_token} />
            <Row label="送信する立場">
              <select name="as">
                {asSeller && <option value="seller">出品者「{r.seller_name}」として（代行）</option>}
                <option value="admin">{conf.siteName} 運営として</option>
              </select>
            </Row>
            <Row label="メッセージ" hint="購入希望者に通知とメールで届きます。運営として送ると、会員の出品者にも届きます。">
              <textarea name="body" rows={5} maxlength={2000} required></textarea>
            </Row>
            <div class="form__actions">
              <button type="submit" class="btn btn--primary">
                送信する
              </button>
            </div>
          </form>
        </section>
        {(offers.length > 0 || newOffer) && (
          <section class="panel" id="offers">
            <h2 class="panel__title">専用オファー</h2>
            {offers.map((o) => (
              <>
                <dl class="detail">
                  <dt>状態</dt>
                  <dd>{offerLabel(o)}</dd>
                  <dt>出品</dt>
                  <dd>
                    <a href={`${ADMIN_BASE}/listings/${o.listing_id}`}>{o.title}</a>
                  </dd>
                  <dt>価格</dt>
                  <dd>{yen(o.price)}</dd>
                  <dt>内容</dt>
                  <dd class="pre">{o.body}</dd>
                  <dt>有効期限</dt>
                  <dd>{offerDate(o.expires_at)}</dd>
                  {o.new_request_id && (
                    <>
                      <dt>成立した購入希望</dt>
                      <dd>
                        <a href={`${ADMIN_BASE}/requests/${o.new_request_id}`}>#{o.new_request_id}</a>
                      </dd>
                    </>
                  )}
                </dl>
                {asSeller && offerLive(o) && (
                  <form method="post" action={`${ADMIN_BASE}/requests/${r.id}/offers/${o.id}/withdraw`}>
                    <Csrf token={c.get('session').csrf_token} />
                    <button type="submit" class="btn">
                      オファーを取り下げる
                    </button>
                  </form>
                )}
              </>
            ))}
            {newOffer && (
              <form method="post" action={`${ADMIN_BASE}/requests/${r.id}/offers`} class="form">
                <Csrf token={c.get('session').csrf_token} />
                <Row label="オファーする出品" hint={`出品者「${r.seller_name}」として、この購入希望者だけに個別の価格で提案します（代行）。`}>
                  <select name="listing_id">
                    {listings.map((l) => (
                      <option value={l.id} selected={v?.listing_id === l.id}>
                        {l.title}（{yen(l.price)}）
                      </option>
                    ))}
                  </select>
                </Row>
                <Row label="この方への価格（円）">
                  <input type="text" name="price" inputmode="numeric" maxlength={9} value={v?.price ?? ''} required />
                </Row>
                <Row label="有効期限">
                  <select name="days">
                    {OFFER_DAYS.map((d) => (
                      <option value={d} selected={d === (v?.days ?? 7)}>
                        {d} 日後まで
                      </option>
                    ))}
                  </select>
                </Row>
                <Row label="オファーの内容" hint="提供する内容と納品の目安。1,000 字まで。見送られたあとは、相手からメッセージが届くまで次のオファーは送れません。">
                  <textarea name="body" rows={6} maxlength={OFFER_BODY_MAX} required>
                    {v?.body ?? ''}
                  </textarea>
                </Row>
                <div class="form__actions">
                  <button type="submit" class="btn btn--primary">
                    オファーを送る
                  </button>
                </div>
              </form>
            )}
          </section>
        )}
      </div>
      <aside class="edit-layout__side">
        <form method="post" action={`${ADMIN_BASE}/requests/${r.id}`} class="form panel">
          <Csrf token={c.get('session').csrf_token} />
          <h2 class="panel__title">対応</h2>
          <Row label="状態" hint="購入希望者のマイページに表示されます。変更すると購入希望者に通知します。">
            <select name="status">
              {Object.entries(REQUEST_STATUS).map(([k, label]) => (
                <option value={k} selected={k === r.status}>
                  {label}
                </option>
              ))}
            </select>
          </Row>
          <Row label="対応メモ" hint="運営内の記録です。公開されません。">
            <textarea name="admin_note" rows={6} maxlength={2000}>
              {r.admin_note}
            </textarea>
          </Row>
          <div class="form__actions">
            <button type="submit" class="btn btn--primary btn--block">
              保存する
            </button>
          </div>
        </form>
      </aside>
    </div>,
    { errors: offerErrors, status: offerErrors ? 400 : 200 }
  );
}

inbox.post('/requests/:id{[0-9]+}', async (c) => {
  const id = Number(c.req.param('id'));
  const b = (await c.req.parseBody()) as Body;
  const status = str(b, 'status', 20);
  const r = await findRequest(c.env.DB, id);
  if (!r || !(status in REQUEST_STATUS)) return back(c, `/requests/${id}`, 'notfound');
  await c.env.DB.prepare('UPDATE purchase_requests SET status = ?, admin_note = ?, updated_at = ? WHERE id = ?').bind(status, str(b, 'admin_note', 2000), nowIso(), id).run();
  if (status !== r.status) {
    await logAdmin(c, `購入希望を「${REQUEST_STATUS[status]}」に`, 'request', id, r.title);
    await notify(c, r.buyer_id, { kind: 'request', title: `「${r.title}」の購入希望が「${REQUEST_STATUS[status]}」になりました`, body: `出品者: ${r.seller_name}`, link: `/requests/${id}` });
    if (!r.is_managed) await notify(c, r.seller_user_id, { kind: 'request', title: `「${r.title}」の購入希望を、運営が「${REQUEST_STATUS[status]}」に変更しました`, link: `/seller/requests/${id}` });
  }
  return back(c, `/requests/${id}`, 'saved');
});

// 運営 → 購入希望のやり取りへの書き込み（運営代行の出品者として、または運営として）
inbox.post('/requests/:id{[0-9]+}/message', async (c) => {
  const id = Number(c.req.param('id'));
  const db = c.env.DB;
  const r = await findRequest(db, id);
  if (!r) return back(c, '/requests', 'notfound');
  const b = (await c.req.parseBody()) as Body;
  const body = cleanBody(b.body);
  if (!body) return back(c, `/requests/${id}`, 'empty');
  const asSeller = str(b, 'as', 10) === 'seller' && (!!r.is_managed || !r.seller_user_id);
  await db.prepare('INSERT INTO messages (request_id, sender, author_admin_id, body) VALUES (?, ?, ?, ?)').bind(id, asSeller ? 'seller' : 'admin', c.get('user').id, body).run();
  await logAdmin(c, asSeller ? '出品者として返信（代行）' : '購入希望に運営として書き込み', 'request', id, body.slice(0, 80));
  const from = asSeller ? `${r.seller_name} さん` : '運営';
  await notify(c, r.buyer_id, { kind: 'message', title: `${from}からメッセージが届きました`, body: `「${r.title}」の購入希望について`, link: `/requests/${id}#thread` });
  if (!asSeller) await notify(c, r.seller_user_id, { kind: 'message', title: '運営からメッセージが届きました', body: `「${r.title}」の購入希望について`, link: `/seller/requests/${id}#thread` });
  return back(c, `/requests/${id}`, 'sent');
});

// 運営 → 専用オファー（運営代行の出品者・会員のいない出品者の分だけ）
inbox.post('/requests/:id{[0-9]+}/offers', async (c) => {
  const r = await findRequest(c.env.DB, Number(c.req.param('id')));
  if (!r || (!r.is_managed && r.seller_user_id)) return back(c, '/requests', 'notfound');
  const v = readOffer(await c.req.parseBody());
  const res = await createOffer(c.env.DB, r, v, c.get('user').id);
  if ('errors' in res) return requestPage(c, res.errors, v);
  await logAdmin(c, '専用オファーを送信（代行）', 'request', r.id, `${res.title} ${yen(Number(v.price))}`);
  await notify(c, r.buyer_id, { kind: 'request', title: `${r.seller_name} さんから専用オファーが届きました`, body: `商品・サービス: ${res.title}\n価格: ${yen(Number(v.price))}\n有効期限: ${offerDate(res.expires_at)}`, link: `/requests/${r.id}#offers` });
  return back(c, `/requests/${r.id}`, 'sent');
});

inbox.post('/requests/:id{[0-9]+}/offers/:offer{[0-9]+}/withdraw', async (c) => {
  const r = await findRequest(c.env.DB, Number(c.req.param('id')));
  if (!r || (!r.is_managed && r.seller_user_id)) return back(c, '/requests', 'notfound');
  if (await withdrawOffer(c.env.DB, r.seller_id, r.id, Number(c.req.param('offer')))) {
    await logAdmin(c, '専用オファーを取り下げ（代行）', 'request', r.id);
    await notify(c, r.buyer_id, { kind: 'request', title: `${r.seller_name} さんが専用オファーを取り下げました`, link: `/requests/${r.id}#offers` });
  }
  return back(c, `/requests/${r.id}`, 'saved');
});

// ============================================================
// 通報・お問い合わせ（同じ形: 一覧 → 詳細で状態と対応メモを更新）
// ============================================================
const TICKET_STATUS: Record<string, string> = { open: '未対応', in_progress: '対応中', closed: '対応済み' };
const TARGET_LABEL: Record<string, string> = { listing: '出品', seller: '出品者', user: '会員', message: 'メッセージ' };

type Report = { id: number; reporter_email: string | null; target_type: string; target_id: number; reason: string; detail: string; status: string; admin_note: string; created_at: string; updated_at: string };
type Contact = { id: number; name: string; email: string; subject: string; body: string; status: string; admin_note: string; created_at: string; updated_at: string };

const ticketTabs = (base: string, status: string, counts: Record<string, number>) => (
  <div class="list-tools">
    <Tabs items={[{ href: base, label: 'すべて', current: !(status in TICKET_STATUS) }, ...Object.entries(TICKET_STATUS).map(([k, label]) => ({ href: `${base}?status=${k}`, label, count: counts[k] || 0, current: status === k }))]} />
  </div>
);

/** 状態と対応メモの更新フォーム（通報・お問い合わせ共通） */
const TicketForm = (c: C, action: string, status: string, note: string) => (
  <form method="post" action={`${ADMIN_BASE}${action}`} class="form panel">
    <Csrf token={c.get('session').csrf_token} />
    <h2 class="panel__title">対応</h2>
    <Row label="状態">
      <select name="status">
        {Object.entries(TICKET_STATUS).map(([k, label]) => (
          <option value={k} selected={k === status}>
            {label}
          </option>
        ))}
      </select>
    </Row>
    <Row label="対応メモ" hint="運営内の記録です。公開されません。">
      <textarea name="admin_note" rows={5} maxlength={2000}>
        {note}
      </textarea>
    </Row>
    <div class="form__actions">
      <button type="submit" class="btn btn--primary">
        保存する
      </button>
    </div>
  </form>
);

// テーブル名はこの 2 つの固定値だけを使う（入力からは決めない）
const updateTicket = async (c: C, table: 'reports' | 'contacts', id: number) => {
  const b = (await c.req.parseBody()) as Body;
  const status = str(b, 'status', 20);
  await c.env.DB.prepare(`UPDATE ${table} SET status = ?, admin_note = ?, updated_at = ? WHERE id = ?`)
    .bind(status in TICKET_STATUS ? status : 'open', str(b, 'admin_note', 2000), nowIso(), id)
    .run();
};
const ticketCounts = async (db: D1Database, table: 'reports' | 'contacts') =>
  Object.fromEntries((await db.prepare(`SELECT status, COUNT(*) AS n FROM ${table} GROUP BY status`).all<{ status: string; n: number }>()).results.map((r) => [r.status, r.n]));

// ---- 通報 ----
inbox.get('/reports', async (c) => {
  const status = c.req.query('status') || '';
  const filtered = status in TICKET_STATUS;
  const { results } = await c.env.DB.prepare(
    `SELECT r.*, u.email AS reporter_email FROM reports r LEFT JOIN users u ON u.id = r.reporter_id WHERE r.id < ? ${filtered ? 'AND r.status = ?' : ''} ORDER BY r.id DESC LIMIT ?`
  )
    .bind(...(filtered ? [beforeOf(c), status, PER_PAGE + 1] : [beforeOf(c), PER_PAGE + 1]))
    .all<Report>();
  const rows = results.slice(0, PER_PAGE);
  return adminPage(
    c,
    '通報',
    <>
      {ticketTabs('/reports', status, await ticketCounts(c.env.DB, 'reports'))}
      <table class="table table--list">
        <thead>
          <tr>
            <th>理由</th>
            <th>対象</th>
            <th>通報者</th>
            <th>状態</th>
            <th>受付日</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr>
              <td class="col-title">
                <a class="row-title" href={`${ADMIN_BASE}/reports/${r.id}`}>
                  {r.reason || '（理由なし）'}
                </a>
                {r.detail && <p class="row-excerpt">{r.detail.slice(0, 80)}</p>}
              </td>
              <td data-label="対象">
                {TARGET_LABEL[r.target_type] || r.target_type} #{r.target_id}
              </td>
              <td data-label="通報者">{r.reporter_email || '—'}</td>
              <td data-label="状態">
                <Badge kind={r.status}>{TICKET_STATUS[r.status]}</Badge>
              </td>
              <td data-label="受付日">{dateJst(r.created_at)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {rows.length === 0 && <p class="empty">通報はありません。</p>}
      <Pager nextHref={results.length > PER_PAGE ? `/reports?before=${rows[rows.length - 1].id}${filtered ? `&status=${status}` : ''}` : null} />
    </>
  );
});

inbox.get('/reports/:id{[0-9]+}', async (c) => {
  const r = await c.env.DB.prepare('SELECT r.*, u.email AS reporter_email FROM reports r LEFT JOIN users u ON u.id = r.reporter_id WHERE r.id = ?').bind(Number(c.req.param('id'))).first<Report>();
  if (!r) return back(c, '/reports', 'notfound');
  const targetHref = r.target_type === 'listing' ? `/listings/${r.target_id}` : r.target_type === 'seller' ? `/sellers/${r.target_id}` : null;
  return adminPage(
    c,
    `通報 #${r.id}`,
    <div class="edit-layout">
      <div class="edit-layout__main">
        <section class="panel">
          <h2 class="panel__title">内容</h2>
          <dl class="detail">
            <dt>対象</dt>
            <dd>
              {TARGET_LABEL[r.target_type] || r.target_type} #{r.target_id}
              {targetHref && (
                <a class="btn btn--outline btn--sm" href={`${ADMIN_BASE}${targetHref}`}>
                  対象を開く
                </a>
              )}
            </dd>
            <dt>通報者</dt>
            <dd>{r.reporter_email || '—'}</dd>
            <dt>理由</dt>
            <dd>{r.reason}</dd>
            <dt>詳細</dt>
            <dd class="pre">{r.detail}</dd>
            <dt>受付日</dt>
            <dd>{dateJst(r.created_at)}</dd>
          </dl>
        </section>
      </div>
      <aside class="edit-layout__side">{TicketForm(c, `/reports/${r.id}`, r.status, r.admin_note)}</aside>
    </div>
  );
});

inbox.post('/reports/:id{[0-9]+}', async (c) => {
  const id = Number(c.req.param('id'));
  await updateTicket(c, 'reports', id);
  return back(c, `/reports/${id}`, 'saved');
});

// ---- お問い合わせ ----
inbox.get('/contacts', async (c) => {
  const status = c.req.query('status') || '';
  const filtered = status in TICKET_STATUS;
  const { results } = await c.env.DB.prepare(`SELECT * FROM contacts WHERE id < ? ${filtered ? 'AND status = ?' : ''} ORDER BY id DESC LIMIT ?`)
    .bind(...(filtered ? [beforeOf(c), status, PER_PAGE + 1] : [beforeOf(c), PER_PAGE + 1]))
    .all<Contact>();
  const rows = results.slice(0, PER_PAGE);
  return adminPage(
    c,
    'お問い合わせ',
    <>
      {ticketTabs('/contacts', status, await ticketCounts(c.env.DB, 'contacts'))}
      <table class="table table--list">
        <thead>
          <tr>
            <th>件名</th>
            <th>お名前</th>
            <th>メールアドレス</th>
            <th>状態</th>
            <th>受付日</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr>
              <td class="col-title">
                <a class="row-title" href={`${ADMIN_BASE}/contacts/${r.id}`}>
                  {r.subject || '（件名なし）'}
                </a>
                <p class="row-excerpt">{r.body.slice(0, 80)}</p>
              </td>
              <td data-label="お名前">{r.name}</td>
              <td data-label="メールアドレス">{r.email}</td>
              <td data-label="状態">
                <Badge kind={r.status}>{TICKET_STATUS[r.status]}</Badge>
              </td>
              <td data-label="受付日">{dateJst(r.created_at)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {rows.length === 0 && <p class="empty">お問い合わせはありません（お問い合わせフォームの公開後に表示されます）。</p>}
      <Pager nextHref={results.length > PER_PAGE ? `/contacts?before=${rows[rows.length - 1].id}${filtered ? `&status=${status}` : ''}` : null} />
    </>
  );
});

inbox.get('/contacts/:id{[0-9]+}', async (c) => {
  const r = await c.env.DB.prepare('SELECT * FROM contacts WHERE id = ?').bind(Number(c.req.param('id'))).first<Contact>();
  if (!r) return back(c, '/contacts', 'notfound');
  return adminPage(
    c,
    `お問い合わせ #${r.id}`,
    <div class="edit-layout">
      <div class="edit-layout__main">
        <section class="panel">
          <h2 class="panel__title">内容</h2>
          <dl class="detail">
            <dt>件名</dt>
            <dd>{r.subject}</dd>
            <dt>お名前</dt>
            <dd>{r.name}</dd>
            <dt>メールアドレス</dt>
            <dd>{r.email}</dd>
            <dt>本文</dt>
            <dd class="pre">{r.body}</dd>
            <dt>受付日</dt>
            <dd>{dateJst(r.created_at)}</dd>
          </dl>
        </section>
      </div>
      <aside class="edit-layout__side">{TicketForm(c, `/contacts/${r.id}`, r.status, r.admin_note)}</aside>
    </div>
  );
});

inbox.post('/contacts/:id{[0-9]+}', async (c) => {
  const id = Number(c.req.param('id'));
  await updateTicket(c, 'contacts', id);
  return back(c, `/contacts/${id}`, 'saved');
});
