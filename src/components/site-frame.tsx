import { Link } from "@tanstack/react-router";
import { AVISO_LEGAL, SLOGAN } from "@/data/catalog";
import { AUTOR } from "@/config/launch";
import { Wordmark } from "@/components/wordmark";
import { ANPD_CARGOS } from "@/config/anpd";

export function Masthead({ compact = false }: { compact?: boolean }) {
  return (
    <header className="border-b-2 border-ink bg-paper">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-4">
        <Link to="/" aria-label="EditalExato, início" className="inline-flex min-h-11 items-center">
          <Wordmark />
        </Link>
        <div className="flex items-center gap-2">
          {!compact && (
            <a
              href="/#anpd"
              className="inline-flex min-h-11 items-center bg-accent px-4 text-xs font-bold tracking-wide text-paper uppercase transition-colors duration-200 hover:bg-ink"
            >
              Cargos ANPD
            </a>
          )}
        </div>
      </div>
    </header>
  );
}

/** Aviso obrigatório. Texto único em src/data/catalog.ts; aparece no rodapé e em cada página de vendas. */
export function AvisoLegal({ className = "" }: { className?: string }) {
  return (
    <p data-testid="aviso-legal" className={"text-sm leading-relaxed text-pretty " + className}>
      {AVISO_LEGAL}
    </p>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t-2 border-ink bg-ink text-paper">
      <div className="mx-auto max-w-5xl px-5 py-8">
        <Wordmark inverted />
        <p className="mt-3 text-sm font-bold">{SLOGAN}</p>
        <p className="mt-1 text-xs">Responsável editorial: {AUTOR}</p>
        <AvisoLegal className="mt-6 max-w-3xl" />
        <nav aria-label="Concurso ANPD" className="mt-4 flex flex-wrap gap-x-4 text-xs font-bold">
          <Link to="/concurso-anpd-2026" className="inline-flex min-h-11 items-center underline">
            Resumo do edital ANPD 2026
          </Link>
          {ANPD_CARGOS.map((cargo) => (
            <Link key={cargo.slug} to={cargo.rota} className="inline-flex min-h-11 items-center underline">
              Apostila ANPD · Cargo {cargo.numero} – {cargo.nome}
            </Link>
          ))}
        </nav>
        <nav aria-label="Páginas legais" className="flex flex-wrap gap-1 text-xs font-bold">
          <Link to="/termos" className="inline-flex min-h-11 items-center pr-4 underline">
            Termos de uso
          </Link>
          <Link to="/privacidade" className="inline-flex min-h-11 items-center underline">
            Política de privacidade
          </Link>
        </nav>
      </div>
    </footer>
  );
}
