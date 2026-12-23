-- ============================================================
-- 0049_offers: 専用オファー
--   - 出品者が、購入希望のやり取りの中で、自分の出品を相手 1 人だけに個別の価格で提案する
--   - 受けると、その価格の新しい購入希望（承諾済み）ができる。代金の授受はしない
--   - 期限切れは status を書き換えず、expires_at で判断する
-- ============================================================

CREATE TABLE IF NOT EXISTS offers (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  request_id       INTEGER NOT NULL REFERENCES purchase_requests(id) ON DELETE CASCADE, -- やり取りのもとになった購入希望
  listing_id       INTEGER NOT NULL REFERENCES listings(id) ON DELETE CASCADE,          -- 提案する出品
  seller_id        INTEGER NOT NULL REFERENCES sellers(id) ON DELETE CASCADE,
  buyer_id         INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  price            INTEGER NOT NULL CHECK (price BETWEEN 100 AND 9999999),
  body             TEXT    NOT NULL,
  status           TEXT    NOT NULL DEFAULT 'offered' CHECK (status IN ('offered','accepted','declined','withdrawn')),
  expires_at       TEXT    NOT NULL,
  responded_at     TEXT,
  author_admin_id  INTEGER REFERENCES admin_users(id) ON DELETE SET NULL,               -- 運営が代行して送ったとき
  created_at       TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_offers_request ON offers(request_id, id DESC);
CREATE INDEX IF NOT EXISTS idx_offers_seller  ON offers(seller_id, created_at);
CREATE INDEX IF NOT EXISTS idx_offers_listing ON offers(listing_id);
CREATE INDEX IF NOT EXISTS idx_offers_buyer   ON offers(buyer_id, status);

-- オファーを受けてできた購入希望。1 つのオファーから 1 件だけ
ALTER TABLE purchase_requests ADD COLUMN offer_id INTEGER REFERENCES offers(id) ON DELETE SET NULL;
CREATE UNIQUE INDEX IF NOT EXISTS idx_requests_offer ON purchase_requests(offer_id) WHERE offer_id IS NOT NULL;
