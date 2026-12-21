import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { getApostila } from "@/data/catalog";
import { BotaoHotmart } from "@/components/botao-hotmart";
import { Capa } from "@/components/capa";
import { AvisoLegal, Masthead, SiteFooter } from "@/components/site-frame";
import { BotaoAmostra } from "@/components/botao-amostra";
import { FormOptin } from "@/components/form-optin";
import { getAmostraPdf } from "@/lib/amostra.functions";
import { JANDIRA_SEO_DESCRIPTION, JANDIRA_SEO_TITLE, absoluteUrl } from "@/config/launch";

export const Route = createFileRoute("/apostila/$slug")({
  loader: async ({ params }) => {
    const apostila = getApostila(params.slug);
    if (!apostila) throw notFound();
    const amostraPdf = await getAmostraPdf();
    return { ...apostila, amostraPdf };
  },
  head: ({ loaderData, params }) => {
    const jandira = params.slug === "jandira-auxiliar-administrativo";
    const title = jandira ? JANDIRA_SEO_TITLE : `EditalExato · ${loaderData?.title ?? "Apostila"}`;
    const description = jandira
      ? JANDIRA_SEO_DESCRIPTION
      : `Sumário e questões de amostra da apostila ${loaderData?.title ?? ""}.`;
    const canonical = absoluteUrl(`/apostila/${params.slug}`);
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:url", content: canonical },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary" },
      ],
      links: [{ rel: "canonical", href: canonical }],
    };
  },
  notFoundComponent: Missing,
  component: ApostilaPage,
});

function Missing() {
  return (
    <div className="flex min-h-screen flex-col">
      <Masthead compact />
      <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-16">
        <h1 className="uppercase text-4xl font-bold tracking-tight">Apostila não encontrada.</h1>
        <Link to="/" className="mt-8 inline-flex min-h-11 items-center gap-2 text-sm font-bold underline">
          <ArrowLeft className="size-4" aria-hidden="true" />
          Voltar ao início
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
          Início
        </Link>

        <div className="mt-6 grid gap-8 sm:grid-cols-[1fr_auto] sm:items-start">
          <div>
            <p className="text-xs font-bold tracking-widest text-accent uppercase">
              {apostila.cargo} · {apostila.banca}
            </p>
            <h1 className="uppercase mt-3 text-3xl leading-none font-bold tracking-[0.01em] text-balance sm:text-5xl">
              {apostila.title}
            </h1>
            <div className="mt-5 h-1 w-14 bg-accent" />
            <p className="mt-5 text-sm text-muted">
              {apostila.orgao} · {apostila.edital}
            </p>
            <p className="mt-1 text-sm text-muted">Autor: {apostila.autor}</p>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-pretty">{apostila.resumo}</p>
          </div>
          <Capa cargo={apostila.cargo} orgao={apostila.orgao} concurso={apostila.edital} banca={apostila.banca} escolaridade={apostila.escolaridade} prova={apostila.prova} />
        </div>

        <dl className="mt-10 grid grid-cols-2 gap-px bg-ink sm:grid-cols-4">
          {[
            ["Páginas", String(apostila.paginas)],
            ["Questões", String(apostila.questoes)],
            ["Capítulos", String(apostila.capitulos)],
            ["Tópicos do edital", String(apostila.topicos)],
          ].map(([label, value]) => (
            <div key={label} className="bg-paper px-4 py-4">
              <dt className="text-xs font-bold tracking-wide text-muted uppercase">{label}</dt>
              <dd className="mt-1 text-lg font-bold tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center">
          <BotaoHotmart />
          <BotaoAmostra url={apostila.amostraPdf.url} disponivel={apostila.amostraPdf.disponivel} />
          <p className="text-sm font-bold tabular-nums">
            {apostila.preco}
            <span className="ml-2 font-normal text-muted">PDF</span>
          </p>
        </div>

        <AvisoLegal className="mt-8 border-l-4 border-accent pl-4 font-bold" />

        <section className="mt-14" aria-labelledby="sumario">
          <h2 id="sumario" className="text-xs font-bold tracking-widest uppercase">
            Sumário
          </h2>
          {apostila.materias.map((materia) => (
            <div key={materia.nome} className="mt-6">
              <h3 className="uppercase flex items-baseline justify-between gap-4 text-lg font-bold">
                <span>{materia.nome}</span>
                <span className="text-xs font-bold text-muted tabular-nums">{materia.questoes} questões</span>
              </h3>
              <ol className="mt-2 border-t-2 border-ink">
                {materia.capitulos.map((cap) => (
                  <li
                    key={cap.num}
                    className="grid grid-cols-[2rem_1fr_auto] gap-3 border-b border-rule py-3 text-base"
                  >
                    <span className="font-bold text-accent tabular-nums">{cap.num}</span>
                    <span>{cap.titulo}</span>
                    <span className="text-sm text-muted tabular-nums">p. {cap.pagina}</span>
                  </li>
                ))}
              </ol>
            </div>
          ))}
          <div className="mt-6">
            <h3 className="uppercase text-lg font-bold">Apoio</h3>
            <ul className="mt-2 border-t-2 border-ink">
              {apostila.apoio.map((item) => (
                <li key={item.titulo} className="grid grid-cols-[1fr_auto] gap-3 border-b border-rule py-3 text-base">
                  <span>{item.titulo}</span>
                  <span className="text-sm text-muted tabular-nums">p. {item.pagina}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="mt-14" aria-labelledby="amostra">
          <h2 id="amostra" className="text-xs font-bold tracking-widest uppercase">
            5 questões de amostra
          </h2>
          <p className="mt-2 text-sm text-muted">
            Copiadas da apostila, com a numeração do material. A ordem das alternativas é a da apostila.
          </p>
          <ol className="mt-6 space-y-10">
            {apostila.amostra.map((q, index) => (
              <li key={q.n} className="border-t-2 border-ink pt-4">
                <p className="text-xs font-bold tracking-wide text-muted uppercase">
                  Amostra {index + 1} · questão {q.n} da apostila · {q.materia}
                </p>
                <p className="mt-3 text-base leading-relaxed font-bold text-pretty">{q.enunciado}</p>
                <ul className="mt-3 space-y-2">
                  {q.alternativas.map((alt, i) => (
                    <li key={alt} className="grid grid-cols-[1.75rem_1fr] gap-2 text-base">
                      <span className="font-bold tabular-nums">({"ABCDE"[i]})</span>
                      <span>{alt}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-4 border-l-4 border-accent pl-3 text-sm">
                  <span className="font-bold">Gabarito: ({q.gabarito}).</span> {q.comentario}
                </p>
              </li>
            ))}
          </ol>
        </section>

        <FormOptin slug={apostila.slug} />
      </main>
      <SiteFooter />
    </div>
  );
}
