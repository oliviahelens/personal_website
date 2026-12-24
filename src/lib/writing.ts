import saved from '../data/writing.json';

// The newest essays, read from the Substack feed on each build (the site
// rebuilds daily). If the feed can't be reached, the last ones saved in
// src/data/writing.json stand in, so the home page is never missing its list.
const FEED = 'https://writing.oliviahelens.com/feed';

export interface Post {
  title: string;
  link: string;
  date: string; // as the feed gives it
}

const field = (item: string, tag: string) =>
  (item.match(new RegExp(`<${tag}>(?:<!\\[CDATA\\[)?([\\s\\S]*?)(?:\\]\\]>)?</${tag}>`))?.[1] ?? '').trim();

export async function recentPosts(count: number): Promise<Post[]> {
  let posts: Post[] = [];
  try {
    const res = await fetch(FEED, { signal: AbortSignal.timeout(10_000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    posts = (await res.text())
      .split('<item>')
      .slice(1)
      .map((item) => ({ title: field(item, 'title'), link: field(item, 'link'), date: field(item, 'pubDate') }))
      .filter((p) => p.title && p.link.startsWith('https://') && !Number.isNaN(Date.parse(p.date)));
    if (!posts.length) throw new Error('no posts in it');
  } catch (e) {
    console.warn(`[writing] feed not read, using the saved list: ${e}`);
    posts = saved;
  }
  return posts.sort((a, b) => Date.parse(b.date) - Date.parse(a.date)).slice(0, count);
}

export const month = (p: Post) =>
  new Date(p.date).toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'America/New_York' });
