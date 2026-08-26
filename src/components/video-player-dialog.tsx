import { ExternalLink } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import type { VideoItem } from "@/lib/video-search";

const SOURCE_LABEL: Record<string, string> = {
  google: "Google",
  yandex: "Яндекс",
};

type VideoPlayerDialogProps = {
  video: VideoItem | null;
  onClose: () => void;
};

export function VideoPlayerDialog({ video, onClose }: VideoPlayerDialogProps) {
  return (
    <Dialog open={!!video} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="overflow-hidden p-3 sm:p-4">
        {video && (
          <>
            <div className="overflow-hidden rounded-lg bg-secondary">
              {video.embedUrl ? (
                <div className="aspect-video">
                  <iframe
                    src={video.embedUrl}
                    title={video.title}
                    className="size-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                    allowFullScreen
                    referrerPolicy="strict-origin-when-cross-origin"
                  />
                </div>
              ) : (
                <a
                  href={video.url}
                  target="_blank"
                  rel="noreferrer"
                  className="relative block aspect-video"
                >
                  {video.thumbnail && (
                    <img src={video.thumbnail} alt="" className="thumb size-full object-cover" />
                  )}
                  <span className="absolute inset-0 flex items-center justify-center bg-background/40 text-sm font-medium">
                    Открыть на источнике
                  </span>
                </a>
              )}
            </div>
            <DialogHeader>
              <DialogTitle>{video.title}</DialogTitle>
              <DialogDescription asChild>
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {video.sources.map((source) => (
                    <Badge key={source} variant="outline">
                      {SOURCE_LABEL[source]}
                    </Badge>
                  ))}
                  {video.host && <Badge>{video.host}</Badge>}
                  {video.channel && <span>{video.channel}</span>}
                  {video.views && <span>{video.views}</span>}
                  {video.published && <span>{video.published}</span>}
                </div>
              </DialogDescription>
            </DialogHeader>
            <a
              href={video.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-11 items-center gap-2 self-start rounded-md px-3 text-sm text-foreground shadow-[var(--shadow-border)] transition-colors hover:bg-accent"
            >
              Открыть оригинал
              <ExternalLink className="size-4" />
            </a>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
