import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { ANPD_CARGOS, ANPD_CONCURSO, ANPD_CONHECIMENTOS_BASICOS } from "@/config/anpd";
import { absoluteUrl } from "@/config/launch";
import {
  HOME_H1,
  HOME_OG_IMAGE_URL,
  HOME_SEO_DESCRIPTION,
  HOME_SEO_TITLE,
  homeJsonLd,
  jsonLdScripts,
  shareMeta,
} from "@/config/seo";
import { FRENTES_EDITORIAIS, SLOGAN } from "@/data/catalog";
import { AvisoLegal, Masthead, SiteFooter } from "@/components/site-frame";
import { FormOptin } from "@/components/form-optin";
import { LEAD_SLUG_HOME } from "@/data/catalog";

const HOME_TITLE = HOME_SEO_TITLE;
const HOME_DESCRIPTION = HOME_SEO_DESCRIPTION;

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: HOME_TITLE },
      { name: "description", content: HOME_DESCRIPTION },
      ...shareMeta({
        title: HOME_TITLE,
        description: HOME_DESCRIPTION,
        url: absoluteUrl("/"),
        image: HOME_OG_IMAGE_URL,
        imageAlt: "Capas das apostilas EditalExato para o concurso ANPD 2026/2027, uma por cargo",
      }),
    ],
    scripts: jsonLdScripts(homeJsonLd()),
    links: [{ rel: "canonical", href: absoluteUrl("/") }],
  }),
  component: Home,
});

function Home() {
  return (
    <div className="flex min-h-screen flex-col">
      <Masthead />
      <main className="flex-1">
        {/* Hero: Posicionamento estratégico */}
        <section className="mx-auto w-full max-w-5xl px-5 pt-12 pb-12 sm:pt-16 sm:pb-16">
          <p className="text-xs font-bold tracking-widest text-accent uppercase">{SLOGAN}</p>
          <h1 className="mt-4 max-w-4xl text-3xl leading-none font-bold tracking-tight uppercase text-balance sm:text-6xl">
            {HOME_H1}
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-pretty sm:text-lg">
            O EditalExato produz materiais dedicados exclusivamente ao edital e ao cargo escolhidos, em três frentes
            editoriais: <span className="font-bold">Polícia</span>, <span className="font-bold">Direito/Tribunais</span>{" "}
            e <span className="font-bold">Tecnologia</span>.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <a
              href="#anpd"
              className="inline-flex min-h-12 items-center justify-center gap-2 bg-accent px-6 text-sm font-bold tracking-wide text-paper uppercase transition-colors duration-200 hover:bg-ink"
            >
              Ver os 4 cargos da ANPD 2026/2027
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </a>
            <a
              href="#frentes"
              className="inline-flex min-h-12 items-center justify-center border-2 border-ink bg-box px-6 text-sm font-bold tracking-wide text-ink uppercase transition-colors duration-200 hover:bg-ink hover:text-paper"
            >
              Conheça as 3 frentes
            </a>
          </div>
        </section>

        {/* 3 Frentes editoriais */}
        <section id="frentes" className="border-t-2 border-ink">
          <div className="mx-auto w-full max-w-5xl px-5 py-12">
            <p className="text-xs font-bold tracking-widest text-accent uppercase">Posicionamento editorial</p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight uppercase sm:text-3xl">
              Três frentes, uma apostila por cargo
            </h2>
            <div className="mt-6 grid gap-5 sm:grid-cols-3">
              {FRENTES_EDITORIAIS.map((frente) => (
                <article key={frente.codigo} className="flex flex-col justify-between border-2 border-ink bg-box p-5">
                  <div>
                    <p className="text-xs font-bold text-accent">{frente.codigo}</p>
                    <h3 className="mt-2 text-xl font-bold uppercase">{frente.nome}</h3>
                    <p className="mt-3 text-sm leading-relaxed text-pretty text-muted">{frente.descricao}</p>
                  </div>
                  <p className="mt-5 border-t border-rule pt-3 text-xs font-bold tracking-wide uppercase">
                    {frente.status}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Vitrine principal: Concurso ANPD 2026/2027 */}
        <section id="anpd" className="border-t-2 border-ink">
          <div className="mx-auto w-full max-w-5xl px-5 py-12 sm:py-16">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-bold tracking-widest text-accent uppercase">
                  Vitrine principal · {ANPD_CONCURSO.edital}
                </p>
                <h2 className="mt-2 text-3xl font-bold tracking-tight uppercase sm:text-4xl">
                  Concurso ANPD 2026/2027
                </h2>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
                  {ANPD_CONCURSO.cargoGeral} · Banca {ANPD_CONCURSO.banca} · Lotação em {ANPD_CONCURSO.lotacao} ·
                  Provas nas 27 capitais.
                </p>
              </div>
            </div>

            {/* Faixa de números oficiais */}
            <dl className="mt-8 grid grid-cols-2 gap-px bg-ink sm:grid-cols-4">
              {[
                [ANPD_CONCURSO.remuneracao, "remuneração inicial (40h)"],
                [`${ANPD_CONCURSO.vagasImediatasTotal} + CR`, `vagas imediatas (até ${ANPD_CONCURSO.limiteAprovadosTotal} aprovados)`],
                [ANPD_CONCURSO.dataProva, "prova objetiva + discursiva"],
                ["28/12 a 25/01", `inscrições · taxa ${ANPD_CONCURSO.taxaInscricao}`],
              ].map(([valor, rotulo]) => (
                <div key={rotulo} className="bg-box px-4 py-4">
                  <dt className="text-xl font-bold tracking-tight tabular-nums sm:text-2xl">{valor}</dt>
                  <dd className="mt-1 text-xs text-muted">{rotulo}</dd>
                </div>
              ))}
            </dl>

            <p className="mt-5 text-sm">
              <Link to="/concurso-anpd-2026" className="inline-flex min-h-11 items-center font-bold underline hover:text-accent">
                Leia o resumo do edital ANPD 2026: datas, cargos e provas
              </Link>
            </p>

            {/* 4 Cards de cargos */}
            <div className="mt-8 grid gap-6 md:grid-cols-2">
              {ANPD_CARGOS.map((cargo) => (
                <article
                  key={cargo.slug}
                  className="flex flex-col justify-between border-2 border-ink bg-box p-6"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="bg-ink px-2.5 py-1 text-xs font-bold tracking-wide text-paper uppercase">
                        Cargo {cargo.numero} · {cargo.frente}
                      </span>
                      <span className="text-xs font-bold text-accent uppercase tabular-nums">
                        {cargo.vagasImediatas} vagas + CR até {cargo.limiteAprovados}
                      </span>
                    </div>

                    <h3 className="mt-4 text-2xl font-bold tracking-tight uppercase">{cargo.nome}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-pretty text-muted">{cargo.resumoEditorial}</p>

                    <dl className="mt-4 space-y-1.5 border-t border-rule pt-4 text-xs">
                      <div className="flex justify-between gap-3">
                        <dt className="font-bold text-muted uppercase">Formação</dt>
                        <dd className="text-right font-medium text-ink">{cargo.escolaridadeCurta}</dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt className="font-bold text-muted uppercase">Matérias do edital</dt>
                        <dd className="text-right font-medium text-ink tabular-nums">
                          {ANPD_CONHECIMENTOS_BASICOS.length} básicas + {cargo.materiasEspecificas.length} específicas
                        </dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt className="font-bold text-muted uppercase">Preço</dt>
                        <dd className="text-right font-bold text-ink tabular-nums">{cargo.preco}</dd>
                      </div>
                    </dl>
                  </div>

                  <div className="mt-6">
                    <Link
                      to={cargo.rota}
                      className="inline-flex min-h-12 w-full items-center justify-center gap-2 bg-accent px-5 text-sm font-bold tracking-wide text-paper uppercase transition-colors duration-200 hover:bg-ink"
                    >
                      Ver apostila ANPD · Cargo {cargo.numero}
                      <ArrowUpRight className="size-4" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>

            {/* Disclaimer obrigatório bem visível na Home */}
            <div className="mt-8 border-l-4 border-accent bg-box px-5 py-4">
              <AvisoLegal className="font-bold text-ink" />
            </div>
          </div>
        </section>

        {/* Amostra grátis em PDF */}
        <section className="border-t-2 border-ink">
          <div className="mx-auto w-full max-w-5xl px-5 py-12">
            <FormOptin slug={LEAD_SLUG_HOME} source="home" />
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
