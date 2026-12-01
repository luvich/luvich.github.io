export type SearchKind = 'article' | 'series' | 'world' | 'lab';
export type SearchEntry = {
  title: string; description: string; keywords: string; href: string;
  kind: SearchKind; lang: string; label: string;
};
export function matchesArticleLanguage(kind:string|undefined, lang:string|undefined, filter:string):boolean {
  return filter==='all'||kind!=='article'||(lang||'vi').toLowerCase().replaceAll('_','-').split('-')[0]===filter;
}
export function normalizeSearch(value: string): string {
  return value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
    .replace(/đ/g, 'd').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}
export function searchScore(entry: Pick<SearchEntry,'title'|'description'|'keywords'>, query: string): number {
  const q = normalizeSearch(query);
  if (!q) return query.trim() ? -1 : 0;
  const title = normalizeSearch(entry.title);
  const keywords = normalizeSearch(entry.keywords);
  const desc = normalizeSearch(entry.description);
  let score = title === q ? 100 : title.includes(q) ? 30 : 0;
  for (const term of q.split(' ')) {
    if (title.includes(term)) score += 12;
    else if (keywords.includes(term)) score += 5;
    else if (desc.includes(term)) score += 2;
    else return -1;
  }
  return score;
}
export function publicSearchPosts<T extends {data:{draft?:boolean}}>(posts: readonly T[]): T[] {
  return posts.filter(p => p.data.draft !== true);
}
