import { useEffect, useRef, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { SiteHeader } from "@/components/site-header";
import { SearchPanel } from "@/components/search-panel";
import { VideoResults } from "@/components/video-results";
import { VideoPlayerDialog } from "@/components/video-player-dialog";
import { pushRecentSearch, readRecentSearches, type RecentSearch } from "@/lib/recent-searches";
import {
  searchVideos,
  mergeVideoPages,
  type SearchPayload,
  type VideoItem,
  type VideoSource,
} from "@/lib/video-search";

type SearchParams = {
  q?: string;
  exclude?: string;
  src?: "google" | "yandex";
};

function parseExclude(value?: string): string[] {
  if (!value) return [];
  return value
    .split(",")
    .map((w) => w.trim())
    .filter(Boolean)
    .slice(0, 24);
}

function sourcesFromParam(src?: SearchParams["src"]): VideoSource[] {
  if (src === "google") return ["google"];
  if (src === "yandex") return ["yandex"];
  return ["google", "yandex"];
}

function paramFromSources(sources: VideoSource[]): SearchParams["src"] {
  if (sources.length === 1) return sources[0];
  return undefined;
}

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): SearchParams => ({
    q: typeof search.q === "string" ? search.q : undefined,
    exclude: typeof search.exclude === "string" ? search.exclude : undefined,
    src: search.src === "google" || search.src === "yandex" ? search.src : undefined,
  }),
  component: Home,
});

function Home() {
  const navigate = useNavigate({ from: "/" });
  const params = Route.useSearch();
  const [query, setQuery] = useState(params.q ?? "");
  const [exclude, setExclude] = useState<string[]>(parseExclude(params.exclude));
  const [sources, setSources] = useState<VideoSource[]>(sourcesFromParam(params.src));
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SearchPayload | null>(null);
  const [filter, setFilter] = useState<"all" | VideoSource>("all");
  const [active, setActive] = useState<VideoItem | null>(null);
  const [recent, setRecent] = useState<RecentSearch[]>([]);
  const requestId = useRef(0);

  useEffect(() => {
    setRecent(readRecentSearches());
  }, []);

  useEffect(() => {
    setQuery(params.q ?? "");
    setExclude(parseExclude(params.exclude));
    setSources(sourcesFromParam(params.src));
  }, [params.q, params.exclude, params.src]);

  useEffect(() => {
    const q = params.q?.trim();
    if (!q) {
      setResult(null);
      setLoading(false);
      return;
    }
    const current = ++requestId.current;
    setLoading(true);
    setError(null);
    const excludeList = parseExclude(params.exclude);
    const srcList = sourcesFromParam(params.src);
    void searchVideos({
      data: {
        query: q,
        exclude: excludeList,
        sources: srcList,
      },
    })
      .then((payload) => {
        if (current !== requestId.current) return;
        setResult(payload);
        setRecent(pushRecentSearch(q, excludeList));
      })
      .catch(() => {
        if (current !== requestId.current) return;
        setError("Не получилось выполнить поиск. Попробуйте ещё раз.");
        setResult(null);
      })
      .finally(() => {
        if (current !== requestId.current) return;
        setLoading(false);
      });
  }, [params.q, params.exclude, params.src]);

  function commitSearch(nextQuery = query, nextExclude = exclude, nextSources = sources) {
    const q = nextQuery.trim();
    if (!q) return;
    void navigate({
      search: {
        q,
        exclude: nextExclude.length > 0 ? nextExclude.join(",") : undefined,
        src: paramFromSources(nextSources),
      },
    });
  }

  async function loadMore() {
    if (!result || loadingMore) return;
    const q = (params.q ?? query).trim();
    if (!q) return;
    const nextSources: VideoSource[] = [];
    if (result.next.google) nextSources.push("google");
    if (typeof result.next.yandex === "number") nextSources.push("yandex");
    if (nextSources.length === 0) return;
    setLoadingMore(true);
    try {
      const more = await searchVideos({
        data: {
          query: q,
          exclude: parseExclude(params.exclude),
          sources: nextSources,
          googleContinuation: result.next.google,
          yandexPage: result.next.yandex,
        },
      });
      setResult((prev) => {
        if (!prev) return more;
        const videos = mergeVideoPages(prev.videos, more.videos);
        return {
          ...more,
          videos,
          googleCount: videos.filter((v) => v.sources.includes("google")).length,
          yandexCount: videos.filter((v) => v.sources.includes("yandex")).length,
        };
      });
    } catch {
      setError("Не получилось подгрузить ещё видео.");
    } finally {
      setLoadingMore(false);
    }
  }

  const hasQuery = Boolean(params.q?.trim());

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 pb-16 sm:px-8">
        <SearchPanel
          compact={hasQuery}
          query={query}
          exclude={exclude}
          sources={sources}
          loading={loading}
          recent={recent}
          onQueryChange={setQuery}
          onExcludeChange={setExclude}
          onSourcesChange={setSources}
          onSubmit={(next) =>
            commitSearch(next?.query ?? query, next?.exclude ?? exclude, sources)
          }
          onPickRecent={(q, words) => {
            setQuery(q);
            setExclude(words);
            commitSearch(q, words, sources);
          }}
        />

        {error && (
          <p className="mt-6 rounded-lg bg-card px-4 py-3 text-sm text-muted-foreground shadow-[var(--shadow-border)]">
            {error}
          </p>
        )}

        {hasQuery && (
          <div className="mt-10">
            <VideoResults
              loading={loading}
              loadingMore={loadingMore}
              result={result}
              filter={filter}
              onFilter={setFilter}
              onOpen={setActive}
              onLoadMore={loadMore}
            />
          </div>
        )}

        {!hasQuery && (
          <section className="mx-auto mt-16 grid w-full max-w-3xl gap-3 sm:grid-cols-3">
            {[
              {
                title: "Два поисковика",
                text: "Запрос уходит в Google Video и Яндекс.Видео одновременно.",
              },
              {
                title: "Минус-слова",
                text: "Исключения вычитаются из запроса и ещё раз фильтруют заголовки.",
              },
              {
                title: "Одна лента",
                text: "Результаты смешиваются, дубли схлопываются, можно смотреть сразу.",
              },
            ].map((item) => (
              <article
                key={item.title}
                className="rounded-xl bg-card p-4 shadow-[var(--shadow-border)]"
              >
                <h2 className="font-display text-lg tracking-tight">{item.title}</h2>
                <p className="mt-2 text-sm text-muted-foreground">{item.text}</p>
              </article>
            ))}
          </section>
        )}
      </main>
      <footer className="px-4 py-6 text-center text-xs text-subtle sm:px-8">
        FunJustUser собирает публичную видеовыдачу Google и Яндекса. Google Video опирается на индекс
        YouTube.
      </footer>
      <VideoPlayerDialog video={active} onClose={() => setActive(null)} />
    </div>
  );
}
