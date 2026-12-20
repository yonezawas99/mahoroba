// Worker のバインディング・環境変数・コンテキスト変数の型定義と、既定値付きの設定読み出し

import type { Lang } from './lib/i18n';

export type Bindings = {
  DB: D1Database;
  IMAGES: R2Bucket;
  ASSETS: Fetcher;

  // 変数（Cloudflare ダッシュボードで登録。wrangler.jsonc には書かない。未設定なら cfg() の既定値）
  SITE_URL?: string;
  SITE_NAME?: string;
  IMAGE_BASE_URL?: string;
  /** '1' にすると検索エンジンへの掲載を許可する（公開開始時に設定。既定は noindex） */
  SITE_INDEXABLE?: string;
  TURNSTILE_SITE_KEY?: string;
  AWS_SES_REGION?: string;
  MAIL_FROM?: string;
  /** Google タグ マネージャーのコンテナ ID。'off' で読み込まない */
  GTM_ID?: string;
  /** IndexNow のキー（公開値・32 桁の 16 進数。未設定なら src/lib/indexnow.ts の既定値） */
  INDEXNOW_KEY?: string;

  /** 表示中の言語。src/index.ts が /en/… などの URL のときだけ入れる（環境変数ではない） */
  LANG?: Lang;

  // シークレット
  TURNSTILE_SECRET_KEY?: string;
  AWS_SES_ACCESS_KEY_ID?: string;
  AWS_SES_SECRET_ACCESS_KEY?: string;
};

export type AdminUser = {
  id: number;
  username: string;
  email: string;
  display_name: string;
  is_active: number;
  must_change_password: number;
  last_login_at: string | null;
};

export type AdminSession = {
  id: string;
  user_id: number;
  csrf_token: string;
  expires_at: string;
};

export type Variables = {
  user: AdminUser;
  session: AdminSession;
};

export type AppEnv = { Bindings: Bindings; Variables: Variables };

const trimSlash = (s: string) => s.replace(/\/+$/, '');

/** 環境変数を既定値付きで読む */
export function cfg(env: Bindings) {
  const lang: Lang | '' = env.LANG || '';
  return {
    /** 表示中の言語（'' = 日本語）と、URL の先頭に付ける部分 */
    lang,
    prefix: lang ? `/${lang}` : '',
    siteUrl: trimSlash(env.SITE_URL || 'https://mahoroba.page'),
    siteName: env.SITE_NAME || 'まほろば',
    imageBaseUrl: trimSlash(env.IMAGE_BASE_URL || 'https://img.mahoroba.page'),
    indexable: env.SITE_INDEXABLE === '1',
    turnstileSiteKey: env.TURNSTILE_SITE_KEY || '',
    sesRegion: env.AWS_SES_REGION || 'ap-northeast-1',
    gtmId: env.GTM_ID === 'off' ? '' : (env.GTM_ID || 'GTM-PH79GDC5').trim(),
    mailFrom: (env.MAIL_FROM || 'まほろば <no-reply@mahoroba.page>').trim(),
  };
}
export type Cfg = ReturnType<typeof cfg>;
