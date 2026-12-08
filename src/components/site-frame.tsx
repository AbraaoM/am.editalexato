import { Link } from "@tanstack/react-router";

export function Masthead({ compact = false }: { compact?: boolean }) {
  return (
    <header className="border-b-2 border-ink">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-4">
        <Link to="/" className="group flex items-center gap-3">
          <span className="block h-8 w-1.5 bg-accent" aria-hidden="true" />
          <span className="text-lg font-extrabold tracking-tight">EDITALEXATO</span>
        </Link>
        {!compact && (
          <p className="hidden text-xs font-medium tracking-wide text-muted uppercase sm:block">
            Material para o seu edital
          </p>
        )}
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t-2 border-ink">
      <div className="mx-auto flex max-w-5xl flex-col gap-2 px-5 py-8 sm:flex-row sm:items-end sm:justify-between">
        <p className="text-sm font-bold tracking-tight">Sério. Direto. Sem enfeite.</p>
        <p className="text-xs text-muted">EditalExato · vitrine de apostilas</p>
      </div>
    </footer>
  );
}
