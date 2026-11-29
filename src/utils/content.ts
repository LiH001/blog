import { getCollection, type CollectionEntry } from 'astro:content';

export type BlogPost = CollectionEntry<'blog'>;

export async function getPublishedPosts() {
  const posts = await getCollection('blog', ({ data }) => !data.draft);

  return posts.sort(
    (a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf()
  );
}

export function formatDate(date: Date) {
  return new Intl.DateTimeFormat('zh-CN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  }).format(date);
}

export function postToSlug(post: BlogPost) {
  return post.id.replace(/\.(md|mdx)$/, '');
}

export function tagToSlug(tag: string) {
  return tag.trim().toLowerCase().replace(/\s+/g, '-');
}

export function getAllTags(posts: BlogPost[]) {
  const tagMap = new Map<string, { name: string; count: number; slug: string }>();

  for (const post of posts) {
    for (const tag of post.data.tags) {
      const slug = tagToSlug(tag);
      const current = tagMap.get(slug);
      tagMap.set(slug, {
        name: current?.name ?? tag,
        count: (current?.count ?? 0) + 1,
        slug
      });
    }
  }

  return [...tagMap.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

export function groupPostsByYear(posts: BlogPost[]) {
  const groups = new Map<number, BlogPost[]>();
  for (const post of posts) {
    const year = post.data.pubDate.getFullYear();
    const list = groups.get(year) ?? [];
    list.push(post);
    groups.set(year, list);
  }
  return [...groups.entries()]
    .sort((a, b) => b[0] - a[0])
    .map(([year, items]) => ({ year, posts: items }));
}

export function estimateReadingMinutes(post: BlogPost) {
  if (post.data.redirectUrl) return null;
  const body = post.body ?? '';
  const cjkChars = (body.match(/[\u4e00-\u9fff]/g) ?? []).length;
  const latinWords = body
    .replace(/[\u4e00-\u9fff]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  const minutes = Math.max(1, Math.ceil(cjkChars / 320 + latinWords / 200));
  return minutes;
}

/**
 * Deterministic muted pastel pill palette inspired by hugo-theme-stack's color-from-str.
 */
export function colorFromString(str: string) {
  let hash = 2166136261;
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const hue = Math.abs(hash) % 360;
  return {
    background: `hsl(${hue}, 55%, 86%)`,
    color: `hsl(${hue}, 55%, 18%)`
  };
}
