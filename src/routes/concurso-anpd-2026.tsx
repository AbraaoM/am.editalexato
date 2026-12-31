import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { ANPD_CARGOS, ANPD_CONCURSO } from "@/config/anpd";
import { OUTRAS_PAGINAS_SEO, publicPageHead } from "@/config/seo";
import { AvisoLegal, Masthead, SiteFooter } from "@/components/site-frame";
import { BotaoHotmart } from "@/components/botao-hotmart";
import { CupomAnpd15 } from "@/components/cupom-anpd15";
import { FormOptin } from "@/components/form-optin";
import { AMOSTRA_PDF_URL } from "@/config/launch";

export const Route = createFileRoute("/concurso-anpd-2026")({
  head: () => publicPageHead(OUTRAS_PAGINAS_SEO.concurso),
  component: ConcursoAnpd,
});

const c = ANPD_CONCURSO;

function ConcursoAnpd() {
  const ficha: [string, string][] = [
    ["Órgão", c.orgao],
    ["Edital", c.edital],
    ["Banca", c.banca],
    ["Cargo", c.cargoGeral],
    ["Inscrições", c.inscricoes],
    ["Taxa de inscrição", `${c.taxaInscricao} (pagamento ${c.pagamentoTaxa})`],
    ["Prova", c.aplicacaoProva],
    ["Remuneração inicial", `${c.remuneracao} (${c.jornada})`],
    ["Lotação", c.lotacao],
    ["Vagas imediatas", `${c.vagasImediatasTotal} nos 4 cargos, mais cadastro de reserva`],
  ];

  return (
    <div className="flex min-h-screen flex-col">
      <Masthead />
      <main className="flex-1">
        <section className="mx-auto w-full max-w-5xl px-5 pt-10 pb-12 sm:pt-14">
          <nav aria-label="Você está em" className="text-xs font-bold">
            <Link to="/" className="underline hover:text-accent">
              Início
            </Link>{" "}
            / Concurso ANPD 2026
          </nav>
          <h1 className="mt-6 max-w-4xl text-3xl leading-none font-bold tracking-tight uppercase text-balance sm:text-5xl">
            Concurso ANPD 2026: resumo do edital
          </h1>
          <p className="mt-5 max-w-3xl text-base leading-relaxed text-pretty sm:text-lg">
            O concurso da {c.orgao}, organizado pelo {c.banca}, oferece vagas para {c.cargoGeral}.
            As inscrições vão até 25/01/2027, às 18h, e a taxa é de {c.taxaInscricao}. A prova será
            em {c.dataProva}.
          </p>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted">
            Este resumo facilita a consulta. Em caso de diferença ou retificação, vale o edital
            oficial.
          </p>

          <h2 className="mt-10 text-2xl font-bold tracking-tight uppercase sm:text-3xl">
            Principais informações do edital ANPD 2026
          </h2>
          <dl className="mt-5 divide-y divide-rule border-2 border-ink bg-box">
            {ficha.map(([rotulo, valor]) => (
              <div key={rotulo} className="grid gap-1 px-5 py-3 sm:grid-cols-[200px_1fr] sm:gap-4">
                <dt className="text-sm font-bold">{rotulo}</dt>
                <dd className="text-sm leading-relaxed">{valor}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="border-t-2 border-ink">
          <div className="mx-auto w-full max-w-5xl px-5 py-12">
            <h2 className="text-2xl font-bold tracking-tight uppercase sm:text-3xl">
              ANPD especialista em regulação: os 4 cargos
            </h2>
            <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted sm:text-base">
              Cada cargo de {c.cargoGeral} tem uma apostila ANPD própria, organizada pelo conteúdo
              programático do edital, para a prova do {c.banca}.
            </p>
            <div className="mt-6 grid gap-6 md:grid-cols-2">
              {ANPD_CARGOS.map((cargo) => (
                <article
                  key={cargo.slug}
                  className="flex flex-col justify-between border-2 border-ink bg-box p-6"
                >
                  <div>
                    <h3 className="text-xl font-bold tracking-tight uppercase">
                      {cargo.tituloCompleto}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed">{cargo.requisito}</p>
                    <p className="mt-3 border-t border-rule pt-3 text-xs font-medium">
                      {cargo.vagasImediatas} vagas imediatas + CR até {cargo.limiteAprovados}
                    </p>
                    <p className="mt-3 text-sm font-bold">
                      Apostila em PDF: {cargo.preco} · garantia de 7 dias
                    </p>
                  </div>
                  <CupomAnpd15 />
                  <div className="mt-5 flex flex-col gap-3">
                    <BotaoHotmart
                      url={cargo.hotmartUrl}
                      cargoSlug={cargo.slug}
                      label={`Comprar apostila Cargo ${cargo.numero}`}
                      posicao="meio"
                      className="w-full"
                    />
                    <Link
                      to={cargo.rota}
                      className="inline-flex min-h-12 w-full items-center justify-center gap-2 border-2 border-ink bg-paper px-5 text-center text-sm font-bold tracking-wide text-ink uppercase transition-colors duration-200 hover:bg-ink hover:text-paper"
                    >
                      Ver apostila ANPD · Cargo {cargo.numero}
                      <ArrowUpRight className="size-4 shrink-0" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
            <p className="mt-6 text-sm leading-relaxed">
              Quer ver antes?{" "}
              <a
                href="#avisos"
                className="font-bold underline hover:text-accent"
              >
                Baixe a amostra grátis em PDF
              </a>{" "}
              ou{" "}
              <a href={AMOSTRA_PDF_URL} target="_blank" rel="noopener noreferrer" className="font-bold underline hover:text-accent">
                abra a amostra direto
              </a>
              .
            </p>
            <div className="mt-8 border-l-4 border-accent bg-box px-5 py-4">
              <AvisoLegal className="font-bold text-ink" />
            </div>
          </div>
        </section>

        <section className="border-t-2 border-ink">
          <div className="mx-auto w-full max-w-5xl px-5 py-12">
            <FormOptin slug="anpd-qualquer-formacao" source="concurso-anpd-2026" />
          </div>
        </section>

        <section className="border-t-2 border-ink">
          <div className="mx-auto w-full max-w-5xl px-5 py-12">
            <h2 className="text-2xl font-bold tracking-tight uppercase sm:text-3xl">
              Como é a prova do Cebraspe
            </h2>
            <dl className="mt-5 space-y-5 text-sm leading-relaxed sm:text-base">
              <div>
                <dt className="font-bold">Prova objetiva</dt>
                <dd className="mt-1">{c.provaObjetiva}</dd>
              </div>
              <div>
                <dt className="font-bold">Prova discursiva</dt>
                <dd className="mt-1">
                  40,00 pontos: redação de até 20 linhas sobre Conhecimentos Básicos (20,00) e
                  questão discursiva (situação-problema) de até 20 linhas sobre Conhecimentos
                  Específicos da formação (20,00). Exige nota mínima de 20,00.
                </dd>
              </div>
              <div>
                <dt className="font-bold">Avaliação de títulos</dt>
                <dd className="mt-1">{c.avaliacaoTitulos}</dd>
              </div>
              <div>
                <dt className="font-bold">Segunda etapa</dt>
                <dd className="mt-1">{c.segundaEtapa}</dd>
              </div>
            </dl>
          </div>
        </section>

        <section className="border-t-2 border-ink">
          <div className="mx-auto w-full max-w-5xl px-5 py-12">
            <h2 className="text-2xl font-bold tracking-tight uppercase sm:text-3xl">
              Cronograma do concurso ANPD
            </h2>
            <dl className="mt-5 divide-y divide-rule border-2 border-ink bg-box">
              {c.cronograma.map((item) => (
                <div
                  key={item.etapa}
                  className="grid gap-1 px-5 py-3 sm:grid-cols-[1fr_200px] sm:gap-4"
                >
                  <dt className="text-sm">{item.etapa}</dt>
                  <dd className="text-sm font-bold tabular-nums">{item.data}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-6 text-sm leading-relaxed">
              Para fazer a inscrição e acompanhar comunicados, acesse a{" "}
              <a
                href={c.paginaOficial}
                className="font-bold underline hover:text-accent"
                rel="noopener noreferrer"
              >
                página oficial do concurso ANPD no Cebraspe
              </a>
              .
            </p>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
