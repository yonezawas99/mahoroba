// 固定ページ（ガイド・運営情報）。本文はここに持つ（DB を引かない）
// 運営会社の詳細・規約類は公開前に確定させる（docs/運営・安全方針.md）
import type { Child, FC } from 'hono/jsx';
import type { Cfg } from '../../env';
import { Breadcrumbs, PageHead, SiteLayout } from './parts';
import { FAQ, faqPlain } from '../../lib/faq';

export const COMPANY = '株式会社MELD';
// 事業者の情報（https://meld.co.jp/terms-of-use と同じ内容。2026-12-06 確認）
const COMPANY_REP = '代表取締役　岡田　絵里';
const COMPANY_ADDRESS = '〒156-0057 東京都世田谷区上北沢4-33-21　ヴィラロンド304';
const COMPANY_EMAIL = 'info@meld.co.jp';
const TEL_NOTE = '電話番号はお客様からのご要望に基づき遅滞なく電子メールにて通知いたします。電話番号が必要な方は、お問い合わせフォームまたはメールでお申し出ください。';

/** description = meta description（検索結果・AI の要約に使われる）。jsonLd = 構造化データ */
type Page = { title: string; lead?: string; description?: string; parent?: { href: string; label: string }; body: () => Child; jsonLd?: (conf: Cfg) => unknown[] };

/** [文字](/path) を含む文をリンクにする（FAQ の回答用。リンク先はサイト内の相対パスだけ） */
const Linked: FC<{ text: string }> = ({ text }) => (
  <>
    {text.split(/(\[[^\]]+\]\(\/[^)]*\))/).map((part) => {
      const m = part.match(/^\[([^\]]+)\]\((\/[^)]*)\)$/);
      return m ? <a href={m[2]}>{m[1]}</a> : part;
    })}
  </>
);

const H: FC<{ children?: Child }> = ({ children }) => <h2>{children}</h2>;
const Pending: FC = () => <p class="note">この内容は準備中です。サービスの正式公開までに確定したものを掲載します。</p>;
const GUIDE = { href: '/guide', label: 'ご利用ガイド' };

export const PAGES: Record<string, Page> = {
  '/about': {
    title: 'サービスについて',
    lead: 'あなたの願いが、見つかる場所。',
    description: 'まほろばは、占い・鑑定、祈祷・ヒーリング、天然石・パワーストーン、お守り・開運グッズを、恋愛・金運・仕事などの願いから探せるスピリチュアル専門のマーケットプレイスです。運営は株式会社MELD。',
    body: () => (
      <>
        <p>
          「まほろば」（mahoroba.page）は、占い・鑑定、祈祷・ヒーリング、天然石・パワーストーン、お守り・開運グッズなど、スピリチュアル分野に特化した個人間（CtoC）のマーケットプレイスです。個人の鑑定師・ヒーラー・作り手が出品し、利用者は願いや目的から商品・サービスを探して申し込めます。運営は{COMPANY}です。
        </p>
        <H>まほろばでできること</H>
        <ul>
          <li>
            <strong>願いから探す</strong>: 恋愛・復縁、縁結び、金運・財運、仕事・転職、人間関係、将来・人生、開運・厄除け、心の癒やしの 8 つの願いから探せます。占いと天然石のように種類の違うものも、同じ願いでまとめて見られます。
          </li>
          <li>
            <strong>カテゴリーから探す</strong>: <a href="/categories/fortune">占い・鑑定</a>（タロット・西洋占星術・数秘術・霊視・四柱推命など）、<a href="/categories/prayer">祈祷・ヒーリング</a>（祈祷・浄化・遠隔ヒーリングなど）、
            <a href="/categories/stone">天然石・パワーストーン</a>（ブレスレット・原石・さざれ石など）、<a href="/categories/charm">お守り・開運グッズ</a>（お守り・護符・浄化用品など）。
          </li>
          <li>
            <strong>3 つの出品形式</strong>: 物を発送する「商品」、鑑定結果などを文章や音声で届ける「鑑定・納品」、ご祈祷や遠隔ヒーリングなどを実施して完了を報告する「実施サービス」。
          </li>
          <li>
            <strong>出品者ページ</strong>: 出品者ごとに、自己紹介と出品の一覧を見られます。
          </li>
          <li>
            <strong>コラム</strong>: 占い・天然石・祈祷・お守りなどの文化や選び方を、<a href="/column">コラム</a>で紹介しています。
          </li>
        </ul>
        <H>ご利用の流れ</H>
        <ol>
          <li>願い・カテゴリー・キーワードから探します（会員登録は不要です）。</li>
          <li>詳細ページで、内容・提供条件・注意事項を確かめます。</li>
          <li>会員登録（無料）のうえ「購入希望を送る」からお申し込みし、出品者とメッセージでやり取りします。</li>
        </ol>
        <p>
          くわしくは<a href="/guide/buy">購入者ガイド</a>・<a href="/guide/sell">出品者ガイド</a>・<a href="/faq">よくある質問</a>をご覧ください。
        </p>
        <H>現在は先行公開中です</H>
        <p>現在は決済機能がありません。「購入希望」は購入の意思を伝える仮のお申し込みで、お支払いは発生しません。掲載中の商品・サービスには、運営が代行して出品しているものとサンプルを含みます。</p>
        <H>大切にしていること</H>
        <ul>
          <li>効果を保証する表現や、不安をあおる表現は掲載しません。占いやヒーリングは、医療・法律・投資などの専門的な判断の代わりにはなりません。</li>
          <li>運営が確認していない情報を「認証済み」「実績」として表示しません。</li>
          <li>出品は公開後に運営が確認し、<a href="/guidelines">出品ガイドライン</a>に反するものは公開を停止します。気になる出品は通報できます（<a href="/safety">安全・安心への取り組み</a>）。</li>
        </ul>
        <H>名前について</H>
        <p>「まほろば」は、すばらしい場所・住みよい場所を表す古い日本語です。一人ひとりの願いに合うものが見つかる場所でありたいという思いを込めています。</p>
        <H>運営会社</H>
        <p>
          {COMPANY}（<a href="/company">運営会社の情報</a>・<a href="/contact">お問い合わせ</a>）
        </p>
      </>
    ),
    jsonLd: (conf) => [
      {
        '@context': 'https://schema.org',
        '@type': 'AboutPage',
        url: `${conf.siteUrl}/about`,
        name: 'まほろばについて',
        inLanguage: 'ja',
        about: {
          '@type': 'Organization',
          name: COMPANY,
          url: 'https://meld.co.jp/',
          email: COMPANY_EMAIL,
          address: { '@type': 'PostalAddress', postalCode: '156-0057', addressRegion: '東京都', addressLocality: '世田谷区', streetAddress: '上北沢4-33-21 ヴィラロンド304', addressCountry: 'JP' },
          brand: { '@type': 'Brand', name: conf.siteName, url: conf.siteUrl },
        },
      },
    ],
  },
  '/guide': {
    title: 'ご利用ガイド',
    body: () => (
      <ul class="link-list">
        <li>
          <a href="/guide/buy">購入者ガイド</a>
          <span>探し方から購入希望の送り方まで</span>
        </li>
        <li>
          <a href="/guide/sell">出品者ガイド</a>
          <span>出品の流れとルールについて</span>
        </li>
        <li>
          <a href="/safety">安全・安心への取り組み</a>
          <span>出品の確認・通報・公開停止の考え方</span>
        </li>
        <li>
          <a href="/faq">よくある質問</a>
          <span>お問い合わせの多い内容</span>
        </li>
        <li>
          <a href="/guidelines">出品ガイドライン</a>
          <span>出品できないもの・表現のルール</span>
        </li>
      </ul>
    ),
  },
  '/guide/buy': {
    title: '購入者ガイド',
    parent: GUIDE,
    body: () => (
      <>
        <H>1. 探す</H>
        <p>キーワード検索のほか、「願いから探す」「カテゴリーから探す」で絞り込めます。出品には「商品」「鑑定・納品」「実施サービス」の 3 つの形式があります。</p>
        <H>2. 内容を確かめる</H>
        <p>詳細ページで、内容・提供条件（発送方法、納品までの日数、実施方法など）・注意事項をご確認ください。</p>
        <H>3. 購入希望を送る</H>
        <p>会員登録（無料）のうえ、「購入希望を送る」からお申し込みください。現在は先行公開中のため、購入希望は購入の意思を伝える仮のお申し込みで、お支払いは発生しません。</p>
        <H>4. 連絡を待つ</H>
        <p>出品者からの連絡は、マイページの「メッセージ」に届きます（メールでもお知らせします）。状況はマイページの「購入希望」で確認できます。</p>
        <H>ご注意</H>
        <p>占い・祈祷・ヒーリングなどは、結果や効果を保証するものではありません。</p>
      </>
    ),
  },
  '/guide/sell': {
    title: '出品者ガイド',
    parent: GUIDE,
    body: () => (
      <>
        <p>会員登録をすると、どなたでも出品者として登録できます。出品は登録するとすぐに公開されます。</p>
        <H>出品できるもの</H>
        <ul>
          <li>商品（天然石、お守り、お香、ハンドメイド雑貨 など）</li>
          <li>鑑定・納品（占いの鑑定結果を文章や音声で届けるもの）</li>
          <li>実施サービス（ご祈祷、遠隔ヒーリングなど、実施して完了報告をするもの）</li>
        </ul>
        <H>出品の流れ</H>
        <ol>
          <li>会員登録のうえ、出品者情報を登録します。</li>
          <li>出品内容を入力して公開します。</li>
          <li>運営は公開後に内容を確認します。出品ガイドラインに反する出品は公開を停止し、理由を通知とメールでお知らせします。</li>
          <li>購入希望が届いたら、承諾または辞退を選び、メッセージでやり取りします。</li>
        </ol>
        <H>海外のお客様にも届きます</H>
        <p>鑑定・祈祷・ヒーリングなどのサービスは、日本語のほか 10 言語のページにも掲載され、海外からも購入希望を受け取れます。出品者が日本語で書いた文章は、翻訳が済むまで日本語で表示されます。商品（物販）は日本語のページだけに掲載します。</p>
        <H>公開後の変更</H>
        <p>内容はいつでも変更でき、すぐに反映されます。</p>
        <H>出品数の上限</H>
        <p>出品できる件数と、1 日に新しく出品できる件数には上限があります。同じ内容の出品を大量に登録することはできません。</p>
        <H>手数料</H>
        <p>販売手数料は、成約金額の 15% を予定しています。決済機能の公開までは手数料は発生しません。</p>
        <p>
          <a class="btn btn--primary" href="/seller/start">
            出品をはじめる
          </a>
        </p>
      </>
    ),
  },
  '/safety': {
    title: '安全・安心への取り組み',
    parent: GUIDE,
    body: () => (
      <>
        <H>出品の確認と公開停止</H>
        <p>効果を保証する表現、不安をあおる表現、医療行為と誤解される表現は掲載できません。運営は公開された出品を確認し、出品ガイドラインに反するものは公開を停止します。</p>
        <H>通報</H>
        <p>気になる出品は、詳細ページの「この出品を通報する」からお知らせください。内容を確認し、必要に応じて公開を停止します。</p>
        <H>評価・実績の表示について</H>
        <p>運営が確認していない情報を「認証済み」「実績」として表示しません。レビュー機能は、公開するまで評価を表示しません。</p>
        <H>メッセージの確認と利用停止</H>
        <p>トラブルの防止と通報への対応のため、運営が会員どうしのメッセージの内容を確認することがあります。規約やガイドラインに反する行為があった場合は、出品の公開停止やアカウントの利用停止を行います。</p>
        <H>運営が代行する出品について</H>
        <p>一部の出品者は、運営が出品とご連絡を代行しています。購入希望をいただいた場合は、運営がご連絡します。</p>
        <H>お困りのときは</H>
        <p>
          <a href="/contact">お問い合わせ</a>からご連絡ください。
        </p>
      </>
    ),
  },
  '/faq': {
    title: 'よくある質問',
    parent: GUIDE,
    description: 'まほろばのよくある質問。サービスの内容、探し方と申し込み、お支払い（現在は発生しません）、安全への取り組み、出品の方法と手数料などにお答えします。',
    body: () => (
      <>
        {FAQ.map((g) => (
          <>
            <H>{g.title}</H>
            <dl class="faq">
              {g.items.map((x) => (
                <>
                  <dt>{x.q}</dt>
                  <dd>
                    <Linked text={x.a} />
                  </dd>
                </>
              ))}
            </dl>
          </>
        ))}
      </>
    ),
    jsonLd: () => [
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: FAQ.flatMap((g) => g.items).map((x) => ({ '@type': 'Question', name: x.q, acceptedAnswer: { '@type': 'Answer', text: faqPlain(x.a) } })),
      },
    ],
  },
  '/guidelines': {
    title: '出品ガイドライン',
    body: () => (
      <>
        <H>出品できないもの</H>
        <ul>
          <li>法令に違反するもの、第三者の権利を侵害するもの</li>
          <li>医薬品・医療機器にあたるもの、医療行為にあたるもの</li>
          <li>生き物、危険物、盗品や偽造品</li>
          <li>産地や素材を偽ったもの（天然石の表記など）</li>
          <li>手元にない商品、中身が分からない詰め合わせ</li>
          <li>神社やお寺で受けたお守り・お札などの転売</li>
          <li>他人に害を与えることを目的とするもの（呪い・縁切りの代行など）</li>
        </ul>
        <H>鑑定・相談でお受けできない内容</H>
        <ul>
          <li>人やペットの生死に関わること</li>
          <li>病気の診断や治療に関わること</li>
          <li>試験の合否、ギャンブル・投資の結果の予想</li>
        </ul>
        <H>使えない表現</H>
        <ul>
          <li>「必ず叶う」「100% 当たる」など、結果や効果を保証する表現</li>
          <li>「このままでは不幸になる」など、不安をあおって購入を促す表現</li>
          <li>病気が治る、収入が増えるなど、医療・金銭の結果をうたう表現</li>
          <li>確認できない実績・資格・受賞歴</li>
        </ul>
        <H>取引について</H>
        <ul>
          <li>サイト外での取引や、LINE・SNS・メールなど外部の連絡先への誘導は禁止です。</li>
          <li>サイト内のメッセージで、ほかの出品を案内することはできます。</li>
          <li>不安をあおる勧誘、断られたあとの繰り返しの勧誘、購入の強要は禁止です。</li>
        </ul>
        <H>違反があった場合</H>
        <p>出品の差し戻し・公開停止、アカウントの利用停止を行うことがあります。</p>
      </>
    ),
  },
  '/company': {
    title: '運営会社',
    body: () => (
      <>
        <dl class="spec">
          <dt>運営</dt>
          <dd>{COMPANY}</dd>
          <dt>サービス名</dt>
          <dd>まほろば（mahoroba.page）</dd>
          <dt>代表者</dt>
          <dd>{COMPANY_REP}</dd>
          <dt>所在地</dt>
          <dd>{COMPANY_ADDRESS}</dd>
          <dt>お問い合わせ</dt>
          <dd>
            <a href="/contact">お問い合わせフォーム</a>、またはメール（{COMPANY_EMAIL}）
          </dd>
        </dl>
      </>
    ),
  },
  '/terms': {
    title: '利用規約',
    body: () => (
      <>
        <Pending />
        <p>本規約は、{COMPANY}（以下「運営」）が提供する「まほろば」（以下「本サービス」）の利用条件を定めるものです。</p>
        <H>1. 本サービスの内容</H>
        <p>本サービスは、出品者と購入を希望する方が出会う場を提供するものです。現在は先行公開中で、決済機能はありません。</p>
        <H>2. 会員登録</H>
        <p>登録する情報は正確なものを入力してください。アカウントの管理は会員ご自身の責任で行ってください。</p>
        <H>3. 禁止事項</H>
        <p>法令違反、虚偽の登録、他の利用者への迷惑行為、出品ガイドラインに反する出品、サイト外取引への誘導を禁止します。</p>
        <H>4. 出品の確認と公開停止</H>
        <p>運営は、公開された出品内容を確認し、必要と判断した場合に、出品の公開停止、新しい出品の制限、出品者としての利用停止を行うことができます。</p>
        <H>5. 免責</H>
        <p>占い・祈祷・ヒーリングなどの結果や効果について、運営は保証しません。</p>
        <H>6. 規約の変更</H>
        <p>運営は、必要に応じて本規約を変更できます。変更後の内容は本ページに掲載します。</p>
      </>
    ),
  },
  '/privacy': {
    title: 'プライバシーポリシー',
    body: () => (
      <>
        <Pending />
        <H>取得する情報</H>
        <p>メールアドレス、表示名、出品者プロフィール、購入希望・メッセージ・お問い合わせの内容、アクセスに関する情報（IP アドレスなど）。メッセージの内容は、トラブルの防止と通報への対応のために運営が確認することがあります。</p>
        <H>利用目的</H>
        <ul>
          <li>本サービスの提供と本人確認</li>
          <li>購入希望・お問い合わせへの連絡</li>
          <li>不正利用の防止</li>
        </ul>
        <H>第三者への提供</H>
        <p>法令に基づく場合を除き、同意なく第三者に提供しません。購入希望の内容は、対応のために出品者へ共有します。</p>
        <H>外部サービス</H>
        <p>不正なアクセスを防ぐために Cloudflare Turnstile を、メールの送信に Amazon SES を利用しています。</p>
        <H>アクセス解析</H>
        <p>
          サイトの利用状況を知るために、Google アナリティクス（Google タグ マネージャー経由）を利用しています。Cookie などを使って閲覧の情報を集めますが、個人を特定する情報は含みません。集めた情報は Google の<a href="https://policies.google.com/privacy" target="_blank" rel="noopener">プライバシーポリシー</a>に沿って管理されます。ブラウザーの設定や Google が提供する<a href="https://tools.google.com/dlpage/gaoptout" target="_blank" rel="noopener">オプトアウト アドオン</a>で、収集を止めることができます。
        </p>
        <H>お問い合わせ</H>
        <p>
          開示・訂正・削除のご依頼は<a href="/contact">お問い合わせ</a>からご連絡ください。
        </p>
      </>
    ),
  },
  '/commercial': {
    title: '特定商取引法に関する表示',
    body: () => (
      <>
        <p class="note">お支払い・返品にかかわる項目は、決済機能の公開までに確定したものを掲載します。</p>
        <dl class="spec">
          <dt>販売事業者</dt>
          <dd>{COMPANY}</dd>
          <dt>代表者</dt>
          <dd>{COMPANY_REP}</dd>
          <dt>所在地</dt>
          <dd>{COMPANY_ADDRESS}</dd>
          <dt>電話番号</dt>
          <dd>{TEL_NOTE}</dd>
          <dt>お問い合わせ</dt>
          <dd>
            <a href="/contact">お問い合わせフォーム</a>、またはメール（{COMPANY_EMAIL}）
          </dd>
          <dt>販売価格</dt>
          <dd>各商品・サービスのページに表示</dd>
          <dt>支払方法・時期</dt>
          <dd>現在は決済機能がなく、お支払いは発生しません</dd>
          <dt>引き渡し時期</dt>
          <dd>各商品・サービスのページに表示</dd>
          <dt>返品・キャンセル</dt>
          <dd>決済機能の公開までに掲載します</dd>
        </dl>
      </>
    ),
  },
};

export const StaticPage: FC<{ conf: Cfg; path: string }> = ({ conf, path }) => {
  const p = PAGES[path];
  return (
    <SiteLayout conf={conf} title={p.title} description={p.description} path={path} md jsonLd={p.jsonLd?.(conf)}>
      <Breadcrumbs items={[...(p.parent ? [p.parent] : []), { label: p.title }]} />
      <PageHead title={p.title} lead={p.lead} />
      <div class="container">
        <div class="doc">{p.body()}</div>
      </div>
    </SiteLayout>
  );
};
