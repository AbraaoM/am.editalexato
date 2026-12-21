import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { APOSTILA_JANDIRA as apostila, SLOGAN } from "@/data/catalog";
import { BotaoHotmart } from "@/components/botao-hotmart";
import { Capa } from "@/components/capa";
import { Masthead, SiteFooter } from "@/components/site-frame";
import { SITE_URL, absoluteUrl } from "@/config/launch";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "EditalExato · Apostila Auxiliar Administrativo, Jandira/SP" },
      {
        name: "description",
        content:
          "Apostila organizada pelo conteúdo programático do edital de Auxiliar Administrativo de Jandira/SP, com questões inéditas e gabarito comentado.",
      },
      { property: "og:title", content: "EditalExato · Apostila Auxiliar Administrativo, Jandira/SP" },
      { property: "og:url", content: SITE_URL + "/" },
    ],
    links: [{ rel: "canonical", href: absoluteUrl("/") }],
  }),
  component: Home,
});

function Home() {
  const numeros = [
    [String(apostila.paginas), "páginas"],
    [String(apostila.questoes), "questões com gabarito comentado"],
    [String(apostila.topicos), "tópicos do edital cobertos"],
  ];

  return (
    <div className="flex min-h-screen flex-col">
      <Masthead />
      <main className="flex-1">
        <section className="mx-auto grid w-full max-w-5xl gap-10 px-5 pt-10 pb-12 sm:pt-16 sm:pb-16 md:grid-cols-[1fr_auto] md:items-center">
          <div>
            <p className="text-xs font-bold tracking-widest text-accent uppercase">{SLOGAN}</p>
            <h1 className="uppercase mt-4 max-w-3xl text-3xl leading-none font-bold tracking-[0.01em] text-balance sm:text-6xl">
              Auxiliar Administrativo, Jandira/SP.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-pretty">
              O conteúdo programático do edital, tópico por tópico, com questões inéditas de múltipla escolha e gabarito
              comentado.
            </p>
            <p className="mt-3 text-sm text-muted">
              {apostila.edital} · banca {apostila.banca}
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                to="/apostila/$slug"
                params={{ slug: apostila.slug }}
                className="inline-flex min-h-12 items-center justify-center gap-2 bg-accent px-6 text-sm font-bold tracking-wide text-paper uppercase transition-colors duration-200 hover:bg-ink"
              >
                Ver sumário e questões de amostra
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </Link>
              <BotaoHotmart />
            </div>
            <p className="mt-4 text-sm font-bold">
              Preço: <span className="tabular-nums">{apostila.preco}</span>
            </p>
          </div>
          <div className="flex justify-center md:justify-end">
            <Capa cargo={apostila.cargo} orgao={apostila.orgao} concurso={apostila.edital} banca={apostila.banca} escolaridade={apostila.escolaridade} prova={apostila.prova} />
          </div>
        </section>

        <section className="mx-auto w-full max-w-5xl px-5 pb-14">
          <dl className="grid grid-cols-3 gap-px bg-ink">
            {numeros.map(([value, label]) => (
              <div key={label} className="bg-paper px-3 py-4 sm:px-5">
                <dt className="text-2xl font-bold tracking-tight tabular-nums sm:text-3xl">{value}</dt>
                <dd className="mt-1 text-xs font-normal text-muted sm:text-sm">{label}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="border-y-2 border-ink">
          <div className="mx-auto grid w-full max-w-5xl gap-8 px-5 py-12 sm:grid-cols-3">
            {[
              ["01", "Na ordem do edital", "Os capítulos seguem as matérias do conteúdo programático: Português, Matemática e Conhecimentos Específicos."],
              ["02", "Questões inéditas", "Cinco alternativas por questão, escritas para este material. Não são questões de provas anteriores."],
              ["03", "Gabarito comentado", "Cada questão tem a resposta e a explicação, reunidas no fim da apostila."],
            ].map(([n, title, copy]) => (
              <div key={n} className="border-t-2 border-ink pt-4">
                <p className="text-xs font-bold text-accent">{n}</p>
                <h2 className="uppercase mt-2 text-lg font-bold">{title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-pretty text-muted">{copy}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
