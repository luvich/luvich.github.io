// While Garden is a parallel preview, legacy URLs remain indexable.
export function isIndexableUrl(value) {
  const path = new URL(value).pathname;
  return !/^\/(?:garden|en|lab-embed|dev)(?:\/|$)/.test(path);
}
