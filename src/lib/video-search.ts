import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export const VIDEO_SOURCES = ["google", "yandex"] as const;
export type VideoSource = (typeof VIDEO_SOURCES)[number];

export type VideoItem = {
  id: string;
  source: VideoSource;
  sources: VideoSource[];
  title: string;
  url: string;
  embedUrl: string | null;
  thumbnail: string | null;
  duration: string | null;
  durationSeconds: number | null;
  views: string | null;
  channel: string | null;
  published: string | null;
  host: string | null;
  description: string | null;
};

export type SourceError = {
  source: VideoSource;
  message: string;
};

export type SearchPayload = {
  query: string;
  exclude: string[];
  videos: VideoItem[];
  googleCount: number;
  yandexCount: number;
  errors: SourceError[];
  next: {
    google?: string;
    yandex?: number;
  };
};

const searchInputSchema = z.object({
  query: z.string().trim().min(1).max(200),
  exclude: z.array(z.string().trim().max(80)).max(24),
  sources: z.array(z.enum(["google", "yandex"])).min(1).max(2),
  googleContinuation: z.string().max(4000).optional(),
  yandexPage: z.number().int().min(0).max(20).optional(),
});

export type SearchInput = z.infer<typeof searchInputSchema>;

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36";

function absUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  if (url.startsWith("//")) return `https:${url}`;
  if (url.startsWith("http://")) return `https://${url.slice(7)}`;
  return url;
}

function youtubeIdFromUrl(url: string): string | null {
  try {
    const u = new URL(url);
    if (u.hostname.includes("youtu.be")) {
      const id = u.pathname.split("/").filter(Boolean)[0];
      return id && id.length >= 8 ? id : null;
    }
    if (u.hostname.includes("youtube.com") || u.hostname.includes("youtube-nocookie.com")) {
      const v = u.searchParams.get("v");
      if (v) return v;
      const parts = u.pathname.split("/").filter(Boolean);
      const embedIdx = parts.indexOf("embed");
      if (embedIdx >= 0 && parts[embedIdx + 1]) return parts[embedIdx + 1];
      const shortsIdx = parts.indexOf("shorts");
      if (shortsIdx >= 0 && parts[shortsIdx + 1]) return parts[shortsIdx + 1];
    }
  } catch {
    return null;
  }
  return null;
}

function normalizeKey(video: VideoItem): string {
  const yt = youtubeIdFromUrl(video.url) ?? youtubeIdFromUrl(video.embedUrl ?? "");
  if (yt) return `yt:${yt}`;
  try {
    const u = new URL(video.url);
    return `${u.hostname.replace(/^www\./, "")}${u.pathname}`.toLowerCase();
  } catch {
    return video.id;
  }
}

function matchesExclude(video: VideoItem, exclude: string[]): boolean {
  if (exclude.length === 0) return false;
  const hay = [video.title, video.channel, video.description, video.host]
    .filter(Boolean)
    .join(" ")
    .toLocaleLowerCase();
  return exclude.some((word) => {
    const t = word.trim().toLocaleLowerCase();
    return t.length > 0 && hay.includes(t);
  });
}

function buildEngineQuery(query: string, exclude: string[]): string {
  const extras = exclude
    .map((w) => w.trim())
    .filter(Boolean)
    .map((w) => (/\s/.test(w) ? `-"${w}"` : `-${w}`));
  return [query.trim(), ...extras].join(" ");
}

function textFromRuns(value: unknown): string {
  if (!value || typeof value !== "object") return "";
  const rec = value as { simpleText?: string; runs?: { text?: string }[] };
  if (typeof rec.simpleText === "string") return rec.simpleText;
  if (Array.isArray(rec.runs)) return rec.runs.map((r) => r.text ?? "").join("");
  return "";
}

function walkCollect<T>(node: unknown, pick: (rec: Record<string, unknown>) => T | null, out: T[]) {
  if (!node || typeof node !== "object") return;
  if (Array.isArray(node)) {
    for (const item of node) walkCollect(item, pick, out);
    return;
  }
  const rec = node as Record<string, unknown>;
  const hit = pick(rec);
  if (hit) out.push(hit);
  for (const value of Object.values(rec)) walkCollect(value, pick, out);
}

function parseDurationSeconds(text: string | null | undefined): number | null {
  if (!text) return null;
  const parts = text
    .trim()
    .split(":")
    .map((p) => Number(p));
  if (parts.some((n) => Number.isNaN(n))) return null;
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  if (parts.length === 1) return parts[0];
  return null;
}

async function fetchJson(
  url: string,
  init: RequestInit & { timeoutMs?: number } = {},
): Promise<unknown> {
  const { timeoutMs = 10000, ...rest } = init;
  const res = await fetch(url, {
    ...rest,
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  return res.json();
}

function parseGoogleVideos(payload: unknown): { videos: VideoItem[]; continuation?: string } {
  const renderers: Record<string, unknown>[] = [];
  walkCollect(
    payload,
    (rec) => {
      const vr = rec.videoRenderer;
      if (vr && typeof vr === "object") return vr as Record<string, unknown>;
      return null;
    },
    renderers,
  );

  const videos: VideoItem[] = [];
  const seen = new Set<string>();
  for (const vr of renderers) {
    const videoId = typeof vr.videoId === "string" ? vr.videoId : null;
    if (!videoId || seen.has(videoId)) continue;
    seen.add(videoId);
    const title = textFromRuns(vr.title).trim();
    if (!title) continue;
    const thumbs = (vr.thumbnail as { thumbnails?: { url?: string; width?: number }[] } | undefined)
      ?.thumbnails;
    const thumb =
      thumbs && thumbs.length > 0
        ? [...thumbs].sort((a, b) => (b.width ?? 0) - (a.width ?? 0))[0]?.url
        : `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
    const duration = textFromRuns(vr.lengthText) || null;
    const views =
      textFromRuns(vr.shortViewCountText) || textFromRuns(vr.viewCountText) || null;
    const channel = textFromRuns(vr.ownerText) || textFromRuns(vr.longBylineText) || null;
    videos.push({
      id: `google:${videoId}`,
      source: "google",
      sources: ["google"],
      title,
      url: `https://www.youtube.com/watch?v=${videoId}`,
      embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}?rel=0`,
      thumbnail: thumb ?? null,
      duration,
      durationSeconds: parseDurationSeconds(duration),
      views,
      channel,
      published: textFromRuns(vr.publishedTimeText) || null,
      host: "YouTube",
      description: textFromRuns(vr.descriptionSnippet) || null,
    });
  }

  const tokens: string[] = [];
  walkCollect(
    payload,
    (rec) => {
      const cmd = rec.continuationCommand;
      if (cmd && typeof cmd === "object") {
        const token = (cmd as { token?: unknown }).token;
        if (typeof token === "string" && token.length > 8) return token;
      }
      return null;
    },
    tokens,
  );

  return { videos, continuation: tokens[0] };
}

async function searchGoogle(query: string, continuation?: string): Promise<{
  videos: VideoItem[];
  continuation?: string;
}> {
  const body: Record<string, unknown> = {
    context: {
      client: {
        clientName: "WEB",
        clientVersion: "2.20240815.00.00",
        hl: "ru",
        gl: "RU",
      },
    },
  };
  if (continuation) {
    body.continuation = continuation;
  } else {
    body.query = query;
    // Filter: type = video
    body.params = "EgIQAQ==";
  }

  const payload = await fetchJson("https://www.youtube.com/youtubei/v1/search?prettyPrint=false", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "user-agent": UA,
      "accept-language": "ru-RU,ru;q=0.9,en;q=0.8",
    },
    body: JSON.stringify(body),
    timeoutMs: 12000,
  });

  return parseGoogleVideos(payload);
}

type YandexDup = {
  videoId?: string;
  cleanTitle?: string;
  title?: string;
  date?: string;
  duration?: { value?: number; text?: string };
  views?: { text?: string };
  host?: {
    title?: string;
    name?: string;
    href?: string;
    playerUri?: string;
    providerName?: string;
    sourceHost?: string;
    secondPart?: { name?: string };
  };
  player?: { embedUrl?: string };
  href?: string;
};

type YandexClip = {
  videoId?: string;
  description?: string;
  url?: string;
  greenHost?: string;
  preview?: { posterSrc?: string };
};

function extractIframeSrc(html: string | undefined): string | null {
  if (!html) return null;
  const match = html.match(/src=["']([^"']+)["']/i);
  return absUrl(match?.[1] ?? null);
}

function parseYandexVideos(payload: unknown): { videos: VideoItem[]; nextPage?: number } {
  if (!payload || typeof payload !== "object") return { videos: [] };
  const root = payload as {
    results?: {
      clips?: { items?: Record<string, YandexClip>; dups?: Record<string, YandexDup> };
      search?: { hasNextPage?: boolean; nextPageToLoad?: number; currentPage?: number };
    };
  };
  const dups = root.results?.clips?.dups ?? {};
  const items = root.results?.clips?.items ?? {};
  const order = Object.keys(dups);
  const videos: VideoItem[] = [];

  for (const id of order) {
    const dup = dups[id];
    const clip = items[id];
    const title = (dup?.cleanTitle || dup?.title || "").replace(/\u0007/g, "").trim();
    if (!title) continue;
    const rawUrl = dup?.host?.href || clip?.url || "";
    const url = absUrl(rawUrl) ?? `https://yandex.ru/video/preview/${id}`;
    const embed =
      absUrl(dup?.player?.embedUrl) || extractIframeSrc(dup?.host?.playerUri);
    const yt = youtubeIdFromUrl(url) ?? (embed ? youtubeIdFromUrl(embed) : null);
    videos.push({
      id: `yandex:${id}`,
      source: "yandex",
      sources: ["yandex"],
      title,
      url: yt ? `https://www.youtube.com/watch?v=${yt}` : url,
      embedUrl: yt ? `https://www.youtube-nocookie.com/embed/${yt}?rel=0` : embed,
      thumbnail: absUrl(clip?.preview?.posterSrc),
      duration: dup?.duration?.text ?? null,
      durationSeconds:
        typeof dup?.duration?.value === "number"
          ? dup.duration.value
          : parseDurationSeconds(dup?.duration?.text),
      views: dup?.views?.text ?? null,
      channel: dup?.host?.secondPart?.name ?? null,
      published: dup?.date ?? null,
      host: dup?.host?.title || dup?.host?.name || clip?.greenHost || dup?.host?.sourceHost || null,
      description: clip?.description ?? null,
    });
  }

  const search = root.results?.search;
  const nextPage =
    search?.hasNextPage && typeof search.nextPageToLoad === "number"
      ? search.nextPageToLoad
      : undefined;

  return { videos, nextPage };
}

async function searchYandex(query: string, page = 0): Promise<{
  videos: VideoItem[];
  nextPage?: number;
}> {
  const url = new URL("https://yandex.ru/video/search");
  url.searchParams.set("text", query);
  url.searchParams.set("format", "json");
  if (page > 0) url.searchParams.set("p", String(page));

  const payload = await fetchJson(url.toString(), {
    method: "GET",
    headers: {
      "user-agent": UA,
      accept: "application/json",
      "accept-language": "ru-RU,ru;q=0.9,en;q=0.8",
      referer: "https://yandex.ru/video/",
    },
    timeoutMs: 12000,
  });

  return parseYandexVideos(payload);
}

function interleave(google: VideoItem[], yandex: VideoItem[]): VideoItem[] {
  const map = new Map<string, VideoItem>();
  const order: string[] = [];

  const take = (video: VideoItem) => {
    const key = normalizeKey(video);
    const existing = map.get(key);
    if (existing) {
      const sources = Array.from(new Set([...existing.sources, ...video.sources]));
      existing.sources = sources as VideoSource[];
      existing.source = sources[0] as VideoSource;
      if (!existing.thumbnail && video.thumbnail) existing.thumbnail = video.thumbnail;
      if (!existing.embedUrl && video.embedUrl) existing.embedUrl = video.embedUrl;
      if (!existing.views && video.views) existing.views = video.views;
      if (!existing.channel && video.channel) existing.channel = video.channel;
      return;
    }
    map.set(key, { ...video, sources: [...video.sources] });
    order.push(key);
  };

  const max = Math.max(google.length, yandex.length);
  for (let i = 0; i < max; i++) {
    if (google[i]) take(google[i]);
    if (yandex[i]) take(yandex[i]);
  }

  return order.map((key) => map.get(key)!);
}

export function mergeVideoPages(current: VideoItem[], incoming: VideoItem[]): VideoItem[] {
  const map = new Map<string, VideoItem>();
  const order: string[] = [];

  const take = (video: VideoItem) => {
    const key = normalizeKey(video);
    const existing = map.get(key);
    if (existing) {
      const sources = Array.from(new Set([...existing.sources, ...video.sources]));
      existing.sources = sources as VideoSource[];
      existing.source = sources[0] as VideoSource;
      if (!existing.thumbnail && video.thumbnail) existing.thumbnail = video.thumbnail;
      if (!existing.embedUrl && video.embedUrl) existing.embedUrl = video.embedUrl;
      if (!existing.views && video.views) existing.views = video.views;
      if (!existing.channel && video.channel) existing.channel = video.channel;
      return;
    }
    map.set(key, { ...video, sources: [...video.sources] });
    order.push(key);
  };

  for (const video of current) take(video);
  for (const video of incoming) take(video);
  return order.map((key) => map.get(key)!);
}

async function runSearch(input: SearchInput): Promise<SearchPayload> {
  const exclude = input.exclude.map((w) => w.trim()).filter(Boolean);
  const engineQuery = buildEngineQuery(input.query, exclude);
  const wantGoogle = input.sources.includes("google");
  const wantYandex = input.sources.includes("yandex");

  const googlePromise = wantGoogle
    ? searchGoogle(engineQuery, input.googleContinuation).catch((err: unknown) => ({
        error: err instanceof Error ? err.message : "Не удалось получить выдачу Google",
      }))
    : Promise.resolve(null);

  const yandexPromise = wantYandex
    ? searchYandex(engineQuery, input.yandexPage ?? 0).catch((err: unknown) => ({
        error: err instanceof Error ? err.message : "Не удалось получить выдачу Яндекса",
      }))
    : Promise.resolve(null);

  const [googleRes, yandexRes] = await Promise.all([googlePromise, yandexPromise]);

  const errors: SourceError[] = [];
  let googleVideos: VideoItem[] = [];
  let yandexVideos: VideoItem[] = [];
  const next: SearchPayload["next"] = {};

  if (googleRes && "error" in googleRes) {
    errors.push({ source: "google", message: "Google сейчас не ответил. Попробуйте ещё раз." });
  } else if (googleRes) {
    googleVideos = googleRes.videos;
    if (googleRes.continuation) next.google = googleRes.continuation;
  }

  if (yandexRes && "error" in yandexRes) {
    errors.push({ source: "yandex", message: "Яндекс сейчас не ответил. Попробуйте ещё раз." });
  } else if (yandexRes) {
    yandexVideos = yandexRes.videos;
    if (typeof yandexRes.nextPage === "number") next.yandex = yandexRes.nextPage;
  }

  const merged = interleave(googleVideos, yandexVideos).filter(
    (video) => !matchesExclude(video, exclude),
  );

  return {
    query: input.query,
    exclude,
    videos: merged,
    googleCount: merged.filter((v) => v.sources.includes("google")).length,
    yandexCount: merged.filter((v) => v.sources.includes("yandex")).length,
    errors,
    next,
  };
}

export const searchVideos = createServerFn({ method: "POST" })
  .validator(searchInputSchema)
  .handler(async ({ data }) => runSearch(data));
