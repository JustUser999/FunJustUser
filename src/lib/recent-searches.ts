const KEY = "fju:recent";
const MAX = 8;

export type RecentSearch = {
  query: string;
  exclude: string[];
  at: number;
};

export function readRecentSearches(): RecentSearch[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is RecentSearch => {
        return (
          !!item &&
          typeof item === "object" &&
          typeof (item as RecentSearch).query === "string" &&
          Array.isArray((item as RecentSearch).exclude)
        );
      })
      .slice(0, MAX);
  } catch {
    return [];
  }
}

export function pushRecentSearch(query: string, exclude: string[]): RecentSearch[] {
  const next: RecentSearch = { query: query.trim(), exclude, at: Date.now() };
  if (!next.query) return readRecentSearches();
  const prev = readRecentSearches().filter(
    (item) =>
      item.query.toLocaleLowerCase() !== next.query.toLocaleLowerCase() ||
      item.exclude.join("|") !== next.exclude.join("|"),
  );
  const list = [next, ...prev].slice(0, MAX);
  window.localStorage.setItem(KEY, JSON.stringify(list));
  return list;
}
