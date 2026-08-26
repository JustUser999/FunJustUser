import { Play } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { VideoItem } from "@/lib/video-search";

const SOURCE_LABEL: Record<string, string> = {
  google: "Google",
  yandex: "Яндекс",
};

type VideoCardProps = {
  video: VideoItem;
  index: number;
  onOpen: (video: VideoItem) => void;
};

export function VideoCard({ video, index, onOpen }: VideoCardProps) {
  return (
    <button
      type="button"
      onClick={() => onOpen(video)}
      className={cn(
        "group flex flex-col overflow-hidden rounded-xl bg-card text-left shadow-[var(--shadow-border)] transition-[transform,box-shadow] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:shadow-[var(--shadow-border-hover)] hover:-translate-y-0.5",
        "stagger-in",
      )}
      style={{ animationDelay: `${Math.min(index, 12) * 40}ms` }}
    >
      <span className="relative aspect-video overflow-hidden bg-secondary">
        {video.thumbnail ? (
          <img
            src={video.thumbnail}
            alt=""
            className="thumb size-full object-cover transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
            loading="lazy"
          />
        ) : (
          <span className="flex size-full items-center justify-center text-muted-foreground">
            <Play className="size-8" />
          </span>
        )}
        <span className="absolute inset-0 flex items-center justify-center bg-background/0 opacity-0 transition-[opacity,background-color] duration-200 group-hover:bg-background/25 group-hover:opacity-100">
          <span className="flex size-12 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <Play className="size-5 translate-x-px" />
          </span>
        </span>
        {video.duration && (
          <span className="absolute right-2 bottom-2 rounded-sm bg-background/80 px-1.5 py-0.5 font-sans text-[11px] tabular-nums text-foreground">
            {video.duration}
          </span>
        )}
      </span>
      <span className="flex flex-1 flex-col gap-2 p-3">
        <span className="flex flex-wrap gap-1.5">
          {video.sources.map((source) => (
            <Badge key={source} variant="outline">
              {SOURCE_LABEL[source] ?? source}
            </Badge>
          ))}
          {video.host && (
            <Badge variant="default">{video.host}</Badge>
          )}
        </span>
        <span className="line-clamp-2 font-medium leading-snug">{video.title}</span>
        <span className="mt-auto line-clamp-1 text-xs text-muted-foreground">
          {[video.channel, video.views, video.published].filter(Boolean).join(" · ")}
        </span>
      </span>
    </button>
  );
}
