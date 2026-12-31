import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowUpRight, Download } from "lucide-react";
import {
  ANPD_CARGOS,
  ANPD_CONCURSO,
  ANPD_CONHECIMENTOS_BASICOS,
  type AnpdCargo,
  type MateriaOficial,
} from "@/config/anpd";
import {
  AMOSTRA_CONTEUDO,
  CONTEUDO_APOSTILA,
  FRASE_CERTO_ERRADO,
  FRASE_ENTREGA,
  FRASE_POS_EDITAL,
} from "@/config/conteudo-apostila";
import { AUTOR } from "@/config/launch";
import { cargoFaq, cargoH1 } from "@/config/seo";
import { SLOGAN } from "@/data/catalog";
import { BotaoHotmart } from "@/components/botao-hotmart";
import { Capa } from "@/components/capa";
import { CupomAnpd15 } from "@/components/cupom-anpd15";
import { FormOptin } from "@/components/form-optin";
import { AvisoLegal, Masthead, SiteFooter } from "@/components/site-frame";

function ListaMaterias({
  titulo,
  subtitulo,
  materias,
  prefixo,
}: {
  titulo: string;
  subtitulo: string;
  materias: MateriaOficial[];
  prefixo: string;
}) {
  return (
    <div>
      <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
        <h3 className="text-lg font-bold tracking-tight uppercase">{titulo}</h3>
        <p className="text-xs font-bold tracking-wide text-muted uppercase">{subtitulo}</p>
      </div>
      <div className="mt-4 divide-y-2 divide-ink border-2 border-ink bg-box">
        {materias.map((m, idx) => (
          <details key={m.nome} open={idx === 0} className="group">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-left hover:bg-paper">
              <div>
                <p className="text-xs font-bold text-accent uppercase">
                  {prefixo} {String(idx + 1).padStart(2, "0")}
                </p>
                <p className="mt-0.5 text-sm font-bold text-ink uppercase sm:text-base">{m.nome}</p>
              </div>
              <span className="shrink-0 border border-ink px-2 py-1 text-xs font-bold tabular-nums uppercase">
                {m.topicos.length} itens
              </span>
            </summary>
            <ul className="space-y-2 border-t border-rule bg-paper px-5 py-4 text-sm leading-relaxed text-ink">
              {m.topicos.map((topico, tIdx) => (
                <li key={`${idx}-${tIdx}`} className="border-l-2 border-rule pl-3 text-pretty">
                  {topico}
                </li>
              ))}
            </ul>
          </details>
        ))}
      </div>
    </div>
  );
}

/**
 * Texto do bloco da amostra grátis, igual nas 4 páginas e na home. O PDF da amostra (6 páginas) traz
 * Conhecimentos Básicos comuns aos 4 cargos e questões comentadas do Cargo 3.
 */
function descricaoAmostra(): string {
  return `Amostra grátis: ${AMOSTRA_CONTEUDO}. O download do PDF é liberado na hora, aqui mesmo, sem cadastro. Se quiser receber avisos sobre retificações do Edital nº 1/2026 da ANPD e novos editais, informe seu e-mail e marque a autorização (opcional).`;
}

/** Último dia de inscrição, lido do período oficial em ANPD_CONCURSO.inscricoes. */
const FIM_INSCRICOES = ANPD_CONCURSO.inscricoes.match(/a (\d{2}\/\d{2}\/\d{4})/)?.[1] ?? "";

/** Garantia em destaque, sempre junto do preço. */
export function GarantiaSeteDias({ className = "" }: { className?: string }) {
  return (
    <span
      data-testid="garantia-7-dias"
      className={
        "inline-flex items-center border-2 border-ink bg-paper px-2 py-0.5 text-xs font-bold tracking-wide text-ink uppercase " +
        className
      }
    >
      Garantia de 7 dias
    </span>
  );
}

/** Bloco de compra repetido no meio e no fim da página, com o mesmo botão/link Hotmart do cargo. */
export function BlocoCompraRepetido({ cargo, posicao }: { cargo: AnpdCargo; posicao: "meio" | "fim" }) {
  return (
    <section
      aria-label={`Comprar a apostila do Cargo ${cargo.numero}`}
      data-testid={`bloco-compra-${posicao}`}
      className="border-t-2 border-ink bg-box"
    >
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-5 px-5 py-10 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold tracking-widest text-accent uppercase">
            Apostila Cargo {cargo.numero} · {cargo.nome}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <p className="text-2xl font-bold tabular-nums">{cargo.preco}</p>
            <GarantiaSeteDias />
          </div>
          <CupomAnpd15 />
          <p className="mt-2 text-xs font-bold text-ink">{FRASE_ENTREGA}</p>
          <p className="mt-1 text-xs font-bold text-ink">{FRASE_POS_EDITAL}</p>
          <p className="mt-1 text-xs text-muted">Material independente, não oficial.</p>
        </div>
        <BotaoHotmart
          url={cargo.hotmartUrl}
          cargoSlug={cargo.slug}
          label={`Comprar apostila Cargo ${cargo.numero}`}
          fallbackHref="#avisos"
          fallbackLabel="Avise-me quando o checkout abrir"
          posicao={posicao}
          className="shrink-0"
        />
      </div>
    </section>
  );
}

const PREVIAS = [
  {
    src: "/amostras/previa/previa-1-apresentacao.webp",
    legenda: "Capa da amostra grátis, com o que vem no PDF",
  },
  {
    src: "/amostras/previa/previa-2-conteudo.webp",
    legenda: "Conteúdo organizado pelos itens do edital, com foco nas pegadinhas do Cebraspe",
  },
  {
    src: "/amostras/previa/previa-3-questoes-comentadas.webp",
    legenda: "Questões no padrão Certo/Errado do Cebraspe, com gabarito comentado",
  },
] as const;

/** Conteúdo real da apostila do cargo, com números conferidos no PDF entregue. */
export function OQueVemNaApostila({ cargo }: { cargo: AnpdCargo }) {
  const c = CONTEUDO_APOSTILA[cargo.slug];
  const totalMaterias = c.materiasBasicas + c.materiasEspecificas;
  const itens: [string, string][] = [
    [`${c.paginas} páginas`, "apostila em PDF"],
    [
      `${c.questoesComentadas} questões comentadas`,
      c.certoErradoComentado ? "padrão Certo/Errado do Cebraspe, com gabarito comentado" : "com gabarito comentado",
    ],
    [
      `${totalMaterias} matérias`,
      `${c.materiasBasicas} de Conhecimentos Básicos + ${c.materiasEspecificas} de Conhecimentos Específicos do cargo`,
    ],
  ];
  return (
    <section
      id="o-que-vem-na-apostila"
      aria-labelledby="o-que-vem-heading"
      data-testid="o-que-vem-na-apostila"
      className="border-t-2 border-ink"
    >
      <div className="mx-auto w-full max-w-5xl px-5 py-12">
        <p className="text-xs font-bold tracking-widest text-accent uppercase">
          Apostila do Cargo {cargo.numero} · {cargo.nome}
        </p>
        <h2 id="o-que-vem-heading" className="mt-2 text-2xl font-bold tracking-tight uppercase sm:text-3xl">
          O que vem na apostila
        </h2>
        <dl className="mt-6 grid gap-px bg-ink sm:grid-cols-3">
          {itens.map(([valor, rotulo]) => (
            <div key={valor} className="bg-box px-4 py-4">
              <dt className="text-xl font-bold tracking-tight tabular-nums sm:text-2xl">{valor}</dt>
              <dd className="mt-1 text-xs text-muted">{rotulo}</dd>
            </div>
          ))}
        </dl>
        <ul className="mt-6 space-y-2 text-sm leading-relaxed text-ink">
          <li className="border-l-2 border-rule pl-3">
            Resumo executivo do concurso: vagas, cronograma e estrutura da prova.
          </li>
          <li className="border-l-2 border-rule pl-3">
            Cada matéria organizada pelos tópicos do conteúdo programático do edital, com as questões comentadas ao
            final.
          </li>
          <li className="border-l-2 border-rule pl-3">Referências normativas e bibliográficas ao final.</li>
        </ul>
        <p className="mt-4 text-xs text-muted">Material independente, não oficial.</p>
      </div>
    </section>
  );
}

/** Páginas reais da amostra grátis, exibidas antes do formulário de download. */
export function PreviaApostila() {
  return (
    <section id="previa" aria-labelledby="previa-heading" className="border-t-2 border-ink bg-paper">
      <div className="mx-auto w-full max-w-5xl px-5 py-12">
        <p className="text-xs font-bold tracking-widest text-accent uppercase">Amostra grátis em PDF</p>
        <h2 id="previa-heading" className="mt-2 text-2xl font-bold tracking-tight uppercase sm:text-3xl">
          Veja por dentro da apostila
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted">
          Três páginas reais da amostra grátis da ANPD 2026/2027. Material independente, não oficial.
        </p>
        <ul className="mt-8 grid gap-6 sm:grid-cols-3">
          {PREVIAS.map((p) => (
            <li key={p.src} className="flex flex-col">
              <a
                href="/amostras/EditalExato_AmostraGratis_ANPD_2026.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="block border-2 border-ink bg-box"
              >
                <img
                  src={p.src}
                  width={1000}
                  height={1413}
                  alt={p.legenda}
                  loading="lazy"
                  decoding="async"
                  className="h-auto w-full"
                />
              </a>
              <p className="mt-3 text-sm leading-relaxed text-ink">{p.legenda}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Barra fixa de compra no rodapé, só no celular (abaixo de md). */
export function BarraCompraMobile({ cargo }: { cargo: AnpdCargo }) {
  return (
    <div
      data-testid="barra-compra-mobile"
      className="fixed inset-x-0 bottom-0 z-40 border-t-2 border-ink bg-paper px-4 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] md:hidden"
    >
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <p className="text-lg leading-tight font-bold tabular-nums">{cargo.preco}</p>
            <GarantiaSeteDias className="px-1.5 py-0 text-[10px]" />
          </div>
          <CupomAnpd15 compact />
        </div>
        <BotaoHotmart
          url={cargo.hotmartUrl}
          cargoSlug={cargo.slug}
          label="Comprar"
          fallbackHref="#avisos"
          fallbackLabel="Avise-me"
          posicao="barra-mobile"
          className="shrink-0 px-5"
        />
      </div>
    </div>
  );
}

export function AnpdSalesPage({ cargo }: { cargo: AnpdCargo }) {
  const outrosCargos = ANPD_CARGOS.filter((c) => c.slug !== cargo.slug);
  const totalMaterias = ANPD_CONHECIMENTOS_BASICOS.length + cargo.materiasEspecificas.length;

  const fichaConcurso: [string, string][] = [
    ["Órgão", ANPD_CONCURSO.orgao],
    ["Edital oficial", ANPD_CONCURSO.edital],
    ["Banca organizadora", ANPD_CONCURSO.banca],
    ["Cargo", `${ANPD_CONCURSO.cargoGeral} — ${cargo.tituloCompleto}`],
    ["Remuneração inicial", `${ANPD_CONCURSO.remuneracao} (${ANPD_CONCURSO.jornada})`],
    ["Lotação", ANPD_CONCURSO.lotacao],
    [
      "Vagas do cargo",
      `${cargo.vagasImediatas} imediatas (AC: ${cargo.vagasDetalhe.ac}, PcD: ${cargo.vagasDetalhe.pcd}, PP: ${cargo.vagasDetalhe.pp}, PI: ${cargo.vagasDetalhe.pi || "CR"}, PQ: ${cargo.vagasDetalhe.pq || "CR"}) · limite de aprovados: ${cargo.limiteAprovados}`,
    ],
    ["Requisito de formação", cargo.requisito],
    ["Inscrições", `${ANPD_CONCURSO.inscricoes} (horário de Brasília, pela internet)`],
    ["Taxa de inscrição", `${ANPD_CONCURSO.taxaInscricao} · pagamento ${ANPD_CONCURSO.pagamentoTaxa} (isenção: ${ANPD_CONCURSO.isencao})`],
    ["Locais de prova", `Divulgação prevista em ${ANPD_CONCURSO.locaisProva}`],
    ["Provas objetiva e discursiva", ANPD_CONCURSO.aplicacaoProva],
    ["Estrutura da objetiva", ANPD_CONCURSO.provaObjetiva],
    ["Estrutura da discursiva", ANPD_CONCURSO.provaDiscursiva],
    ["Avaliação de títulos", ANPD_CONCURSO.avaliacaoTitulos],
    ["2ª etapa", ANPD_CONCURSO.segundaEtapa],
    ["Validade do concurso", ANPD_CONCURSO.validade],
  ];

  return (
    <div className="flex min-h-screen flex-col pb-24 md:pb-0">
      <Masthead compact />
      <main className="flex-1">
        {/* Navegação de volta e troca rápida de cargo */}
        <div className="border-b border-rule bg-paper">
          <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-5 py-3 text-xs font-bold uppercase">
            <Link to="/" className="inline-flex min-h-10 items-center gap-1.5 text-ink hover:text-accent">
              <ArrowLeft className="size-4" aria-hidden="true" />
              Todos os cargos ANPD
            </Link>
            <div className="flex flex-wrap items-center gap-2">
              {ANPD_CARGOS.map((c) => (
                <Link
                  key={c.slug}
                  to={c.rota}
                  className={
                    c.slug === cargo.slug
                      ? "border border-ink bg-ink px-2.5 py-1.5 text-paper"
                      : "border border-ink px-2.5 py-1.5 text-ink hover:bg-box"
                  }
                >
                  Cargo {c.numero}
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Hero + Bloco de compra */}
        <section className="mx-auto grid w-full max-w-5xl gap-10 px-5 pt-10 pb-12 sm:pt-14 md:grid-cols-[1fr_auto] md:items-start">
          <div>
            <p className="text-xs font-bold tracking-widest text-accent uppercase">
              {SLOGAN} · Frente {cargo.frente}
            </p>
            <h1 className="mt-3 text-3xl leading-none font-bold tracking-tight uppercase text-balance sm:text-5xl">
              {cargoH1(cargo)}
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-pretty sm:text-lg">
              Apostila dedicada ao cargo de{" "}
              <span className="font-bold">
                {ANPD_CONCURSO.cargoGeral} — {cargo.nome}
              </span>
              , organizada item por item pelo conteúdo programático oficial do {ANPD_CONCURSO.edital}.
            </p>
            <p className="mt-3 text-sm font-bold text-ink" data-testid="cargo-da-apostila">
              Esta apostila é do Cargo {cargo.numero} · {cargo.nome}. Para os outros cargos, veja{" "}
              {outrosCargos.map((outro, i) => (
                <span key={outro.slug}>
                  {i > 0 ? (i === outrosCargos.length - 1 ? " e " : ", ") : ""}
                  <Link to={outro.rota} data-link-cargo={outro.slug} className="underline hover:text-accent">
                    Cargo {outro.numero} · {outro.nome}
                  </Link>
                </span>
              ))}
              .
            </p>
            {CONTEUDO_APOSTILA[cargo.slug].certoErradoComentado && (
              <p className="mt-3 text-sm font-bold text-ink" data-testid="beneficio-questoes">
                {FRASE_CERTO_ERRADO}.
              </p>
            )}
            <p className="mt-3 text-sm text-muted" data-testid="datas-concurso">
              Banca {ANPD_CONCURSO.banca} · inscrições até {FIM_INSCRICOES} · prova em {ANPD_CONCURSO.dataProva} nas
              27 capitais · {ANPD_CONCURSO.remuneracao} · {cargo.vagasImediatas} vagas imediatas + CR até{" "}
              {cargo.limiteAprovados}
            </p>

            {/* Bloco de compra conectado a src/config/anpd.ts */}
            <div className="mt-8 border-2 border-ink bg-box p-5 sm:p-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-rule pb-4">
                <div>
                  <p className="text-xs font-bold tracking-widest text-accent uppercase">
                    {cargo.hotmartUrl ? "Checkout aberto na Hotmart" : "Lançamento em preparação"}
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-3">
                    <p className="text-2xl font-bold tabular-nums">{cargo.preco}</p>
                    <GarantiaSeteDias />
                  </div>
                  <CupomAnpd15 />
                  <ul className="mt-3 space-y-1 text-xs font-bold text-ink" data-testid="condicoes-compra">
                    <li>{FRASE_ENTREGA}</li>
                    <li>{FRASE_POS_EDITAL}</li>
                  </ul>
                </div>
                <p className="text-xs text-muted">Responsável editorial: {AUTOR}</p>
              </div>

              <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                <BotaoHotmart
                  url={cargo.hotmartUrl}
                  cargoSlug={cargo.slug}
                  label={`Comprar apostila Cargo ${cargo.numero}`}
                  fallbackHref="#avisos"
                  fallbackLabel="Avise-me quando o checkout abrir"
                  posicao="topo"
                />
                <a
                  href="#avisos"
                  className="inline-flex min-h-12 items-center justify-center gap-2 border-2 border-ink bg-paper px-5 text-sm font-bold tracking-wide text-ink uppercase transition-colors duration-200 hover:bg-ink hover:text-paper"
                >
                  <Download className="size-4" aria-hidden="true" />
                  Amostra grátis (PDF)
                </a>
                {cargo.amostraPdfUrl && (
                  <a
                    href={cargo.amostraPdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-12 items-center justify-center gap-2 border-2 border-ink bg-paper px-5 text-sm font-bold tracking-wide text-ink uppercase transition-colors duration-200 hover:bg-ink hover:text-paper"
                  >
                    <Download className="size-4" aria-hidden="true" />
                    Baixar amostra grátis (PDF)
                  </a>
                )}
              </div>

              {!cargo.hotmartUrl && (
                <p className="mt-4 text-xs leading-relaxed text-muted">
                  O link de checkout da Hotmart para o Cargo {cargo.numero} será ativado assim que a edição for
                  publicada. Deixe seu e-mail abaixo para ser avisado na abertura e receber alertas de retificação do
                  edital.
                </p>
              )}
            </div>

            {/* Disclaimer obrigatório bem visível */}
            <div className="mt-5 border-l-4 border-accent bg-box px-4 py-3">
              <AvisoLegal className="text-xs font-bold text-ink" />
            </div>
          </div>

          <div className="flex justify-center md:justify-end">
            <Capa cargo={cargo} />
          </div>
        </section>

        {/* Números oficiais do cargo */}
        <section className="mx-auto w-full max-w-5xl px-5 pb-12">
          <dl className="grid grid-cols-2 gap-px bg-ink sm:grid-cols-4">
            {[
              [ANPD_CONCURSO.remuneracao, "remuneração inicial (40h)"],
              [`${cargo.vagasImediatas} + CR`, `vagas imediatas (até ${cargo.limiteAprovados} aprovados)`],
              [ANPD_CONCURSO.dataProva, "prova objetiva e discursiva (27 capitais)"],
              [`${totalMaterias} matérias`, "5 básicas + específicas do edital"],
            ].map(([valor, rotulo]) => (
              <div key={rotulo} className="bg-box px-4 py-4">
                <dt className="text-xl font-bold tracking-tight tabular-nums sm:text-2xl">{valor}</dt>
                <dd className="mt-1 text-xs text-muted">{rotulo}</dd>
              </div>
            ))}
          </dl>
        </section>

        {/* O que vem na apostila (números conferidos no PDF do cargo) */}
        <OQueVemNaApostila cargo={cargo} />

        {/* Ficha oficial do concurso e do cargo */}
        <section className="border-t-2 border-ink">
          <div className="mx-auto w-full max-w-5xl px-5 py-12">
            <p className="text-xs font-bold tracking-widest text-accent uppercase">Dados oficiais do edital</p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight uppercase sm:text-3xl">
              Ficha do concurso e do {cargo.tituloCompleto}
            </h2>
            <p className="mt-2 text-sm text-muted">
              Informações conferidas no {ANPD_CONCURSO.edital}. Consulte sempre a{" "}
              <a
                href={ANPD_CONCURSO.paginaOficial}
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold text-ink underline hover:text-accent"
              >
                página oficial do Cebraspe
              </a>
              .
            </p>

            <dl className="mt-6 divide-y divide-rule border-2 border-ink bg-box">
              {fichaConcurso.map(([rotulo, valor]) => (
                <div key={rotulo} className="grid gap-1 px-5 py-3.5 sm:grid-cols-[15rem_1fr] sm:gap-4">
                  <dt className="text-xs font-bold tracking-wide text-muted uppercase">{rotulo}</dt>
                  <dd className="text-sm leading-relaxed text-ink">{valor}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* Conteúdo programático oficial completo */}
        <section className="border-t-2 border-ink">
          <div className="mx-auto w-full max-w-5xl px-5 py-12">
            <p className="text-xs font-bold tracking-widest text-accent uppercase">Item 17 do Edital nº 1 – ANPD</p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight uppercase sm:text-3xl">
              Conteúdo programático oficial completo
            </h2>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted">
              Todos os tópicos abaixo reproduzem o conteúdo programático oficial da banca {ANPD_CONCURSO.banca} para o{" "}
              {cargo.tituloCompleto}: 5 matérias de Conhecimentos Básicos (P1, 50 itens) e{" "}
              {cargo.materiasEspecificas.length} matérias de Conhecimentos Específicos (P2, 70 itens).
            </p>

            <div className="mt-8 space-y-10">
              <ListaMaterias
                titulo="Conhecimentos Básicos (P1 — 50 itens Certo/Errado)"
                subtitulo="Comum aos 4 cargos · 5 matérias"
                materias={ANPD_CONHECIMENTOS_BASICOS}
                prefixo="Básica"
              />
              <ListaMaterias
                titulo={`Conhecimentos Específicos — ${cargo.nome} (P2 — 70 itens Certo/Errado)`}
                subtitulo={`Exclusivo do Cargo ${cargo.numero} · ${cargo.materiasEspecificas.length} matérias`}
                materias={cargo.materiasEspecificas}
                prefixo="Específica"
              />
            </div>
          </div>
        </section>

        {/* Compra no meio da página, logo após o conteúdo programático */}
        <BlocoCompraRepetido cargo={cargo} posicao="meio" />

        {/* Prévia de páginas reais da amostra, antes do formulário */}
        <PreviaApostila />

        {/* Formulário de captura de lead */}
        <section className="mx-auto w-full max-w-5xl px-5 pb-14">
          <FormOptin slug={cargo.slug} source="pagina-anpd" description={descricaoAmostra()} />
        </section>

                {/* Perguntas frequentes (só fatos do edital e das condições de compra) */}
        <section id="perguntas-frequentes" className="border-t-2 border-ink">
          <div className="mx-auto w-full max-w-5xl px-5 py-12">
            <h2 className="text-xl font-bold tracking-tight uppercase">Perguntas frequentes</h2>
            <dl className="mt-5 divide-y-2 divide-ink border-2 border-ink bg-box">
              {cargoFaq(cargo).map((item) => (
                <div key={item.pergunta} className="px-5 py-4">
                  <dt className="text-sm font-bold uppercase sm:text-base">{item.pergunta}</dt>
                  <dd className="mt-2 text-sm leading-relaxed text-pretty">{item.resposta}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* Compra no fim da página */}
        <BlocoCompraRepetido cargo={cargo} posicao="fim" />

        {/* Outros cargos ANPD */}
        <section className="border-t-2 border-ink">
          <div className="mx-auto w-full max-w-5xl px-5 py-12">
            <h2 className="text-xl font-bold tracking-tight uppercase">Outros cargos da ANPD 2026/2027</h2>
            <p className="mt-2 text-sm text-muted">
              Esta página é da apostila do Cargo {cargo.numero} · {cargo.nome}. Cada um dos outros cargos tem a sua
              própria apostila:
            </p>
            <div className="mt-5 grid gap-4 sm:grid-cols-3">
              {outrosCargos.map((outro) => (
                <Link
                  key={outro.slug}
                  to={outro.rota}
                  data-link-cargo={outro.slug}
                  className="flex flex-col justify-between border-2 border-ink bg-box p-5 transition-colors duration-200 hover:bg-paper"
                >
                  <div>
                    <p className="text-xs font-bold text-accent uppercase">Cargo {outro.numero}</p>
                    <h3 className="mt-1 text-lg font-bold uppercase">{outro.nome}</h3>
                    <p className="mt-2 text-xs text-muted">
                      {outro.vagasImediatas} vagas imediatas · CR até {outro.limiteAprovados}
                    </p>
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold uppercase underline">
                    Ver apostila ANPD · Cargo {outro.numero}
                    <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
      <BarraCompraMobile cargo={cargo} />
    </div>
  );
}
