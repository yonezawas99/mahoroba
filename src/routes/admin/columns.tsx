// コラムの管理: 記事と書いた人（docs/コラム設計.md 6 章）
import { Hono } from 'hono';
import type { AppEnv } from '../../env';
import { cfg } from '../../env';
import { ADMIN_BASE } from '../../lib/auth';
import type { ColumnCategory, ColumnKind, ColumnStatus } from '../../lib/column';
import { COLUMN_CATEGORIES, COLUMN_KINDS, COLUMN_STATUSES, countChars, loadColumn, parseFaq } from '../../lib/column';
import { imageUrl } from '../../lib/market';
import { logAdmin } from '../../lib/notify';
import { nowIso } from '../../lib/util';
import { Badge, Csrf, PostButton, Row, Tabs, Thumb, dateJst } from '../../views/admin';
import { ColumnArticlePage } from '../../views/site/column';
import { columnExtras, purgeColumnPages } from '../site';
import type { Body, C } from './common';
import { adminPage, back, flag, int, slugOk, str, uploadIfAny } from './common';

export const columns = new Hono<AppEnv>();

const MAX_BODY = 60000;

// ============================================================
// 書いた人
// ============================================================
type AuthorRow = { id: number; slug: string; name: string; reading: string; title: string; bio: string; avatar_key: string | null };
type AuthorValues = Omit<AuthorRow, 'id'>;
const AUTHOR_BLANK: AuthorValues = { slug: '', name: '', reading: '', title: '', bio: '', avatar_key: null };

const allAuthors = async (db: D1Database) => (await db.prepare('SELECT a.*, (SELECT COUNT(*) FROM columns c WHERE c.author_id = a.id OR c.reviewer_id = a.id) AS column_count FROM column_authors a ORDER BY a.id').all<AuthorRow & { column_count: number }>()).results;

const AuthorForm = (c: C, action: string, v: AuthorValues, submit: string) => (
  <form method="post" action={`${ADMIN_BASE}${action}`} enctype="multipart/form-data" class="form panel">
    <Csrf token={c.get('session').csrf_token} />
    <Row label="名前" required>
      <input type="text" name="name" value={v.name} maxlength={40} required />
    </Row>
    <Row label="読みがな">
      <input type="text" name="reading" value={v.reading} maxlength={40} />
    </Row>
    <Row label="スラッグ" required hint="URL に使う半角英小文字・数字・ハイフン（例: saeki-yuma）">
      <input type="text" name="slug" value={v.slug} maxlength={60} required pattern="[a-z0-9]+(-[a-z0-9]+)*" />
    </Row>
    <Row label="肩書き" hint="事実として確認できる内容だけを書きます。">
      <input type="text" name="title" value={v.title} maxlength={60} class="input--wide" />
    </Row>
    <Row label="紹介文" hint="空行で段落を分けます。">
      <textarea name="bio" rows={7} maxlength={1000}>
        {v.bio}
      </textarea>
    </Row>
    <Row label="写真・似顔絵">
      {imageUrl(cfg(c.env), v.avatar_key) && <img class="preview" src={imageUrl(cfg(c.env), v.avatar_key)!} alt="" />}
      <input type="file" name="image" accept="image/jpeg,image/png,image/gif,image/webp" />
    </Row>
    <div class="form__actions">
      <button type="submit" class="btn btn--primary">
        {submit}
      </button>
    </div>
  </form>
);

const authorsPage = async (c: C, v: AuthorValues = AUTHOR_BLANK, errors?: string[]) => {
  const rows = await allAuthors(c.env.DB);
  const conf = cfg(c.env);
  const csrf = c.get('session').csrf_token;
  return adminPage(
    c,
    'コラムを書く人',
    <div class="split">
      <div class="split__form">
        <h2 class="split__title">書く人を追加</h2>
        {AuthorForm(c, '/columns/authors', v, '追加する')}
      </div>
      <div class="split__list">
        <table class="table table--list">
          <thead>
            <tr>
              <th class="col-thumb"></th>
              <th>名前</th>
              <th>肩書き</th>
              <th class="col-num">記事数</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr>
                <td class="col-thumb">
                  <Thumb src={imageUrl(conf, r.avatar_key)} />
                </td>
                <td class="col-title">
                  <a class="row-title" href={`${ADMIN_BASE}/columns/authors/${r.id}`}>
                    {r.name}
                  </a>
                  <div class="row-actions">
                    <a href={`${ADMIN_BASE}/columns/authors/${r.id}`}>編集</a>
                    <a href={`/column/authors/${r.slug}`} target="_blank" rel="noopener">
                      表示
                    </a>
                    <PostButton action={`/columns/authors/${r.id}/delete`} csrf={csrf} label="削除" kind="link-danger" confirm={`「${r.name}」を削除します。よろしいですか？`} />
                  </div>
                </td>
                <td data-label="肩書き">{r.title}</td>
                <td class="col-num" data-label="記事数">
                  {r.column_count}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>,
    { errors, status: errors ? 400 : 200 }
  );
};

async function readAuthor(c: C, b: Body, current: AuthorRow | null): Promise<{ v: AuthorValues; errors: string[] }> {
  const errors: string[] = [];
  const v: AuthorValues = { slug: str(b, 'slug', 60).toLowerCase(), name: str(b, 'name', 40), reading: str(b, 'reading', 40), title: str(b, 'title', 60), bio: str(b, 'bio', 1000), avatar_key: current?.avatar_key ?? null };
  if (!v.name) errors.push('名前を入力してください');
  if (!slugOk(v.slug)) errors.push('スラッグは半角英小文字・数字・ハイフンで入力してください');
  if (await c.env.DB.prepare('SELECT 1 AS x FROM column_authors WHERE slug = ? AND id <> ?').bind(v.slug, current?.id ?? 0).first()) errors.push('このスラッグは既に使われています');
  if (!errors.length) {
    const key = await uploadIfAny(c, b, 'image', errors);
    if (key) v.avatar_key = key;
  }
  return { v, errors };
}

const findAuthor = (db: D1Database, id: number) => db.prepare('SELECT * FROM column_authors WHERE id = ?').bind(id).first<AuthorRow>();
/** 書いた人が変わると、その人の記事ページの表示も変わるのでまとめて消す */
const authorColumnSlugs = async (db: D1Database, id: number) => (await db.prepare('SELECT slug FROM columns WHERE author_id = ? OR reviewer_id = ? LIMIT 200').bind(id, id).all<{ slug: string }>()).results.map((x) => x.slug);

columns.get('/authors', (c) => authorsPage(c));

columns.post('/authors', async (c) => {
  const { v, errors } = await readAuthor(c, (await c.req.parseBody()) as Body, null);
  if (errors.length) return authorsPage(c, v, errors);
  await c.env.DB.prepare('INSERT INTO column_authors (slug, name, reading, title, bio, avatar_key) VALUES (?, ?, ?, ?, ?, ?)').bind(v.slug, v.name, v.reading, v.title, v.bio, v.avatar_key).run();
  return back(c, '/columns/authors', 'created');
});

columns.get('/authors/:id{[0-9]+}', async (c) => {
  const row = await findAuthor(c.env.DB, Number(c.req.param('id')));
  return row ? adminPage(c, '書く人を編集', AuthorForm(c, `/columns/authors/${row.id}`, row, '更新する')) : back(c, '/columns/authors', 'notfound');
});

columns.post('/authors/:id{[0-9]+}', async (c) => {
  const row = await findAuthor(c.env.DB, Number(c.req.param('id')));
  if (!row) return back(c, '/columns/authors', 'notfound');
  const { v, errors } = await readAuthor(c, (await c.req.parseBody()) as Body, row);
  if (errors.length) return adminPage(c, '書く人を編集', AuthorForm(c, `/columns/authors/${row.id}`, v, '更新する'), { errors, status: 400 });
  await c.env.DB.prepare('UPDATE column_authors SET slug = ?, name = ?, reading = ?, title = ?, bio = ?, avatar_key = ?, updated_at = ? WHERE id = ?').bind(v.slug, v.name, v.reading, v.title, v.bio, v.avatar_key, nowIso(), row.id).run();
  purgeColumnPages(c, await authorColumnSlugs(c.env.DB, row.id), [row.slug, v.slug]);
  return back(c, '/columns/authors', 'saved');
});

columns.post('/authors/:id{[0-9]+}/delete', async (c) => {
  const id = Number(c.req.param('id'));
  const row = await findAuthor(c.env.DB, id);
  if (!row) return back(c, '/columns/authors', 'notfound');
  if (await c.env.DB.prepare('SELECT 1 AS x FROM columns WHERE author_id = ? OR reviewer_id = ? LIMIT 1').bind(id, id).first()) return back(c, '/columns/authors', 'inuse');
  await c.env.DB.prepare('DELETE FROM column_authors WHERE id = ?').bind(id).run();
  purgeColumnPages(c, [], [row.slug]);
  return back(c, '/columns/authors', 'deleted');
});

// ============================================================
// 記事
// ============================================================
type Col = {
  id: number;
  slug: string;
  title: string;
  description: string;
  category: ColumnCategory;
  kind: ColumnKind;
  cover_key: string | null;
  cover_alt: string;
  lead: string;
  body_md: string;
  faq: string;
  author_id: number;
  reviewer_id: number | null;
  status: ColumnStatus;
  published_at: string | null;
  modified_at: string | null;
  updated_at: string;
};
type ColValues = Omit<Col, 'id' | 'published_at' | 'modified_at' | 'updated_at'>;
const COL_BLANK: ColValues = { slug: '', title: '', description: '', category: 'stone', kind: 'single', cover_key: null, cover_alt: '', lead: '', body_md: '', faq: '', author_id: 0, reviewer_id: null, status: 'draft' };

const STATUS_BADGE: Record<ColumnStatus, string> = { draft: 'draft', published: 'published', private: 'pending' };

columns.get('/', async (c) => {
  const status = c.req.query('status') || '';
  const filter = status in COLUMN_STATUSES ? (status as ColumnStatus) : null;
  const db = c.env.DB;
  const [rows, counts] = await Promise.all([
    db
      .prepare(
        `SELECT c.id, c.slug, c.title, c.category, c.kind, c.status, c.cover_key, c.published_at, c.updated_at, LENGTH(c.body_md) AS size, a.name AS author_name
           FROM columns c JOIN column_authors a ON a.id = c.author_id WHERE (? = '' OR c.status = ?) ORDER BY c.updated_at DESC LIMIT 200`
      )
      .bind(filter ?? '', filter ?? '')
      .all<Pick<Col, 'id' | 'slug' | 'title' | 'category' | 'kind' | 'status' | 'cover_key' | 'published_at' | 'updated_at'> & { size: number; author_name: string }>(),
    db.prepare('SELECT status, COUNT(*) AS n FROM columns GROUP BY status').all<{ status: ColumnStatus; n: number }>(),
  ]);
  const n = (s: ColumnStatus) => counts.results.find((x) => x.status === s)?.n ?? 0;
  const conf = cfg(c.env);
  const csrf = c.get('session').csrf_token;
  return adminPage(
    c,
    'コラム',
    <>
      <Tabs
        items={[
          { href: '/columns', label: 'すべて', count: counts.results.reduce((a, x) => a + x.n, 0), current: !filter },
          ...(Object.keys(COLUMN_STATUSES) as ColumnStatus[]).map((s) => ({ href: `/columns?status=${s}`, label: COLUMN_STATUSES[s], count: n(s), current: filter === s })),
        ]}
      />
      {rows.results.length ? (
        <table class="table table--list">
          <thead>
            <tr>
              <th class="col-thumb"></th>
              <th>タイトル</th>
              <th>分野</th>
              <th>書いた人</th>
              <th>公開日</th>
              <th>最後の保存</th>
            </tr>
          </thead>
          <tbody>
            {rows.results.map((r) => (
              <tr>
                <td class="col-thumb">
                  <Thumb src={imageUrl(conf, r.cover_key)} />
                </td>
                <td class="col-title">
                  <a class="row-title" href={`${ADMIN_BASE}/columns/${r.id}`}>
                    {r.title}
                  </a>
                  <Badge kind={STATUS_BADGE[r.status]}>{COLUMN_STATUSES[r.status]}</Badge>
                  <div class="row-actions">
                    <a href={`${ADMIN_BASE}/columns/${r.id}`}>編集</a>
                    <a href={`${ADMIN_BASE}/columns/${r.id}/preview`} target="_blank" rel="noopener">
                      プレビュー
                    </a>
                    {r.status === 'published' && (
                      <a href={`/column/${r.slug}`} target="_blank" rel="noopener">
                        表示
                      </a>
                    )}
                    <PostButton action={`/columns/${r.id}/delete`} csrf={csrf} label="削除" kind="link-danger" confirm={`「${r.title}」を削除します。元に戻せません。よろしいですか？`} />
                  </div>
                </td>
                <td data-label="分野">
                  {COLUMN_CATEGORIES[r.category]}（{COLUMN_KINDS[r.kind]}）
                </td>
                <td data-label="書いた人">{r.author_name}</td>
                <td data-label="公開日">{dateJst(r.published_at)}</td>
                <td data-label="最後の保存">{dateJst(r.updated_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p class="empty">記事はまだありません。</p>
      )}
    </>,
    { action: { href: '/columns/new', label: '記事を追加' } }
  );
});

const HOWTO = `## 見出し　/　### 小見出し
**太字**　/　[文字](https://… または /categories/stone)
- 箇条書き　/　1. 番号つきの手順
| 列 1 | 列 2 |（2 行目に |---|---| を書くと表になります）
![画像の説明文](画像の URL "キャプション")
:::note 見出し　〜　:::（補足の枠）　:::warn（注意の枠）　:::point（要点の枠）
> 引用`;

const columnForm = async (c: C, title: string, action: string, v: ColValues, row: Col | null, errors?: string[]) => {
  const conf = cfg(c.env);
  const authors = (await c.env.DB.prepare('SELECT id, name FROM column_authors ORDER BY id').all<{ id: number; name: string }>()).results;
  const chars = countChars(v.body_md);
  const images = (v.body_md.match(/^!\[/gm) || []).length;
  return adminPage(
    c,
    title,
    <form method="post" action={`${ADMIN_BASE}${action}`} enctype="multipart/form-data" class="form panel">
      <Csrf token={c.get('session').csrf_token} />
      <Row label="タイトル" required hint="32 字前後。調べている言葉を前半に入れます。">
        <input type="text" name="title" value={v.title} maxlength={80} required class="input--wide" />
      </Row>
      <Row label="スラッグ" required hint="URL（/column/〜）に使う半角英小文字・数字・ハイフン。公開後は変えないでください。">
        <input type="text" name="slug" value={v.slug} maxlength={60} required pattern="[a-z0-9]+(-[a-z0-9]+)*" />
      </Row>
      <Row label="分野・種類" required>
        <select name="category">
          {(Object.keys(COLUMN_CATEGORIES) as ColumnCategory[]).map((k) => (
            <option value={k} selected={k === v.category}>
              {COLUMN_CATEGORIES[k]}
            </option>
          ))}
        </select>{' '}
        <select name="kind">
          {(Object.keys(COLUMN_KINDS) as ColumnKind[]).map((k) => (
            <option value={k} selected={k === v.kind}>
              {COLUMN_KINDS[k]}
            </option>
          ))}
        </select>
      </Row>
      <Row label="説明文" required hint="検索結果と一覧に出ます。120 字前後。">
        <textarea name="description" rows={3} maxlength={200} required>
          {v.description}
        </textarea>
      </Row>
      <Row label="アイキャッチ画像" hint="横長（1200×630）。共有画像にも使います。">
        {imageUrl(conf, v.cover_key) && <img class="preview" src={imageUrl(conf, v.cover_key)!} alt="" />}
        <input type="file" name="image" accept="image/jpeg,image/png,image/gif,image/webp" />
      </Row>
      <Row label="アイキャッチの説明文" hint="画像が表示されないときに読まれる文（alt）。画像があるときは必須です。">
        <input type="text" name="cover_alt" value={v.cover_alt} maxlength={120} class="input--wide" />
      </Row>
      <Row label="最初の答え" hint="記事の要点。300 字以内で結論を書きます（箇条書きも使えます）。">
        <textarea name="lead" rows={6} maxlength={1000}>
          {v.lead}
        </textarea>
      </Row>
      <Row label="本文" required hint={`いま約 ${chars.toLocaleString('ja-JP')} 字・画像 ${images} 枚。本文の画像は「メディア」でアップロードして URL を貼ります。`}>
        <textarea name="body_md" rows={30} maxlength={MAX_BODY} required class="input--code">
          {v.body_md}
        </textarea>
        <details class="hint">
          <summary>本文の書き方</summary>
          <pre>{HOWTO}</pre>
        </details>
      </Row>
      <Row label="よくある質問" hint="「Q. 」で始まる行が質問、次の「A. 」からが答えです。">
        <textarea name="faq" rows={10} maxlength={8000}>
          {v.faq}
        </textarea>
      </Row>
      <Row label="書いた人" required>
        <select name="author_id" required>
          <option value="">選んでください</option>
          {authors.map((a) => (
            <option value={a.id} selected={a.id === v.author_id}>
              {a.name}
            </option>
          ))}
        </select>
      </Row>
      <Row label="確認した人" hint="内容を確認した人がいるときだけ選びます。">
        <select name="reviewer_id">
          <option value="">なし</option>
          {authors.map((a) => (
            <option value={a.id} selected={a.id === v.reviewer_id}>
              {a.name}
            </option>
          ))}
        </select>
      </Row>
      <Row label="状態" required hint="効果の保証・不安をあおる表現が無いこと、事実に出典があることを確認してから公開します。">
        <select name="status">
          {(Object.keys(COLUMN_STATUSES) as ColumnStatus[]).map((s) => (
            <option value={s} selected={s === v.status}>
              {COLUMN_STATUSES[s]}
            </option>
          ))}
        </select>
      </Row>
      {row?.published_at && (
        <Row label="更新日" hint={`公開日: ${dateJst(row.published_at)}　更新日: ${dateJst(row.modified_at)}`}>
          <label class="check">
            <input type="checkbox" name="touch" value="1" />
            内容を直した（更新日を今日にする）
          </label>
        </Row>
      )}
      <div class="form__actions">
        <button type="submit" class="btn btn--primary">
          保存する
        </button>
        {row && (
          <a class="btn btn--outline" href={`${ADMIN_BASE}/columns/${row.id}/preview`} target="_blank" rel="noopener">
            プレビュー（保存した内容）
          </a>
        )}
      </div>
    </form>,
    { errors, status: errors ? 400 : 200 }
  );
};

async function readColumn(c: C, b: Body, current: Col | null): Promise<{ v: ColValues; errors: string[] }> {
  const errors: string[] = [];
  const category = str(b, 'category', 20);
  const kind = str(b, 'kind', 20);
  const status = str(b, 'status', 20);
  const reviewer = int(b, 'reviewer_id');
  // 本文は前後の空白を落とさず受け取る（str() は trim するので、ここでは長さだけを切る）
  const text = (k: string, max: number) => (typeof b[k] === 'string' ? (b[k] as string).replace(/\r\n?/g, '\n').slice(0, max).trim() : '');
  const v: ColValues = {
    slug: str(b, 'slug', 60).toLowerCase(),
    title: str(b, 'title', 80),
    description: str(b, 'description', 200),
    category: (category in COLUMN_CATEGORIES ? category : 'guide') as ColumnCategory,
    kind: (kind in COLUMN_KINDS ? kind : 'single') as ColumnKind,
    cover_key: current?.cover_key ?? null,
    cover_alt: str(b, 'cover_alt', 120),
    lead: text('lead', 1000),
    body_md: text('body_md', MAX_BODY),
    faq: text('faq', 8000),
    author_id: int(b, 'author_id'),
    reviewer_id: reviewer > 0 ? reviewer : null,
    status: (status in COLUMN_STATUSES ? status : 'draft') as ColumnStatus,
  };
  if (!v.title) errors.push('タイトルを入力してください');
  if (!slugOk(v.slug)) errors.push('スラッグは半角英小文字・数字・ハイフンで入力してください');
  if (['category', 'authors'].includes(v.slug)) errors.push('このスラッグは使えません');
  if (!v.description) errors.push('説明文を入力してください');
  if (!v.body_md) errors.push('本文を入力してください');
  if (v.faq && !parseFaq(v.faq).length) errors.push('よくある質問は「Q. 」と「A. 」で始まる行で書いてください');
  const db = c.env.DB;
  if (await db.prepare('SELECT 1 AS x FROM columns WHERE slug = ? AND id <> ?').bind(v.slug, current?.id ?? 0).first()) errors.push('このスラッグは既に使われています');
  if (!(await db.prepare('SELECT 1 AS x FROM column_authors WHERE id = ?').bind(v.author_id).first())) errors.push('書いた人を選んでください');
  if (v.reviewer_id !== null && !(await db.prepare('SELECT 1 AS x FROM column_authors WHERE id = ?').bind(v.reviewer_id).first())) errors.push('確認した人が正しくありません');
  if (!errors.length) {
    const key = await uploadIfAny(c, b, 'image', errors);
    if (key) v.cover_key = key;
  }
  if (v.cover_key && !v.cover_alt) errors.push('アイキャッチの説明文を入力してください');
  return { v, errors };
}

const findColumn = (db: D1Database, id: number) => db.prepare('SELECT * FROM columns WHERE id = ?').bind(id).first<Col>();
const authorSlugs = async (db: D1Database, ids: (number | null)[]) =>
  (
    await db
      .prepare('SELECT slug FROM column_authors WHERE id IN (?, ?, ?, ?)')
      .bind(...[...ids, null, null, null, null].slice(0, 4).map((x) => x ?? 0))
      .all<{ slug: string }>()
  ).results.map((x) => x.slug);

columns.get('/new', (c) => columnForm(c, '記事を追加', '/columns/new', COL_BLANK, null));

columns.post('/new', async (c) => {
  const { v, errors } = await readColumn(c, (await c.req.parseBody()) as Body, null);
  if (errors.length) return columnForm(c, '記事を追加', '/columns/new', v, null, errors);
  const now = nowIso();
  const res = await c.env.DB.prepare(
    `INSERT INTO columns (slug, title, description, category, kind, cover_key, cover_alt, lead, body_md, faq, author_id, reviewer_id, status, published_at, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  )
    .bind(v.slug, v.title, v.description, v.category, v.kind, v.cover_key, v.cover_alt, v.lead, v.body_md, v.faq, v.author_id, v.reviewer_id, v.status, v.status === 'published' ? now : null, now, now)
    .run();
  const id = Number(res.meta.last_row_id);
  await logAdmin(c, 'column.create', 'column', id, `${v.title}（${COLUMN_STATUSES[v.status]}）`);
  purgeColumnPages(c, [v.slug], await authorSlugs(c.env.DB, [v.author_id, v.reviewer_id]));
  return back(c, `/columns/${id}`, 'created');
});

columns.get('/:id{[0-9]+}', async (c) => {
  const row = await findColumn(c.env.DB, Number(c.req.param('id')));
  return row ? columnForm(c, '記事を編集', `/columns/${row.id}`, row, row) : back(c, '/columns', 'notfound');
});

columns.post('/:id{[0-9]+}', async (c) => {
  const row = await findColumn(c.env.DB, Number(c.req.param('id')));
  if (!row) return back(c, '/columns', 'notfound');
  const b = (await c.req.parseBody()) as Body;
  const { v, errors } = await readColumn(c, b, row);
  if (errors.length) return columnForm(c, '記事を編集', `/columns/${row.id}`, v, row, errors);
  const now = nowIso();
  // 公開日は最初に公開したときに決まり、あとから変わらない。更新日は「内容を直した」を選んだときだけ変える
  const publishedAt = row.published_at ?? (v.status === 'published' ? now : null);
  const modifiedAt = row.published_at && flag(b, 'touch') ? now : row.modified_at;
  await c.env.DB.prepare(
    `UPDATE columns SET slug = ?, title = ?, description = ?, category = ?, kind = ?, cover_key = ?, cover_alt = ?, lead = ?, body_md = ?, faq = ?,
            author_id = ?, reviewer_id = ?, status = ?, published_at = ?, modified_at = ?, updated_at = ? WHERE id = ?`
  )
    .bind(v.slug, v.title, v.description, v.category, v.kind, v.cover_key, v.cover_alt, v.lead, v.body_md, v.faq, v.author_id, v.reviewer_id, v.status, publishedAt, modifiedAt, now, row.id)
    .run();
  if (v.status !== row.status) await logAdmin(c, 'column.status', 'column', row.id, `${v.title}: ${COLUMN_STATUSES[row.status]} → ${COLUMN_STATUSES[v.status]}`);
  purgeColumnPages(c, [row.slug, v.slug], await authorSlugs(c.env.DB, [row.author_id, row.reviewer_id, v.author_id, v.reviewer_id]));
  return back(c, `/columns/${row.id}`, 'saved');
});

columns.post('/:id{[0-9]+}/delete', async (c) => {
  const row = await findColumn(c.env.DB, Number(c.req.param('id')));
  if (!row) return back(c, '/columns', 'notfound');
  await c.env.DB.prepare('DELETE FROM columns WHERE id = ?').bind(row.id).run();
  await logAdmin(c, 'column.delete', 'column', row.id, row.title);
  purgeColumnPages(c, [row.slug], await authorSlugs(c.env.DB, [row.author_id, row.reviewer_id]));
  return back(c, '/columns', 'deleted');
});

// 公開ページと同じ見た目で確認する（下書きも表示する。キャッシュしない）
columns.get('/:id{[0-9]+}/preview', async (c) => {
  const d = await loadColumn(c.env.DB, { id: Number(c.req.param('id')) }, false);
  if (!d) return back(c, '/columns', 'notfound');
  const x = await columnExtras(c.env.DB, d.col.category, d.col.slug);
  const node = <ColumnArticlePage conf={cfg(c.env)} d={d} listings={x.listings} related={x.related} preview />;
  c.header('Cache-Control', 'no-store');
  return c.html('<!DOCTYPE html>' + String(await node));
});
