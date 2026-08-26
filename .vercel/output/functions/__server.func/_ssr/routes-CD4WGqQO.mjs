import { i as __toESM } from "../_runtime.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { _ as Link, v as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
import { a as object, i as number, n as array, o as string, t as _enum } from "../_libs/zod.mjs";
import { a as ExternalLink, i as Play, r as Search, t as X } from "../_libs/lucide-react.mjs";
import { n as Route } from "./router-BEx82q5G.mjs";
import { a as DialogOverlay$1, c as Slot, i as DialogDescription$1, n as DialogClose, o as DialogPortal$1, r as DialogContent$1, s as DialogTitle$1, t as Dialog$1 } from "../_libs/@radix-ui/react-dialog+[...].mjs";
import { n as TSS_SERVER_FUNCTION, r as getServerFnById, t as createServerFn } from "./ssr.mjs";
import { n as clsx, t as cva } from "../_libs/class-variance-authority+clsx.mjs";
import { t as twMerge } from "../_libs/tailwind-merge.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-CD4WGqQO.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function SiteHeader() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
		className: "flex items-center justify-between gap-4 px-4 py-5 sm:px-8",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
			to: "/",
			className: "group flex items-center gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "flex size-9 items-center justify-center rounded-md bg-primary text-primary-foreground",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
					viewBox: "0 0 24 24",
					className: "size-4",
					"aria-hidden": "true",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
						fill: "currentColor",
						d: "M8.4 5.6v12.8L19.2 12 8.4 5.6Z"
					})
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "flex flex-col leading-none",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "font-display text-lg tracking-tight",
					children: "FunJustUser"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "mt-1 text-[11px] tracking-wide text-muted-foreground uppercase",
					children: "Поиск видео"
				})]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "hidden max-w-xs text-right text-xs text-muted-foreground sm:block",
			children: "Google и Яндекс в одной ленте"
		})]
	});
}
function cn(...inputs) {
	return twMerge(clsx(inputs));
}
var buttonVariants = cva("inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-[color,background-color,box-shadow,transform,opacity] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/70 disabled:pointer-events-none disabled:opacity-40 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 active:not-disabled:scale-[0.96]", {
	variants: {
		variant: {
			default: "bg-primary text-primary-foreground hover:bg-primary/90",
			secondary: "bg-secondary text-secondary-foreground shadow-[var(--shadow-border)] hover:shadow-[var(--shadow-border-hover)]",
			ghost: "text-foreground hover:bg-accent",
			outline: "bg-transparent text-foreground shadow-[var(--shadow-border)] hover:shadow-[var(--shadow-border-hover)] hover:bg-accent/60",
			link: "text-foreground underline-offset-4 hover:underline"
		},
		size: {
			default: "h-11 px-4",
			sm: "h-9 px-3 text-xs",
			lg: "h-12 px-5",
			icon: "size-11"
		}
	},
	defaultVariants: {
		variant: "default",
		size: "default"
	}
});
var Button = import_react.forwardRef(({ className, variant, size, asChild = false, ...props }, ref) => {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(asChild ? Slot : "button", {
		className: cn(buttonVariants({
			variant,
			size,
			className
		})),
		ref,
		...props
	});
});
Button.displayName = "Button";
var Input = import_react.forwardRef(({ className, type, ...props }, ref) => {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
		type,
		className: cn("flex h-11 w-full rounded-md bg-secondary px-3 text-sm text-foreground shadow-[var(--shadow-border)] transition-[box-shadow] duration-150 placeholder:text-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/70 disabled:cursor-not-allowed disabled:opacity-40", className),
		ref,
		...props
	});
});
Input.displayName = "Input";
var SUGGESTIONS = [
	"котики",
	"футбол",
	"рецепты",
	"космос",
	"стендап",
	"природа"
];
function toggleSource(current, source) {
	if (current.includes(source)) {
		const next = current.filter((s) => s !== source);
		return next.length === 0 ? current : next;
	}
	return [...current, source];
}
function SearchPanel({ compact = false, query, exclude, sources, loading, recent = [], onQueryChange, onExcludeChange, onSourcesChange, onSubmit, onPickRecent }) {
	const [excludeDraft, setExcludeDraft] = (0, import_react.useState)("");
	function addExclude(raw) {
		const parts = raw.split(/[,;\n]/).map((p) => p.trim()).filter(Boolean);
		if (parts.length === 0) return;
		const next = [...exclude];
		for (const part of parts) if (!next.some((w) => w.toLocaleLowerCase() === part.toLocaleLowerCase())) next.push(part);
		onExcludeChange(next.slice(0, 24));
		setExcludeDraft("");
	}
	function onExcludeKey(e) {
		if (e.key === "Enter" || e.key === ",") {
			e.preventDefault();
			addExclude(excludeDraft);
		} else if (e.key === "Backspace" && excludeDraft.length === 0 && exclude.length > 0) onExcludeChange(exclude.slice(0, -1));
	}
	function handleSubmit(e) {
		e.preventDefault();
		if (excludeDraft.trim()) addExclude(excludeDraft);
		onSubmit();
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		onSubmit: handleSubmit,
		className: cn("mx-auto w-full", compact ? "max-w-5xl" : "max-w-3xl"),
		children: [
			!compact && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-8 text-center",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "stagger-in mb-3 text-xs tracking-[0.22em] text-muted-foreground uppercase",
						children: "Поиск видео"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "stagger-in font-display text-4xl leading-tight tracking-tight sm:text-6xl",
						children: "FunJustUser"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "stagger-in mx-auto mt-4 max-w-md text-sm text-muted-foreground sm:text-base",
						children: "Собираем видео из Google и Яндекса. Можно вычесть слова, которые не нужны в выдаче."
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: cn("rounded-xl bg-card p-2 shadow-[var(--shadow-border)]", compact ? "sm:p-2" : "sm:p-3"),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col gap-2 sm:flex-row",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "sr-only",
							htmlFor: "video-query",
							children: "Поисковый запрос"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative min-w-0 flex-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								id: "video-query",
								value: query,
								onChange: (e) => onQueryChange(e.target.value),
								placeholder: "Что ищем?",
								autoComplete: "off",
								className: "h-12 rounded-lg bg-secondary pl-10"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "submit",
							size: "lg",
							className: "h-12 rounded-lg px-6",
							disabled: loading || !query.trim(),
							children: loading ? "Ищем…" : "Найти"
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-2 rounded-lg bg-secondary/70 px-3 py-2",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs text-muted-foreground",
								children: "Исключить"
							}),
							exclude.map((word) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => onExcludeChange(exclude.filter((w) => w !== word)),
								className: "inline-flex h-8 items-center gap-1 rounded-full bg-background px-2.5 text-xs text-foreground shadow-[var(--shadow-border)] transition-colors hover:bg-accent",
								children: [
									word,
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-3" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "sr-only",
										children: ["убрать ", word]
									})
								]
							}, word)),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								value: excludeDraft,
								onChange: (e) => setExcludeDraft(e.target.value),
								onKeyDown: onExcludeKey,
								onBlur: () => {
									if (excludeDraft.trim()) addExclude(excludeDraft);
								},
								placeholder: exclude.length === 0 ? "слово и Enter" : "ещё слово",
								className: "h-8 min-w-32 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-subtle",
								"aria-label": "Слова, которые нужно исключить"
							})
						]
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 flex flex-wrap items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-xs text-muted-foreground",
					children: "Источники"
				}), [{
					id: "google",
					label: "Google"
				}, {
					id: "yandex",
					label: "Яндекс"
				}].map((item) => {
					const on = sources.includes(item.id);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => onSourcesChange(toggleSource(sources, item.id)),
						className: cn("inline-flex h-9 items-center rounded-full px-3 text-xs font-medium transition-[background-color,color,box-shadow] duration-150", on ? "bg-primary text-primary-foreground" : "bg-transparent text-muted-foreground shadow-[var(--shadow-border)] hover:text-foreground"),
						"aria-pressed": on,
						children: item.label
					}, item.id);
				})]
			}),
			!compact && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-8 flex flex-col gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mb-2 text-xs text-muted-foreground",
					children: "Попробовать"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex flex-wrap gap-2",
					children: SUGGESTIONS.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => {
							onQueryChange(item);
							onSubmit({ query: item });
						},
						className: "h-9 rounded-full px-3 text-sm text-foreground shadow-[var(--shadow-border)] transition-colors hover:bg-accent",
						children: item
					}, item))
				})] }), recent.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mb-2 text-xs text-muted-foreground",
					children: "Недавние"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex flex-wrap gap-2",
					children: recent.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => onPickRecent?.(item.query, item.exclude),
						className: "h-9 max-w-full truncate rounded-full px-3 text-sm text-muted-foreground shadow-[var(--shadow-border)] transition-colors hover:bg-accent hover:text-foreground",
						children: [item.query, item.exclude.length > 0 ? ` − ${item.exclude.join(", ")}` : ""]
					}, `${item.query}-${item.exclude.join(",")}`))
				})] })]
			})
		]
	});
}
var badgeVariants = cva("inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium", {
	variants: { variant: {
		default: "bg-secondary text-muted-foreground shadow-[var(--shadow-border)]",
		solid: "bg-primary text-primary-foreground",
		outline: "text-muted-foreground shadow-[var(--shadow-border)]"
	} },
	defaultVariants: { variant: "default" }
});
function Badge({ className, variant, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: cn(badgeVariants({ variant }), className),
		...props
	});
}
var SOURCE_LABEL$1 = {
	google: "Google",
	yandex: "Яндекс"
};
function VideoCard({ video, index, onOpen }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		type: "button",
		onClick: () => onOpen(video),
		className: cn("group flex flex-col overflow-hidden rounded-xl bg-card text-left shadow-[var(--shadow-border)] transition-[transform,box-shadow] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:shadow-[var(--shadow-border-hover)] hover:-translate-y-0.5", "stagger-in"),
		style: { animationDelay: `${Math.min(index, 12) * 40}ms` },
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "relative aspect-video overflow-hidden bg-secondary",
			children: [
				video.thumbnail ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: video.thumbnail,
					alt: "",
					className: "thumb size-full object-cover transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]",
					loading: "lazy"
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "flex size-full items-center justify-center text-muted-foreground",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "size-8" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "absolute inset-0 flex items-center justify-center bg-background/0 opacity-0 transition-[opacity,background-color] duration-200 group-hover:bg-background/25 group-hover:opacity-100",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "flex size-12 items-center justify-center rounded-full bg-primary text-primary-foreground",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "size-5 translate-x-px" })
					})
				}),
				video.duration && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "absolute right-2 bottom-2 rounded-sm bg-background/80 px-1.5 py-0.5 font-sans text-[11px] tabular-nums text-foreground",
					children: video.duration
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "flex flex-1 flex-col gap-2 p-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "flex flex-wrap gap-1.5",
					children: [video.sources.map((source) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
						variant: "outline",
						children: SOURCE_LABEL$1[source] ?? source
					}, source)), video.host && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
						variant: "default",
						children: video.host
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "line-clamp-2 font-medium leading-snug",
					children: video.title
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "mt-auto line-clamp-1 text-xs text-muted-foreground",
					children: [
						video.channel,
						video.views,
						video.published
					].filter(Boolean).join(" · ")
				})
			]
		})]
	});
}
function Skeleton({ className, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: cn("animate-pulse rounded-md bg-secondary", className),
		...props
	});
}
function VideoResults({ loading, loadingMore, result, filter, onFilter, onOpen, onLoadMore }) {
	if (loading && !result) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3",
		children: Array.from({ length: 6 }).map((_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "overflow-hidden rounded-xl bg-card shadow-[var(--shadow-border)]",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "aspect-video rounded-none" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2 p-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-3 w-24" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-4 w-full" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-4 w-2/3" })
				]
			})]
		}, i))
	});
	if (!result) return null;
	const videos = filter === "all" ? result.videos : result.videos.filter((v) => v.sources.includes(filter));
	const canLoadMore = Boolean(result.next.google || typeof result.next.yandex === "number");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "flex flex-col gap-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-display text-2xl tracking-tight",
					children: "Результаты"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-muted-foreground",
					children: result.videos.length === 0 ? "Ничего не нашлось. Попробуйте другой запрос или уберите исключения." : `${result.videos.length} видео · Google ${result.googleCount} · Яндекс ${result.yandexCount}`
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex flex-wrap gap-2",
					children: [
						{
							id: "all",
							label: "Все"
						},
						{
							id: "google",
							label: "Google"
						},
						{
							id: "yandex",
							label: "Яндекс"
						}
					].map((tab) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => onFilter(tab.id),
						className: filter === tab.id ? "h-9 rounded-full bg-primary px-3 text-xs font-medium text-primary-foreground" : "h-9 rounded-full px-3 text-xs font-medium text-muted-foreground shadow-[var(--shadow-border)] hover:text-foreground",
						children: tab.label
					}, tab.id))
				})]
			}),
			result.errors.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "rounded-lg bg-card px-4 py-3 text-sm text-muted-foreground shadow-[var(--shadow-border)]",
				children: result.errors.map((err) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: err.message }, err.source))
			}),
			videos.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3",
				children: videos.map((video, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VideoCard, {
					video,
					index,
					onOpen
				}, video.id))
			}),
			canLoadMore && onLoadMore && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex justify-center pt-2",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "outline",
					onClick: onLoadMore,
					disabled: loadingMore,
					children: loadingMore ? "Загружаем…" : "Ещё видео"
				})
			})
		]
	});
}
var Dialog = Dialog$1;
var DialogPortal = DialogPortal$1;
var DialogOverlay = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogOverlay$1, {
	ref,
	className: cn("fixed inset-0 z-50 bg-background/80 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0", className),
	...props
}));
DialogOverlay.displayName = DialogOverlay$1.displayName;
var DialogContent = import_react.forwardRef(({ className, children, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogPortal, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogOverlay, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent$1, {
	ref,
	className: cn("fixed top-1/2 left-1/2 z-50 grid w-[min(960px,calc(100%-1.5rem))] -translate-x-1/2 -translate-y-1/2 gap-4 rounded-xl bg-card p-3 text-card-foreground shadow-[var(--shadow-border)] outline-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95", className),
	...props,
	children: [children, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogClose, {
		className: "absolute top-3 right-3 flex size-11 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/70 focus-visible:outline-none",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "sr-only",
			children: "Закрыть"
		})]
	})]
})] }));
DialogContent.displayName = DialogContent$1.displayName;
function DialogHeader({ className, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: cn("flex flex-col gap-1 px-2 pt-1 pr-12", className),
		...props
	});
}
function DialogTitle({ className, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle$1, {
		className: cn("font-display text-lg leading-snug font-medium tracking-tight", className),
		...props
	});
}
function DialogDescription({ className, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription$1, {
		className: cn("text-sm text-muted-foreground", className),
		...props
	});
}
var SOURCE_LABEL = {
	google: "Google",
	yandex: "Яндекс"
};
function VideoPlayerDialog({ video, onClose }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open: !!video,
		onOpenChange: (open) => !open && onClose(),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogContent, {
			className: "overflow-hidden p-3 sm:p-4",
			children: video && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "overflow-hidden rounded-lg bg-secondary",
					children: video.embedUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "aspect-video",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("iframe", {
							src: video.embedUrl,
							title: video.title,
							className: "size-full",
							allow: "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen",
							allowFullScreen: true,
							referrerPolicy: "strict-origin-when-cross-origin"
						})
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
						href: video.url,
						target: "_blank",
						rel: "noreferrer",
						className: "relative block aspect-video",
						children: [video.thumbnail && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: video.thumbnail,
							alt: "",
							className: "thumb size-full object-cover"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "absolute inset-0 flex items-center justify-center bg-background/40 text-sm font-medium",
							children: "Открыть на источнике"
						})]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: video.title }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, {
					asChild: true,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-2 pt-1",
						children: [
							video.sources.map((source) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
								variant: "outline",
								children: SOURCE_LABEL[source]
							}, source)),
							video.host && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, { children: video.host }),
							video.channel && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: video.channel }),
							video.views && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: video.views }),
							video.published && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: video.published })
						]
					})
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
					href: video.url,
					target: "_blank",
					rel: "noreferrer",
					className: "inline-flex h-11 items-center gap-2 self-start rounded-md px-3 text-sm text-foreground shadow-[var(--shadow-border)] transition-colors hover:bg-accent",
					children: ["Открыть оригинал", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "size-4" })]
				})
			] })
		})
	});
}
var KEY = "fju:recent";
var MAX = 8;
function readRecentSearches() {
	if (typeof window === "undefined") return [];
	try {
		const raw = window.localStorage.getItem(KEY);
		if (!raw) return [];
		const parsed = JSON.parse(raw);
		if (!Array.isArray(parsed)) return [];
		return parsed.filter((item) => {
			return !!item && typeof item === "object" && typeof item.query === "string" && Array.isArray(item.exclude);
		}).slice(0, MAX);
	} catch {
		return [];
	}
}
function pushRecentSearch(query, exclude) {
	const next = {
		query: query.trim(),
		exclude,
		at: Date.now()
	};
	if (!next.query) return readRecentSearches();
	const list = [next, ...readRecentSearches().filter((item) => item.query.toLocaleLowerCase() !== next.query.toLocaleLowerCase() || item.exclude.join("|") !== next.exclude.join("|"))].slice(0, MAX);
	window.localStorage.setItem(KEY, JSON.stringify(list));
	return list;
}
var createSsrRpc = (functionId) => {
	const url = "/_serverFn/" + functionId;
	const serverFnMeta = { id: functionId };
	const fn = async (...args) => {
		return (await getServerFnById(functionId, { origin: "server" }))(...args);
	};
	return Object.assign(fn, {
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
function mergeVideoPages(current, incoming) {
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
	for (const video of current) take(video);
	for (const video of incoming) take(video);
	return order.map((key) => map.get(key));
}
var searchVideos = createServerFn({ method: "POST" }).validator(searchInputSchema).handler(createSsrRpc("e02272bf9cb04c89c0f9e937c25f55d3d0ec2d3e937c1f94bf00e1919d6772ea"));
function parseExclude(value) {
	if (!value) return [];
	return value.split(",").map((w) => w.trim()).filter(Boolean).slice(0, 24);
}
function sourcesFromParam(src) {
	if (src === "google") return ["google"];
	if (src === "yandex") return ["yandex"];
	return ["google", "yandex"];
}
function paramFromSources(sources) {
	if (sources.length === 1) return sources[0];
}
function Home() {
	const navigate = useNavigate({ from: "/" });
	const params = Route.useSearch();
	const [query, setQuery] = (0, import_react.useState)(params.q ?? "");
	const [exclude, setExclude] = (0, import_react.useState)(parseExclude(params.exclude));
	const [sources, setSources] = (0, import_react.useState)(sourcesFromParam(params.src));
	const [loading, setLoading] = (0, import_react.useState)(false);
	const [loadingMore, setLoadingMore] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)(null);
	const [result, setResult] = (0, import_react.useState)(null);
	const [filter, setFilter] = (0, import_react.useState)("all");
	const [active, setActive] = (0, import_react.useState)(null);
	const [recent, setRecent] = (0, import_react.useState)([]);
	const requestId = (0, import_react.useRef)(0);
	(0, import_react.useEffect)(() => {
		setRecent(readRecentSearches());
	}, []);
	(0, import_react.useEffect)(() => {
		setQuery(params.q ?? "");
		setExclude(parseExclude(params.exclude));
		setSources(sourcesFromParam(params.src));
	}, [
		params.q,
		params.exclude,
		params.src
	]);
	(0, import_react.useEffect)(() => {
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
		searchVideos({ data: {
			query: q,
			exclude: excludeList,
			sources: sourcesFromParam(params.src)
		} }).then((payload) => {
			if (current !== requestId.current) return;
			setResult(payload);
			setRecent(pushRecentSearch(q, excludeList));
		}).catch(() => {
			if (current !== requestId.current) return;
			setError("Не получилось выполнить поиск. Попробуйте ещё раз.");
			setResult(null);
		}).finally(() => {
			if (current !== requestId.current) return;
			setLoading(false);
		});
	}, [
		params.q,
		params.exclude,
		params.src
	]);
	function commitSearch(nextQuery = query, nextExclude = exclude, nextSources = sources) {
		const q = nextQuery.trim();
		if (!q) return;
		navigate({ search: {
			q,
			exclude: nextExclude.length > 0 ? nextExclude.join(",") : void 0,
			src: paramFromSources(nextSources)
		} });
	}
	async function loadMore() {
		if (!result || loadingMore) return;
		const q = (params.q ?? query).trim();
		if (!q) return;
		const nextSources = [];
		if (result.next.google) nextSources.push("google");
		if (typeof result.next.yandex === "number") nextSources.push("yandex");
		if (nextSources.length === 0) return;
		setLoadingMore(true);
		try {
			const more = await searchVideos({ data: {
				query: q,
				exclude: parseExclude(params.exclude),
				sources: nextSources,
				googleContinuation: result.next.google,
				yandexPage: result.next.yandex
			} });
			setResult((prev) => {
				if (!prev) return more;
				const videos = mergeVideoPages(prev.videos, more.videos);
				return {
					...more,
					videos,
					googleCount: videos.filter((v) => v.sources.includes("google")).length,
					yandexCount: videos.filter((v) => v.sources.includes("yandex")).length
				};
			});
		} catch {
			setError("Не получилось подгрузить ещё видео.");
		} finally {
			setLoadingMore(false);
		}
	}
	const hasQuery = Boolean(params.q?.trim());
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex min-h-screen flex-col",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteHeader, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
				className: "mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 pb-16 sm:px-8",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SearchPanel, {
						compact: hasQuery,
						query,
						exclude,
						sources,
						loading,
						recent,
						onQueryChange: setQuery,
						onExcludeChange: setExclude,
						onSourcesChange: setSources,
						onSubmit: (next) => commitSearch(next?.query ?? query, next?.exclude ?? exclude, sources),
						onPickRecent: (q, words) => {
							setQuery(q);
							setExclude(words);
							commitSearch(q, words, sources);
						}
					}),
					error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-6 rounded-lg bg-card px-4 py-3 text-sm text-muted-foreground shadow-[var(--shadow-border)]",
						children: error
					}),
					hasQuery && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-10",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VideoResults, {
							loading,
							loadingMore,
							result,
							filter,
							onFilter: setFilter,
							onOpen: setActive,
							onLoadMore: loadMore
						})
					}),
					!hasQuery && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
						className: "mx-auto mt-16 grid w-full max-w-3xl gap-3 sm:grid-cols-3",
						children: [
							{
								title: "Два поисковика",
								text: "Запрос уходит в Google Video и Яндекс.Видео одновременно."
							},
							{
								title: "Минус-слова",
								text: "Исключения вычитаются из запроса и ещё раз фильтруют заголовки."
							},
							{
								title: "Одна лента",
								text: "Результаты смешиваются, дубли схлопываются, можно смотреть сразу."
							}
						].map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
							className: "rounded-xl bg-card p-4 shadow-[var(--shadow-border)]",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-display text-lg tracking-tight",
								children: item.title
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-sm text-muted-foreground",
								children: item.text
							})]
						}, item.title))
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("footer", {
				className: "px-4 py-6 text-center text-xs text-subtle sm:px-8",
				children: "FunJustUser собирает публичную видеовыдачу Google и Яндекса. Google Video опирается на индекс YouTube."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(VideoPlayerDialog, {
				video: active,
				onClose: () => setActive(null)
			})
		]
	});
}
//#endregion
export { Home as component };
