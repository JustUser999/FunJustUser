import { Link } from "@tanstack/react-router";

export function SiteHeader() {
  return (
    <header className="flex items-center justify-between gap-4 px-4 py-5 sm:px-8">
      <Link to="/" className="group flex items-center gap-3">
        <span className="flex size-9 items-center justify-center rounded-md bg-primary text-primary-foreground">
          <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true">
            <path fill="currentColor" d="M8.4 5.6v12.8L19.2 12 8.4 5.6Z" />
          </svg>
        </span>
        <span className="flex flex-col leading-none">
          <span className="font-display text-lg tracking-tight">FunJustUser</span>
          <span className="mt-1 text-[11px] tracking-wide text-muted-foreground uppercase">
            Поиск видео
          </span>
        </span>
      </Link>
      <p className="hidden max-w-xs text-right text-xs text-muted-foreground sm:block">
        Google и Яндекс в одной ленте
      </p>
    </header>
  );
}
