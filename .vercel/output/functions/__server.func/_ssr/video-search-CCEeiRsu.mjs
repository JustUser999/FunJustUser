import { a as object, i as number, n as array, o as string, t as _enum } from "../_libs/zod.mjs";
import { n as TSS_SERVER_FUNCTION, t as createServerFn } from "./ssr.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/video-search-CCEeiRsu.js
var createServerRpc = (serverFnMeta, splitImportFn) => {
	const url = "/_serverFn/" + serverFnMeta.id;
	return Object.assign(splitImportFn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
var searchInputSchema = object({
	query: string().trim().min(1).max(200),
	exclude: array(string().trim().max(80)).max(24),
	sources: array(_enum(["google", "yandex"])).min(1).max(2),
	googleContinuation: string().max(4e3).optional(),
	yandexPage: number().int().min(0).max(20).optional()
});
var UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36";
function absUrl(url) {
	if (!url) return null;
	if (url.startsWith("//")) return `https:${url}`;
	if (url.startsWith("http://")) return `https://${url.slice(7)}`;
	return url;
}
function youtubeIdFromUrl(url) {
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
function normalizeKey(video) {
	const yt = youtubeIdFromUrl(video.url) ?? youtubeIdFromUrl(video.embedUrl ?? "");
	if (yt) return `yt:${yt}`;
	try {
		const u = new URL(video.url);
		return `${u.hostname.replace(/^www\./, "")}${u.pathname}`.toLowerCase();
	} catch {
		return video.id;
	}
}
function matchesExclude(video, exclude) {
	if (exclude.length === 0) return false;
	const hay = [
		video.title,
		video.channel,
		video.description,
		video.host
	].filter(Boolean).join(" ").toLocaleLowerCase();
	return exclude.some((word) => {
		const t = word.trim().toLocaleLowerCase();
		return t.length > 0 && hay.includes(t);
	});
}
function buildEngineQuery(query, exclude) {
	const extras = exclude.map((w) => w.trim()).filter(Boolean).map((w) => /\s/.test(w) ? `-"${w}"` : `-${w}`);
	return [query.trim(), ...extras].join(" ");
}
function textFromRuns(value) {
	if (!value || typeof value !== "object") return "";
	const rec = value;
	if (typeof rec.simpleText === "string") return rec.simpleText;
	if (Array.isArray(rec.runs)) return rec.runs.map((r) => r.text ?? "").join("");
	return "";
}
function walkCollect(node, pick, out) {
	if (!node || typeof node !== "object") return;
	if (Array.isArray(node)) {
		for (const item of node) walkCollect(item, pick, out);
		return;
	}
	const rec = node;
	const hit = pick(rec);
	if (hit) out.push(hit);
	for (const value of Object.values(rec)) walkCollect(value, pick, out);
}
function parseDurationSeconds(text) {
	if (!text) return null;
	const parts = text.trim().split(":").map((p) => Number(p));
	if (parts.some((n) => Number.isNaN(n))) return null;
	if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
	if (parts.length === 2) return parts[0] * 60 + parts[1];
	if (parts.length === 1) return parts[0];
	return null;
}
async function fetchJson(url, init = {}) {
	const { timeoutMs = 1e4, ...rest } = init;
	const res = await fetch(url, {
		...rest,
		signal: AbortSignal.timeout(timeoutMs)
	});
	if (!res.ok) throw new Error(`HTTP ${res.status}`);
	return res.json();
}
function parseGoogleVideos(payload) {
	const renderers = [];
	walkCollect(payload, (rec) => {
		const vr = rec.videoRenderer;
		if (vr && typeof vr === "object") return vr;
		return null;
	}, renderers);
	const videos = [];
	const seen = /* @__PURE__ */ new Set();
	for (const vr of renderers) {
		const videoId = typeof vr.videoId === "string" ? vr.videoId : null;
		if (!videoId || seen.has(videoId)) continue;
		seen.add(videoId);
		const title = textFromRuns(vr.title).trim();
		if (!title) continue;
		const thumbs = vr.thumbnail?.thumbnails;
		const thumb = thumbs && thumbs.length > 0 ? [...thumbs].sort((a, b) => (b.width ?? 0) - (a.width ?? 0))[0]?.url : `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
		const duration = textFromRuns(vr.lengthText) || null;
		const views = textFromRuns(vr.shortViewCountText) || textFromRuns(vr.viewCountText) || null;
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
			description: textFromRuns(vr.descriptionSnippet) || null
		});
	}
	const tokens = [];
	walkCollect(payload, (rec) => {
		const cmd = rec.continuationCommand;
		if (cmd && typeof cmd === "object") {
			const token = cmd.token;
			if (typeof token === "string" && token.length > 8) return token;
		}
		return null;
	}, tokens);
	return {
		videos,
		continuation: tokens[0]
	};
}
async function searchGoogle(query, continuation) {
	const body = { context: { client: {
		clientName: "WEB",
		clientVersion: "2.20240815.00.00",
		hl: "ru",
		gl: "RU"
	} } };
	if (continuation) body.continuation = continuation;
	else {
		body.query = query;
		body.params = "EgIQAQ==";
	}
	return parseGoogleVideos(await fetchJson("https://www.youtube.com/youtubei/v1/search?prettyPrint=false", {
		method: "POST",
		headers: {
			"content-type": "application/json",
			"user-agent": UA,
			"accept-language": "ru-RU,ru;q=0.9,en;q=0.8"
		},
		body: JSON.stringify(body),
		timeoutMs: 12e3
	}));
}
function extractIframeSrc(html) {
	if (!html) return null;
	return absUrl(html.match(/src=["']([^"']+)["']/i)?.[1] ?? null);
}
function parseYandexVideos(payload) {
	if (!payload || typeof payload !== "object") return { videos: [] };
	const root = payload;
	const dups = root.results?.clips?.dups ?? {};
	const items = root.results?.clips?.items ?? {};
	const order = Object.keys(dups);
	const videos = [];
	for (const id of order) {
		const dup = dups[id];
		const clip = items[id];
		const title = (dup?.cleanTitle || dup?.title || "").replace(/\u0007/g, "").trim();
		if (!title) continue;
		const url = absUrl(dup?.host?.href || clip?.url || "") ?? `https://yandex.ru/video/preview/${id}`;
		const embed = absUrl(dup?.player?.embedUrl) || extractIframeSrc(dup?.host?.playerUri);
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
			durationSeconds: typeof dup?.duration?.value === "number" ? dup.duration.value : parseDurationSeconds(dup?.duration?.text),
			views: dup?.views?.text ?? null,
			channel: dup?.host?.secondPart?.name ?? null,
			published: dup?.date ?? null,
			host: dup?.host?.title || dup?.host?.name || clip?.greenHost || dup?.host?.sourceHost || null,
			description: clip?.description ?? null
		});
	}
	const search = root.results?.search;
	return {
		videos,
		nextPage: search?.hasNextPage && typeof search.nextPageToLoad === "number" ? search.nextPageToLoad : void 0
	};
}
async function searchYandex(query, page = 0) {
	const url = new URL("https://yandex.ru/video/search");
	url.searchParams.set("text", query);
	url.searchParams.set("format", "json");
	if (page > 0) url.searchParams.set("p", String(page));
	return parseYandexVideos(await fetchJson(url.toString(), {
		method: "GET",
		headers: {
			"user-agent": UA,
			accept: "application/json",
			"accept-language": "ru-RU,ru;q=0.9,en;q=0.8",
			referer: "https://yandex.ru/video/"
		},
		timeoutMs: 12e3
	}));
}
function interleave(google, yandex) {
	const map = /* @__PURE__ */ new Map();
	const order = [];
	const take = (video) => {
		const key = normalizeKey(video);
		const existing = map.get(key);
		if (existing) {
			const sources = Array.from(/* @__PURE__ */ new Set([...existing.sources, ...video.sources]));
			existing.sources = sources;
			existing.source = sources[0];
			if (!existing.thumbnail && video.thumbnail) existing.thumbnail = video.thumbnail;
			if (!existing.embedUrl && video.embedUrl) existing.embedUrl = video.embedUrl;
			if (!existing.views && video.views) existing.views = video.views;
			if (!existing.channel && video.channel) existing.channel = video.channel;
			return;
		}
		map.set(key, {
			...video,
			sources: [...video.sources]
		});
		order.push(key);
	};
	const max = Math.max(google.length, yandex.length);
	for (let i = 0; i < max; i++) {
		if (google[i]) take(google[i]);
		if (yandex[i]) take(yandex[i]);
	}
	return order.map((key) => map.get(key));
}
async function runSearch(input) {
	const exclude = input.exclude.map((w) => w.trim()).filter(Boolean);
	const engineQuery = buildEngineQuery(input.query, exclude);
	const wantGoogle = input.sources.includes("google");
	const wantYandex = input.sources.includes("yandex");
	const googlePromise = wantGoogle ? searchGoogle(engineQuery, input.googleContinuation).catch((err) => ({ error: err instanceof Error ? err.message : "Не удалось получить выдачу Google" })) : Promise.resolve(null);
	const yandexPromise = wantYandex ? searchYandex(engineQuery, input.yandexPage ?? 0).catch((err) => ({ error: err instanceof Error ? err.message : "Не удалось получить выдачу Яндекса" })) : Promise.resolve(null);
	const [googleRes, yandexRes] = await Promise.all([googlePromise, yandexPromise]);
	const errors = [];
	let googleVideos = [];
	let yandexVideos = [];
	const next = {};
	if (googleRes && "error" in googleRes) errors.push({
		source: "google",
		message: "Google сейчас не ответил. Попробуйте ещё раз."
	});
	else if (googleRes) {
		googleVideos = googleRes.videos;
		if (googleRes.continuation) next.google = googleRes.continuation;
	}
	if (yandexRes && "error" in yandexRes) errors.push({
		source: "yandex",
		message: "Яндекс сейчас не ответил. Попробуйте ещё раз."
	});
	else if (yandexRes) {
		yandexVideos = yandexRes.videos;
		if (typeof yandexRes.nextPage === "number") next.yandex = yandexRes.nextPage;
	}
	const merged = interleave(googleVideos, yandexVideos).filter((video) => !matchesExclude(video, exclude));
	return {
		query: input.query,
		exclude,
		videos: merged,
		googleCount: merged.filter((v) => v.sources.includes("google")).length,
		yandexCount: merged.filter((v) => v.sources.includes("yandex")).length,
		errors,
		next
	};
}
var searchVideos_createServerFn_handler = createServerRpc({
	id: "e02272bf9cb04c89c0f9e937c25f55d3d0ec2d3e937c1f94bf00e1919d6772ea",
	name: "searchVideos",
	filename: "src/lib/video-search.ts"
}, (opts) => searchVideos.__executeServer(opts));
var searchVideos = createServerFn({ method: "POST" }).validator(searchInputSchema).handler(searchVideos_createServerFn_handler, async ({ data }) => runSearch(data));
//#endregion
export { searchVideos_createServerFn_handler };
