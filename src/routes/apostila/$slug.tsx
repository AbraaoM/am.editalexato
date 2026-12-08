import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { areaLabel } from "@/data/catalog";
import { loadApostila } from "@/lib/catalog.functions";
import { Masthead, SiteFooter } from "@/components/site-frame";

export const Route = createFileRoute("/apostila/$slug")({
  loader: async ({ params }) => {
    const apostila = await loadApostila({ data: params.slug });
    if (!apostila) throw notFound();
    return apostila;
  },
  notFoundComponent: Missing,
  component: ApostilaPage,
});

function Missing() {
  return (
    <div className="flex min-h-screen flex-col">
      <Masthead compact />
      <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-16">
        <h1 className="text-4xl font-extrabold tracking-tight">Apostila não encontrada.</h1>
        <Link to="/" className="mt-8 inline-flex min-h-11 items-center gap-2 text-sm font-bold underline">
          <ArrowLeft className="size-4" aria-hidden="true" />
          Voltar à vitrine
        </Link>
      </main>
      <SiteFooter />
    </div>
  );
}

function ApostilaPage() {
  const apostila = Route.useLoaderData();

  return (
    <div className="flex min-h-screen flex-col">
      <Masthead compact />
      <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-10 sm:py-14">
        <Link to="/" className="inline-flex min-h-11 items-center gap-2 text-sm font-bold">
          <ArrowLeft className="size-4" aria-hidden="true" />
          Todas as apostilas
        </Link>

        <p className="mt-8 text-xs font-bold tracking-widest text-accent uppercase">
          {areaLabel(apostila.area)} · {apostila.banca}
        </p>
        <h1 className="mt-3 text-4xl leading-none font-extrabold tracking-tight text-balance sm:text-6xl">
          {apostila.title}
        </h1>
        <div className="mt-5 h-1 w-14 bg-accent" />
        <p className="mt-5 text-sm text-muted">
          {apostila.orgao} · {apostila.cargo}
        </p>
        <p className="mt-6 max-w-xl text-lg leading-relaxed text-pretty">{apostila.summary}</p>

        <dl className="mt-10 grid grid-cols-2 gap-px bg-ink sm:grid-cols-4">
          {[
            ["Edital", apostila.edital],
            ["Questões", String(apostila.questions)],
            ["Capítulos", String(apostila.chapters)],
            ["Simulados", String(apostila.simulations)],
          ].map(([label, value]) => (
            <div key={label} className="bg-paper px-4 py-4">
              <dt className="text-xs font-bold tracking-wide text-muted uppercase">{label}</dt>
              <dd className="mt-1 text-lg font-extrabold tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center">
          <a
            href={apostila.hotmartUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-12 items-center justify-center gap-2 bg-ink px-6 text-sm font-extrabold tracking-wide text-paper uppercase transition-colors duration-200 hover:bg-accent"
          >
            Comprar no Hotmart
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </a>
          <p className="text-sm font-bold tabular-nums">
            {apostila.price}
            <span className="ml-2 font-medium text-muted">PDF</span>
          </p>
        </div>

        <section className="mt-14">
          <h2 className="text-xs font-bold tracking-widest uppercase">O que entra no PDF</h2>
          <ol className="mt-4 border-t-2 border-ink">
            {apostila.items.map((item, index) => (
              <li
                key={item}
                className="grid grid-cols-[auto_1fr] gap-4 border-b-2 border-ink py-4 text-base"
              >
                <span className="font-bold text-accent tabular-nums">{String(index + 1).padStart(2, "0")}</span>
                <span>{item}</span>
              </li>
            ))}
          </ol>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
