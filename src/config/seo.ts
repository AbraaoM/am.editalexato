import type { AnpdCargo } from "./anpd.ts";
import { ANPD_CARGOS, ANPD_CONCURSO } from "./anpd.ts";
import { SITE_URL, absoluteUrl, readPublicEnv } from "./launch.ts";

/**
 * SEO (Google, Open Graph, dados estruturados) — EditalExato.
 * Textos de título e descrição: brief seo-correcoes.md, seções 2.1 e 2.2.
 */

export const SITE_NAME = "EditalExato";

export const HOME_SEO_TITLE = "Concurso ANPD 2026: apostilas Cebraspe | EditalExato";
export const HOME_SEO_DESCRIPTION =
  "Concurso ANPD 2026 (Cebraspe): apostilas por cargo, na ordem do edital, com questões comentadas. Amostra grátis em PDF. R$ 49,00 por cargo.";
export const HOME_H1 = "Apostilas para o concurso ANPD 2026/2027: uma por cargo";

const CARGO_TITLES: Record<number, string> = {
  1: "Apostila ANPD 2026: Cargo 1 – Dados e Regulação",
  2: "Apostila ANPD 2026: Cargo 2 – Direito | EditalExato",
  3: "Apostila ANPD 2026: Cargo 3 – Qualquer Formação",
  4: "Apostila ANPD 2026: Cargo 4 – TI | EditalExato",
};

const CARGO_DESCRIPTIONS: Record<number, string> = {
  1: "Apostila ANPD Cebraspe para o Cargo 1 · Dados e Regulação. Conteúdo na ordem do edital, questões comentadas e amostra grátis em PDF. R$ 49,00.",
  2: "Apostila ANPD Cebraspe para o Cargo 2 · Direito. Conteúdo na ordem do edital, questões comentadas e amostra grátis em PDF. R$ 49,00.",
  3: "Apostila ANPD Cebraspe para o Cargo 3 · Qualquer Formação. Conteúdo na ordem do edital, questões comentadas e amostra grátis em PDF. R$ 49,00.",
  4: "Apostila ANPD Cebraspe para o Cargo 4 · Tecnologia da Informação. Conteúdo na ordem do edital, questões comentadas e amostra grátis. R$ 49,00.",
};

const CAPA_ARQUIVOS: Record<number, string> = {
  1: "/capas/capa-hotmart-cargo1-dados-regulacao-600x600.png",
  2: "/capas/capa-hotmart-cargo2-direito-600x600.png",
  3: "/capas/capa-hotmart-cargo3-qualquer-formacao-600x600.png",
  4: "/capas/capa-hotmart-cargo4-ti-600x600.png",
};

export function cargoSeoTitle(cargo: AnpdCargo): string {
  return CARGO_TITLES[cargo.numero];
}

export function cargoSeoDescription(cargo: AnpdCargo): string {
  return CARGO_DESCRIPTIONS[cargo.numero];
}

/** H1 visível da página do cargo. */
export function cargoH1(cargo: AnpdCargo): string {
  return `Apostila ANPD 2026/2027 · ${cargo.tituloCompleto}`;
}

/** Capa final (Hotmart) do cargo, caminho público. */
export function cargoCapaPath(cargo: AnpdCargo): string {
  return CAPA_ARQUIVOS[cargo.numero];
}

export function cargoOgImageUrl(cargo: AnpdCargo): string {
  return absoluteUrl(`/og/anpd-cargo${cargo.numero}.png`);
}

export const HOME_OG_IMAGE_URL = absoluteUrl("/og/home.png");

/**
 * Marca as metas de compartilhamento escritas pelo app. O middleware da plataforma
 * (scripts/grok-pwa-shared.mjs) remove as metas og:* / twitter:* sem esta marca e
 * reinsere as dele; com a marca, as metas do app são preservadas.
 */
export const SHARE_KEEP_ATTR = "data-editalexato";

type MetaTag = Record<string, string>;

export function shareMeta(opts: {
  title: string;
  description: string;
  url: string;
  image: string;
  imageAlt: string;
}): MetaTag[] {
  const keep = { [SHARE_KEEP_ATTR]: "seo" };
  return [
    { property: "og:type", content: "website", ...keep },
    { property: "og:site_name", content: SITE_NAME, ...keep },
    { property: "og:locale", content: "pt_BR" },
    { property: "og:title", content: opts.title, ...keep },
    { property: "og:description", content: opts.description, ...keep },
    { property: "og:url", content: opts.url, ...keep },
    { property: "og:image", content: opts.image, ...keep },
    { property: "og:image:width", content: "1200", ...keep },
    { property: "og:image:height", content: "630", ...keep },
    { property: "og:image:alt", content: opts.imageAlt },
    { name: "twitter:card", content: "summary_large_image", ...keep },
    { name: "twitter:title", content: opts.title, ...keep },
    { name: "twitter:description", content: opts.description, ...keep },
    { name: "twitter:image", content: opts.image, ...keep },
    { name: "twitter:image:alt", content: opts.imageAlt, ...keep },
  ];
}

export type FaqItem = { pergunta: string; resposta: string };

/** Perguntas frequentes visíveis por cargo. Só fatos do edital e das condições de compra do site. */
export function cargoFaq(cargo: AnpdCargo): FaqItem[] {
  return [
    {
      pergunta: `Em que formato recebo a apostila do Cargo ${cargo.numero}?`,
      resposta: "A apostila é um material em PDF (Apostila Completa em PDF).",
    },
    {
      pergunta: "Como recebo a apostila depois da compra?",
      resposta:
        "A venda é feita pela plataforma Hotmart, que cuida do pagamento e da entrega do arquivo.",
    },
    {
      pergunta: "Existe garantia?",
      resposta:
        "Sim. Para compras feitas pela internet, vale o direito de arrependimento de 7 dias previsto no art. 49 do Código de Defesa do Consumidor.",
    },
    {
      pergunta: "Qual é a data da prova do concurso ANPD 2026/2027?",
      resposta: `As provas objetivas e discursiva estão marcadas para ${ANPD_CONCURSO.dataProva}, nas 27 capitais, conforme o ${ANPD_CONCURSO.editalCurto}.`,
    },
    {
      pergunta: `Qual é o requisito de formação do Cargo ${cargo.numero} · ${cargo.nome}?`,
      resposta: cargo.requisito,
    },
  ];
}

type JsonLd = Record<string, unknown>;

export function cargoJsonLd(cargo: AnpdCargo): JsonLd[] {
  const url = absoluteUrl(cargo.rota);
  const product: JsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: `Apostila ANPD 2026/2027 · Cargo ${cargo.numero} — ${cargo.nome}`,
    description: cargoSeoDescription(cargo),
    brand: { "@type": "Brand", name: SITE_NAME },
    image: absoluteUrl(cargoCapaPath(cargo)),
    url,
    offers: {
      "@type": "Offer",
      price: "49.00",
      priceCurrency: "BRL",
      availability: "https://schema.org/InStock",
      url,
      seller: { "@type": "Organization", name: SITE_NAME },
    },
  };
  const breadcrumb: JsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Início", item: absoluteUrl("/") },
      {
        "@type": "ListItem",
        position: 2,
        name: `Cargo ${cargo.numero} — ${cargo.nome}`,
        item: url,
      },
    ],
  };
  const faq: JsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: cargoFaq(cargo).map((f) => ({
      "@type": "Question",
      name: f.pergunta,
      acceptedAnswer: { "@type": "Answer", text: f.resposta },
    })),
  };
  return [product, breadcrumb, faq, homeJsonLd()[0]];
}

export function homeJsonLd(): JsonLd[] {
  const organization: JsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    url: absoluteUrl("/"),
    logo: absoluteUrl("/og/home.png"),
  };
  const itemList: JsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Apostilas ANPD 2026/2027 por cargo",
    itemListElement: ANPD_CARGOS.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: `Apostila ANPD 2026/2027 · Cargo ${c.numero} — ${c.nome}`,
      url: absoluteUrl(c.rota),
    })),
  };
  return [organization, itemList];
}

export function jsonLdScripts(items: JsonLd[]): Array<{ type: string; children: string }> {
  return items.map((item) => ({
    type: "application/ld+json",
    // "<" escapado para o JSON nunca fechar a tag <script>.
    children: JSON.stringify(item).replace(/</g, "\\u003c"),
  }));
}

/** Código de verificação do Google Search Console (meta tag). Vazio = nenhuma meta é emitida. */
export function googleSiteVerification(): string {
  return readPublicEnv("NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION") ?? "";
}

export const CONCURSO_PATH = "/concurso-anpd-2026";

/** Metadados das demais páginas públicas. */
export const OUTRAS_PAGINAS_SEO = {
  concurso: {
    path: CONCURSO_PATH,
    title: "Edital ANPD 2026: datas, salário e cargos | EditalExato",
    description:
      "Resumo do concurso ANPD 2026 (Cebraspe) para especialista em regulação: inscrições até 25/01/2027, prova em 18/04/2027, taxa, salário e 4 cargos.",
  },
  termos: {
    path: "/termos",
    title: "Termos de uso das apostilas | EditalExato",
    description:
      "Termos de uso do EditalExato: regras sobre as apostilas independentes, compra pela Hotmart, garantia de 7 dias e uso pessoal do material.",
  },
  privacidade: {
    path: "/privacidade",
    title: "Política de privacidade e cookies | EditalExato",
    description:
      "Saiba quais dados pessoais o EditalExato coleta, para que os utiliza, como funcionam os cookies e a medição de acessos e quais são os seus direitos.",
  },
} as const;

export function organizationJsonLd(): JsonLd {
  const [organization] = homeJsonLd();
  return organization;
}

export function publicPageHead(page: (typeof OUTRAS_PAGINAS_SEO)[keyof typeof OUTRAS_PAGINAS_SEO]) {
  const url = absoluteUrl(page.path);
  const breadcrumb: JsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Início", item: absoluteUrl("/") },
      { "@type": "ListItem", position: 2, name: page.title.split(" | ")[0], item: url },
    ],
  };
  return {
    meta: [
      { title: page.title },
      { name: "description", content: page.description },
      ...shareMeta({
        title: page.title,
        description: page.description,
        url,
        image: HOME_OG_IMAGE_URL,
        imageAlt: "Capas das apostilas EditalExato para o concurso ANPD 2026/2027, uma por cargo",
      }),
    ],
    links: [{ rel: "canonical", href: url }],
    scripts: jsonLdScripts([organizationJsonLd(), breadcrumb]),
  };
}

/** Áreas que não devem aparecer nos buscadores. */
export function privatePageHead(title: string, description: string) {
  return {
    meta: [
      { title },
      { name: "description", content: description },
      { name: "robots", content: "noindex, nofollow" },
    ],
  };
}

export { SITE_URL };
