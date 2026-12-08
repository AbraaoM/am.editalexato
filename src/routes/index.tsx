import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, Search } from "lucide-react";
import { APOSTILAS, AREAS, type Apostila, type Area, areaLabel } from "@/data/catalog";
import { listApostilas } from "@/lib/catalog.functions";
import { Masthead, SiteFooter } from "@/components/site-frame";

export const Route = createFileRoute("/")({
  loader: () => listApostilas(),
  component: Home,
});

function lowestPrice(items: Apostila[]) {
  const values = items.map((item) => Number(item.price.replace(/\D/g, ""))).filter((n) => n > 0);
  return values.length ? Math.min(...values) : 0;
}

function Home() {
  const catalog = Route.useLoaderData();
  const source = catalog.length > 0 ? catalog : APOSTILAS;
  const [query, setQuery] = useState("");
  const [area, setArea] = useState<Area | "todas">("todas");
  const from = lowestPrice(source);
  const questions = source.reduce((sum, item) => sum + item.questions, 0);

  const list = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return source.filter((item) => {
      if (area !== "todas" && item.area !== area) return false;
      if (!needle) return true;
      const hay = `${item.title} ${item.cargo} ${item.orgao} ${item.banca} ${item.edital}`.toLowerCase();
      return hay.includes(needle);
    });
  }, [query, area, source]);

  return (
    <div className="flex min-h-screen flex-col">
      <Masthead />
      <main className="flex-1">
        <section className="mx-auto w-full max-w-5xl px-5 pt-10 pb-12 sm:pt-16 sm:pb-16">
          <p className="text-xs font-bold tracking-widest text-accent uppercase">Apostilas de concurso</p>
          <h1 className="mt-4 max-w-4xl text-5xl leading-none font-extrabold tracking-tight text-balance sm:text-7xl">
            Pare de estudar o que não cai.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-pretty">
            Material fechado no seu edital, questões no estilo da banca e PDF na hora. Sem capítulo extra. Sem apostila genérica.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <a
              href="#vitrine"
              className="inline-flex min-h-12 items-center justify-center bg-accent px-6 text-sm font-extrabold tracking-wide text-paper uppercase transition-colors duration-200 hover:bg-ink"
            >
              Escolher minha apostila
            </a>
            <p className="text-sm font-bold">
              A partir de <span className="tabular-nums">R$ {from}</span>
              <span className="ml-2 font-medium text-muted">pagamento no Hotmart</span>
            </p>
          </div>

          <dl className="mt-12 grid grid-cols-3 gap-px bg-ink">
            {[
              [String(APOSTILAS.length), "editais prontos"],
              [String(questions), "questões comentadas"],
              [`R$ ${from}`, "para começar"],
            ].map(([value, label]) => (
              <div key={label} className="bg-paper px-3 py-4 sm:px-5">
                <dt className="text-2xl font-extrabold tracking-tight tabular-nums sm:text-3xl">{value}</dt>
                <dd className="mt-1 text-xs font-medium text-muted sm:text-sm">{label}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="border-y-2 border-ink">
          <div className="mx-auto grid w-full max-w-5xl sm:grid-cols-2">
            <div className="px-5 py-8 sm:py-10 sm:pr-10">
              <p className="text-xs font-bold tracking-widest text-muted uppercase">O caminho longo</p>
              <h2 className="mt-3 text-2xl font-extrabold tracking-tight">Apostila genérica.</h2>
              <ul className="mt-5 space-y-3 text-sm text-muted">
                <li>Capítulo que o edital não pede.</li>
                <li>Questão de outra banca, outro cargo.</li>
                <li>Você descobre o furo na véspera.</li>
              </ul>
            </div>
            <div className="bg-ink px-5 py-8 text-paper sm:py-10 sm:pl-10">
              <p className="text-xs font-bold tracking-widest text-accent uppercase">EditalExato</p>
              <h2 className="mt-3 text-2xl font-extrabold tracking-tight">Só o que a prova cobra.</h2>
              <ul className="mt-5 space-y-3 text-sm">
                <li>Conteúdo na ordem do edital.</li>
                <li>Questões no estilo de quem corrige.</li>
                <li>Compra, baixa o PDF e estuda.</li>
              </ul>
            </div>
          </div>
        </section>

        <section className="mx-auto w-full max-w-5xl px-5 py-14">
          <h2 className="max-w-2xl text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">
            Três coisas. Nada de curso de 400 horas.
          </h2>
          <div className="mt-8 grid gap-8 sm:grid-cols-3">
            {[
              ["01", "Fechado no edital", "O que não está no conteúdo programático não entra no PDF."],
              ["02", "Estilo da banca", "Questões e simulados escritos como a prova que você vai fazer."],
              ["03", "Compra direta", "Cada material tem página própria e botão para o Hotmart."],
            ].map(([n, title, copy]) => (
              <div key={n} className="border-t-2 border-ink pt-4">
                <p className="text-xs font-bold text-accent">{n}</p>
                <h3 className="mt-2 text-lg font-extrabold">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-pretty text-muted">{copy}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="vitrine" className="scroll-mt-6 border-t-2 border-ink">
          <div className="mx-auto w-full max-w-5xl px-5 py-12 sm:py-14">
            <p className="text-xs font-bold tracking-widest text-accent uppercase">Vitrine</p>
            <h2 className="mt-3 max-w-2xl text-3xl font-extrabold tracking-tight text-balance sm:text-5xl">
              Escolha o edital. Leve o PDF.
            </h2>

            <div className="mt-8 flex flex-col gap-4 border-y-2 border-ink py-4 sm:flex-row sm:items-center">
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
          </div>
        </section>

        <section className="bg-accent text-paper">
          <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-5 py-12 sm:flex-row sm:items-end sm:justify-between sm:py-16">
            <div>
              <h2 className="max-w-xl text-3xl font-extrabold tracking-tight text-balance sm:text-5xl">
                A prova tem data. O material, não precisa esperar.
              </h2>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-pretty">
                Escolhe o edital, paga no Hotmart e baixa o PDF. Sério, direto, sem aula infinita.
              </p>
            </div>
            <a
              href="#vitrine"
              className="inline-flex min-h-12 shrink-0 items-center justify-center bg-ink px-6 text-sm font-extrabold tracking-wide text-paper uppercase transition-colors duration-200 hover:bg-paper hover:text-ink"
            >
              Ver preços
            </a>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
