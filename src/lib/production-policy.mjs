// Luvich 2.0 is the primary site. Keep aliases and tools out of search indexes.
export function isIndexableUrl(value) {
  const path = new URL(value).pathname.replace(/\/+$/, '') || '/';
  if (path === '/garden') return false; // duplicate Vietnamese home
  if (/^\/(?:dev|lab-embed)(?:\/|$)/.test(path)) return false;
  if (/^\/(?:garden|en)\/(?:read|search)(?:\/|$)/.test(path)) return false;
  if (/^\/garden\/(?:math|literature|interactive)-preview(?:\/|$)/.test(path)) return false;
  return true;
}
