import { VideoCard } from "@/components/video-card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import type { SearchPayload, VideoItem, VideoSource } from "@/lib/video-search";

type VideoResultsProps = {
  loading: boolean;
  loadingMore: boolean;
  result: SearchPayload | null;
  filter: "all" | VideoSource;
  onFilter: (value: "all" | VideoSource) => void;
  onOpen: (video: VideoItem) => void;
  onLoadMore?: () => void;
};

export function VideoResults({
  loading,
  loadingMore,
  result,
  filter,
  onFilter,
  onOpen,
  onLoadMore,
}: VideoResultsProps) {
  if (loading && !result) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="overflow-hidden rounded-xl bg-card shadow-[var(--shadow-border)]">
            <Skeleton className="aspect-video rounded-none" />
            <div className="space-y-2 p-3">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-2/3" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (!result) return null;

  const videos =
    filter === "all" ? result.videos : result.videos.filter((v) => v.sources.includes(filter));

  const canLoadMore = Boolean(result.next.google || typeof result.next.yandex === "number");

  return (
    <section className="flex flex-col gap-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-2xl tracking-tight">Результаты</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {result.videos.length === 0
              ? "Ничего не нашлось. Попробуйте другой запрос или уберите исключения."
              : `${result.videos.length} видео · Google ${result.googleCount} · Яндекс ${result.yandexCount}`}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: "all" as const, label: "Все" },
              { id: "google" as const, label: "Google" },
              { id: "yandex" as const, label: "Яндекс" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => onFilter(tab.id)}
              className={
                filter === tab.id
                  ? "h-9 rounded-full bg-primary px-3 text-xs font-medium text-primary-foreground"
                  : "h-9 rounded-full px-3 text-xs font-medium text-muted-foreground shadow-[var(--shadow-border)] hover:text-foreground"
              }
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {result.errors.length > 0 && (
        <div className="rounded-lg bg-card px-4 py-3 text-sm text-muted-foreground shadow-[var(--shadow-border)]">
          {result.errors.map((err) => (
            <p key={err.source}>{err.message}</p>
          ))}
        </div>
      )}

      {videos.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {videos.map((video, index) => (
            <VideoCard key={video.id} video={video} index={index} onOpen={onOpen} />
          ))}
        </div>
      )}

      {canLoadMore && onLoadMore && (
        <div className="flex justify-center pt-2">
          <Button variant="outline" onClick={onLoadMore} disabled={loadingMore}>
            {loadingMore ? "Загружаем…" : "Ещё видео"}
          </Button>
        </div>
      )}
    </section>
  );
}
