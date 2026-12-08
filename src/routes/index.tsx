import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, Search } from "lucide-react";
import { APOSTILAS, AREAS, type Area, areaLabel } from "@/data/catalog";
import { Masthead, SiteFooter } from "@/components/site-frame";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  const [query, setQuery] = useState("");
  const [area, setArea] = useState<Area | "todas">("todas");

  const list = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return APOSTILAS.filter((item) => {
      if (area !== "todas" && item.area !== area) return false;
      if (!needle) return true;
      const hay = `${item.title} ${item.cargo} ${item.orgao} ${item.banca} ${item.edital}`.toLowerCase();
      return hay.includes(needle);
    });
  }, [query, area]);

  return (
    <div className="flex min-h-screen flex-col">
      <Masthead />
      <main className="mx-auto w-full max-w-5xl flex-1 px-5 py-10 sm:py-14">
        <p className="text-xs font-bold tracking-widest text-accent uppercase">Vitrine</p>
        <h1 className="mt-3 max-w-3xl text-4xl leading-none font-extrabold tracking-tight text-balance sm:text-6xl">
          Material feito na medida do seu edital.
        </h1>
        <p className="mt-5 max-w-xl text-base leading-relaxed text-pretty text-muted">
          Apostilas item a item, questões no estilo da banca e um hotsite para cada edital. Sem conteúdo genérico.
        </p>

        <div className="mt-10 flex flex-col gap-4 border-y-2 border-ink py-4 sm:flex-row sm:items-center">
          <label className="flex min-h-11 flex-1 items-center gap-3">
            <Search className="size-4 shrink-0" aria-hidden="true" />
            <span className="sr-only">Buscar apostila</span>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Órgão, cargo ou banca"
              className="w-full bg-transparent text-base outline-none placeholder:text-muted"
            />
          </label>
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filtrar por área">
            {AREAS.map((item) => {
              const active = area === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setArea(item.id)}
                  className={
                    "min-h-11 border-2 border-ink px-3 text-xs font-bold tracking-wide uppercase transition-colors duration-200 " +
                    (active ? "bg-ink text-paper" : "bg-paper text-ink hover:bg-rule")
                  }
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        {list.length === 0 ? (
          <p className="py-16 text-muted">Nenhuma apostila com esse recorte.</p>
        ) : (
          <ul className="divide-y-2 divide-ink border-b-2 border-ink">
            {list.map((item, index) => (
              <li key={item.slug}>
                <Link
                  to="/apostila/$slug"
                  params={{ slug: item.slug }}
                  className="group grid grid-cols-[auto_1fr_auto] items-start gap-4 py-6 sm:items-center sm:gap-8"
                >
                  <span className="pt-1 text-xs font-bold text-muted tabular-nums sm:pt-0">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-xl font-extrabold tracking-tight text-balance sm:text-2xl">
                      {item.title}
                    </span>
                    <span className="mt-1 block text-sm text-muted">
                      {item.edital} · {item.banca} · {areaLabel(item.area)}
                    </span>
                  </span>
                  <span className="flex items-center gap-2 pt-1 sm:pt-0">
                    <span className="text-sm font-bold tabular-nums">{item.price}</span>
                    <ArrowUpRight
                      className="size-5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}

        <section className="mt-16 grid gap-8 sm:grid-cols-3">
          {[
            ["01", "O edital", "O material segue a ordem do conteúdo programático. O que não cai, não entra."],
            ["02", "A banca", "Questões escritas no estilo de quem vai corrigir a prova, com gabarito comentado."],
            ["03", "O hotsite", "Cada apostila tem página própria e um botão direto para o Hotmart."],
          ].map(([n, title, copy]) => (
            <div key={n} className="border-t-2 border-ink pt-4">
              <p className="text-xs font-bold text-accent">{n}</p>
              <h2 className="mt-2 text-lg font-extrabold">{title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-pretty text-muted">{copy}</p>
            </div>
          ))}
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
