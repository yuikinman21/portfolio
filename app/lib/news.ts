/**
 * NEWS ボックス用に、Zenn / Qiita / note の投稿を取得して共通の形にそろえる。
 *
 * - Zenn と note は公開 RSS、Qiita は公開 API v2（認証なし: 60 回/時/IP）を使う。
 * - どれか 1 つが落ちても他は返したいので、配信元ごとに失敗を握りつぶして
 *   `failed` に名前だけ残す。
 * - 外部のデータは信用しない。リンクは各配信元のドメインの https だけを通し、
 *   タイトルはプレーンテキストとして扱う（HTML として描画しない）。
 */

export type NewsSource = 'zenn' | 'qiita' | 'note';

export type NewsItem = {
  source: NewsSource;
  title: string;
  url: string;
  /** ISO 8601 */
  publishedAt: string;
  thumbnail?: string;
};

export type NewsFeed = {
  items: NewsItem[];
  /** 取得に失敗した配信元 */
  failed: NewsSource[];
};

/** 表示するのは自分の投稿だけなので固定する（任意のユーザーを受け付けない） */
const USER = 'yuikinman21';
export const NEWS_REVALIDATE_SEC = 3600;
const TIMEOUT_MS = 8000;
const USER_AGENT = 'portfolio-news-feed';

/** 配信元ごとに、リンクとして受け付けるホスト */
const ALLOWED_HOSTS: Record<NewsSource, string[]> = {
  zenn: ['zenn.dev'],
  qiita: ['qiita.com'],
  note: ['note.com'],
};

/** サムネイルとして受け付けるホスト（CSP の img-src は https: 全般を許可している） */
const ALLOWED_IMAGE_HOSTS = ['res.cloudinary.com', 'assets.st-note.com', 'static.zenn.studio'];

function safeUrl(raw: string | undefined, hosts: string[]): string | undefined {
  if (!raw) return undefined;
  try {
    const u = new URL(raw.trim());
    if (u.protocol !== 'https:') return undefined;
    if (!hosts.some((h) => u.hostname === h || u.hostname.endsWith(`.${h}`))) return undefined;
    return u.toString();
  } catch {
    return undefined;
  }
}

function toIso(raw: string | undefined): string | undefined {
  if (!raw) return undefined;
  const t = Date.parse(raw.trim());
  return Number.isNaN(t) ? undefined : new Date(t).toISOString();
}

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };

/** RSS の 1 要素の中身を取り出す。CDATA と基本的な文字参照を解く。 */
function decodeText(raw: string): string {
  const cdata = raw.match(/^\s*<!\[CDATA\[([\s\S]*?)\]\]>\s*$/);
  const text = cdata ? cdata[1] : raw;
  return text
    .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e: string) => {
      if (e[0] === '#') {
        const code = e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
        return Number.isFinite(code) ? String.fromCodePoint(code) : m;
      }
      return ENTITIES[e.toLowerCase()] ?? m;
    })
    .trim();
}

function tag(block: string, name: string): string | undefined {
  // 名前空間付きのタグ（media:thumbnail など）もそのまま渡せるよう、名前をエスケープする
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const m = block.match(new RegExp(`<${escaped}(?:\\s[^>]*)?>([\\s\\S]*?)</${escaped}>`));
  return m ? decodeText(m[1]) : undefined;
}

/** RSS 2.0 の <item> を NewsItem にする。依存を増やさないため正規表現で読む。 */
function parseRss(xml: string, source: NewsSource, thumbnailOf: (item: string) => string | undefined): NewsItem[] {
  const items: NewsItem[] = [];
  for (const [, block] of xml.matchAll(/<item>([\s\S]*?)<\/item>/g)) {
    const title = tag(block, 'title');
    const url = safeUrl(tag(block, 'link'), ALLOWED_HOSTS[source]);
    const publishedAt = toIso(tag(block, 'pubDate'));
    if (!title || !url || !publishedAt) continue;
    items.push({ source, title, url, publishedAt, thumbnail: safeUrl(thumbnailOf(block), ALLOWED_IMAGE_HOSTS) });
  }
  return items;
}

async function get(url: string, accept: string): Promise<Response> {
  const res = await fetch(url, {
    headers: { Accept: accept, 'User-Agent': USER_AGENT },
    signal: AbortSignal.timeout(TIMEOUT_MS),
    next: { revalidate: NEWS_REVALIDATE_SEC },
  });
  if (!res.ok) throw new Error(`${url} responded ${res.status}`);
  return res;
}

async function fetchZenn(): Promise<NewsItem[]> {
  const xml = await (await get(`https://zenn.dev/${USER}/feed`, 'application/rss+xml')).text();
  // Zenn は OGP 画像を <enclosure url="..."> で配っている
  return parseRss(xml, 'zenn', (item) => decodeText(item.match(/<enclosure\s[^>]*url="([^"]+)"/)?.[1] ?? ''));
}

async function fetchNote(): Promise<NewsItem[]> {
  const xml = await (await get(`https://note.com/${USER}/rss`, 'application/rss+xml')).text();
  return parseRss(xml, 'note', (item) => tag(item, 'media:thumbnail'));
}

async function fetchQiita(): Promise<NewsItem[]> {
  const json: unknown = await (await get(`https://qiita.com/api/v2/users/${USER}/items?per_page=20`, 'application/json')).json();
  if (!Array.isArray(json)) throw new Error('Qiita returned a non-array');
  const items: NewsItem[] = [];
  for (const raw of json as Array<Record<string, unknown>>) {
    const title = typeof raw.title === 'string' ? raw.title.trim() : undefined;
    const url = safeUrl(typeof raw.url === 'string' ? raw.url : undefined, ALLOWED_HOSTS.qiita);
    const publishedAt = toIso(typeof raw.created_at === 'string' ? raw.created_at : undefined);
    if (!title || !url || !publishedAt) continue;
    items.push({ source: 'qiita', title, url, publishedAt });
  }
  return items;
}

const FETCHERS: Record<NewsSource, () => Promise<NewsItem[]>> = {
  zenn: fetchZenn,
  qiita: fetchQiita,
  note: fetchNote,
};

/** 全配信元から取得し、新しい順に並べて返す。 */
export async function fetchNews(): Promise<NewsFeed> {
  const sources = Object.keys(FETCHERS) as NewsSource[];
  const results = await Promise.allSettled(sources.map((s) => FETCHERS[s]()));
  const items: NewsItem[] = [];
  const failed: NewsSource[] = [];
  results.forEach((r, i) => {
    if (r.status === 'fulfilled') items.push(...r.value);
    else {
      failed.push(sources[i]);
      console.error(`[news] failed to load ${sources[i]}`, r.reason);
    }
  });
  items.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  return { items, failed };
}
