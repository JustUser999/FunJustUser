import { useState, type FormEvent, type KeyboardEvent } from "react";
import { Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type { VideoSource } from "@/lib/video-search";

const SUGGESTIONS = ["котики", "футбол", "рецепты", "космос", "стендап", "природа"];

type SearchPanelProps = {
  compact?: boolean;
  query: string;
  exclude: string[];
  sources: VideoSource[];
  loading?: boolean;
  recent?: { query: string; exclude: string[] }[];
  onQueryChange: (value: string) => void;
  onExcludeChange: (value: string[]) => void;
  onSourcesChange: (value: VideoSource[]) => void;
  onSubmit: (next?: { query?: string; exclude?: string[] }) => void;
  onPickRecent?: (query: string, exclude: string[]) => void;
};

function toggleSource(current: VideoSource[], source: VideoSource): VideoSource[] {
  const has = current.includes(source);
  if (has) {
    const next = current.filter((s) => s !== source);
    return next.length === 0 ? current : next;
  }
  return [...current, source];
}

export function SearchPanel({
  compact = false,
  query,
  exclude,
  sources,
  loading,
  recent = [],
  onQueryChange,
  onExcludeChange,
  onSourcesChange,
  onSubmit,
  onPickRecent,
}: SearchPanelProps) {
  const [excludeDraft, setExcludeDraft] = useState("");

  function addExclude(raw: string) {
    const parts = raw
      .split(/[,;\n]/)
      .map((p) => p.trim())
      .filter(Boolean);
    if (parts.length === 0) return;
    const next = [...exclude];
    for (const part of parts) {
      if (!next.some((w) => w.toLocaleLowerCase() === part.toLocaleLowerCase())) {
        next.push(part);
      }
    }
    onExcludeChange(next.slice(0, 24));
    setExcludeDraft("");
  }

  function onExcludeKey(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addExclude(excludeDraft);
    } else if (e.key === "Backspace" && excludeDraft.length === 0 && exclude.length > 0) {
      onExcludeChange(exclude.slice(0, -1));
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (excludeDraft.trim()) addExclude(excludeDraft);
    onSubmit();
  }

  return (
    <form onSubmit={handleSubmit} className={cn("mx-auto w-full", compact ? "max-w-5xl" : "max-w-3xl")}>
      {!compact && (
        <div className="mb-8 text-center">
          <p className="stagger-in mb-3 text-xs tracking-[0.22em] text-muted-foreground uppercase">
            Поиск видео
          </p>
          <h1 className="stagger-in font-display text-4xl leading-tight tracking-tight sm:text-6xl">
            FunJustUser
          </h1>
          <p className="stagger-in mx-auto mt-4 max-w-md text-sm text-muted-foreground sm:text-base">
            Собираем видео из Google и Яндекса. Можно вычесть слова, которые не нужны в выдаче.
          </p>
        </div>
      )}

      <div
        className={cn(
          "rounded-xl bg-card p-2 shadow-[var(--shadow-border)]",
          compact ? "sm:p-2" : "sm:p-3",
        )}
      >
        <div className="flex flex-col gap-2 sm:flex-row">
          <label className="sr-only" htmlFor="video-query">
            Поисковый запрос
          </label>
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="video-query"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder="Что ищем?"
              autoComplete="off"
              className="h-12 rounded-lg bg-secondary pl-10"
            />
          </div>
          <Button type="submit" size="lg" className="h-12 rounded-lg px-6" disabled={loading || !query.trim()}>
            {loading ? "Ищем…" : "Найти"}
          </Button>
        </div>

        <div className="mt-2 rounded-lg bg-secondary/70 px-3 py-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-muted-foreground">Исключить</span>
            {exclude.map((word) => (
              <button
                key={word}
                type="button"
                onClick={() => onExcludeChange(exclude.filter((w) => w !== word))}
                className="inline-flex h-8 items-center gap-1 rounded-full bg-background px-2.5 text-xs text-foreground shadow-[var(--shadow-border)] transition-colors hover:bg-accent"
              >
                {word}
                <X className="size-3" />
                <span className="sr-only">убрать {word}</span>
              </button>
            ))}
            <input
              value={excludeDraft}
              onChange={(e) => setExcludeDraft(e.target.value)}
              onKeyDown={onExcludeKey}
              onBlur={() => {
                if (excludeDraft.trim()) addExclude(excludeDraft);
              }}
              placeholder={exclude.length === 0 ? "слово и Enter" : "ещё слово"}
              className="h-8 min-w-32 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-subtle"
              aria-label="Слова, которые нужно исключить"
            />
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="text-xs text-muted-foreground">Источники</span>
        {(
          [
            { id: "google" as const, label: "Google" },
            { id: "yandex" as const, label: "Яндекс" },
          ] as const
        ).map((item) => {
          const on = sources.includes(item.id);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSourcesChange(toggleSource(sources, item.id))}
              className={cn(
                "inline-flex h-9 items-center rounded-full px-3 text-xs font-medium transition-[background-color,color,box-shadow] duration-150",
                on
                  ? "bg-primary text-primary-foreground"
                  : "bg-transparent text-muted-foreground shadow-[var(--shadow-border)] hover:text-foreground",
              )}
              aria-pressed={on}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {!compact && (
        <div className="mt-8 flex flex-col gap-4">
          <div>
            <p className="mb-2 text-xs text-muted-foreground">Попробовать</p>
            <div className="flex flex-wrap gap-2">
              {SUGGESTIONS.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => {
                    onQueryChange(item);
                    onSubmit({ query: item });
                  }}
                  className="h-9 rounded-full px-3 text-sm text-foreground shadow-[var(--shadow-border)] transition-colors hover:bg-accent"
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
          {recent.length > 0 && (
            <div>
              <p className="mb-2 text-xs text-muted-foreground">Недавние</p>
              <div className="flex flex-wrap gap-2">
                {recent.map((item) => (
                  <button
                    key={`${item.query}-${item.exclude.join(",")}`}
                    type="button"
                    onClick={() => onPickRecent?.(item.query, item.exclude)}
                    className="h-9 max-w-full truncate rounded-full px-3 text-sm text-muted-foreground shadow-[var(--shadow-border)] transition-colors hover:bg-accent hover:text-foreground"
                  >
                    {item.query}
                    {item.exclude.length > 0 ? ` − ${item.exclude.join(", ")}` : ""}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </form>
  );
}
