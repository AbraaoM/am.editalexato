export type Area =
  | "policia"
  | "tribunais"
  | "educacao"
  | "administrativo"
  | "guardas";

export type Apostila = {
  slug: string;
  title: string;
  cargo: string;
  orgao: string;
  edital: string;
  banca: string;
  area: Area;
  price: string;
  questions: number;
  chapters: number;
  simulations: number;
  summary: string;
  items: string[];
  hotmartUrl: string;
};

export const AREAS: { id: Area | "todas"; label: string }[] = [
  { id: "todas", label: "Todas" },
  { id: "policia", label: "Polícia" },
  { id: "guardas", label: "Guardas" },
  { id: "tribunais", label: "Tribunais" },
  { id: "educacao", label: "Educação" },
  { id: "administrativo", label: "Administrativo" },
];

const HOTMART = "https://hotmart.com/pt-br";

export const APOSTILAS: Apostila[] = [
  {
    slug: "pc-pe-agente-2026",
    title: "PC-PE Agente e Escrivão",
    cargo: "Agente e Escrivão de Polícia",
    orgao: "Polícia Civil de Pernambuco",
    edital: "PC-PE 2026",
    banca: "IDECAN",
    area: "policia",
    price: "R$ 47",
    questions: 420,
    chapters: 18,
    simulations: 2,
    summary:
      "Teoria na ordem do conteúdo programático, questões no estilo da IDECAN e dois simulados no formato da prova.",
    items: [
      "Língua Portuguesa — interpretação, coesão e reescrita",
      "Raciocínio Lógico — proposições, conjuntos e sequências",
      "Direito Penal — parte geral e crimes em espécie cobrados",
      "Direito Processual Penal — inquérito, prova e prisões",
      "Direito Constitucional — direitos fundamentais e segurança pública",
      "Direitos Humanos e legislação especial",
      "Informática e atualidades do edital",
      "Simulado objetivo comentado",
    ],
    hotmartUrl: HOTMART,
  },
  {
    slug: "tjsp-escrevente-2026",
    title: "TJSP Escrevente Técnico",
    cargo: "Escrevente Técnico Judiciário",
    orgao: "Tribunal de Justiça de São Paulo",
    edital: "TJSP Escrevente",
    banca: "VUNESP",
    area: "tribunais",
    price: "R$ 49",
    questions: 380,
    chapters: 16,
    simulations: 2,
    summary:
      "Apostila fechada no edital do escrevente: normas da corregedoria, processo civil e o jeito VUNESP de cobrar português.",
    items: [
      "Língua Portuguesa no padrão VUNESP",
      "Matemática e raciocínio",
      "Normas da Corregedoria Geral da Justiça",
      "Noções de Direito Processual Civil",
      "Direito Penal e Processual Penal — parte cobrada",
      "Direito Constitucional aplicado ao Judiciário",
      "Informática para o cartório e a secretaria",
      "Dois simulados no modelo da prova",
    ],
    hotmartUrl: HOTMART,
  },
  {
    slug: "gm-aracaju-2026",
    title: "Guarda Municipal de Aracaju",
    cargo: "Guarda Municipal",
    orgao: "Prefeitura de Aracaju",
    edital: "GM Aracaju 2026",
    banca: "IDECAN",
    area: "guardas",
    price: "R$ 37",
    questions: 260,
    chapters: 12,
    simulations: 2,
    summary:
      "Conteúdo item a item do edital municipal, com legislação local conferida e questões no recorte da banca.",
    items: [
      "Língua Portuguesa",
      "Raciocínio lógico e matemática básica",
      "Conhecimentos sobre Aracaju e Sergipe",
      "Estatuto da Guarda e uso diferenciado da força",
      "Legislação de trânsito aplicada à guarda",
      "Noções de direito constitucional e penal",
      "Atualidades do edital",
      "Simulados comentados",
    ],
    hotmartUrl: HOTMART,
  },
  {
    slug: "seduc-ma-professor-2026",
    title: "Professor SEDUC-MA",
    cargo: "Professor da rede estadual",
    orgao: "SEDUC Maranhão",
    edital: "SEDUC-MA",
    banca: "FGV",
    area: "educacao",
    price: "R$ 59",
    questions: 310,
    chapters: 14,
    simulations: 2,
    summary:
      "Fundamentos, legislação educacional e a didática cobrada pela FGV, sem matéria que o edital não pede.",
    items: [
      "Língua Portuguesa",
      "Fundamentos da educação e didática",
      "LDB, BNCC e plano de carreira do estado",
      "Legislação educacional recente do edital",
      "Conhecimentos específicos do componente",
      "Avaliação e planejamento",
      "Ética no serviço público",
      "Simulado no estilo da banca",
    ],
    hotmartUrl: HOTMART,
  },
  {
    slug: "trt-analista-2026",
    title: "Analista Judiciário TRT",
    cargo: "Analista Judiciário — área administrativa",
    orgao: "Tribunal Regional do Trabalho",
    edital: "TRT Analista",
    banca: "FCC",
    area: "tribunais",
    price: "R$ 59",
    questions: 450,
    chapters: 20,
    simulations: 2,
    summary:
      "Administração, processo do trabalho e o português denso da FCC, alinhado ao bloco do edital.",
    items: [
      "Língua Portuguesa — FCC",
      "Administração pública e gestão de pessoas",
      "Administração financeira e orçamentária",
      "Direito Constitucional",
      "Direito Administrativo",
      "Direito do Trabalho e Processual do Trabalho",
      "Regimento e organização judiciária",
      "Simulados comentados",
    ],
    hotmartUrl: HOTMART,
  },
  {
    slug: "bb-escriturario-2026",
    title: "Escriturário Banco do Brasil",
    cargo: "Escriturário",
    orgao: "Banco do Brasil",
    edital: "BB Escriturário",
    banca: "Cesgranrio",
    area: "administrativo",
    price: "R$ 49",
    questions: 360,
    chapters: 15,
    simulations: 2,
    summary:
      "Conhecimentos bancários, vendas e atendimento no recorte Cesgranrio, mais o bloco básico do edital.",
    items: [
      "Língua Portuguesa",
      "Matemática financeira essencial",
      "Conhecimentos bancários",
      "Vendas e negociação",
      "Atendimento e conduta",
      "Atualidades do mercado financeiro",
      "Informática",
      "Simulados no formato da prova",
    ],
    hotmartUrl: HOTMART,
  },
];

export function getApostila(slug: string) {
  return APOSTILAS.find((item) => item.slug === slug);
}

export function areaLabel(area: Area) {
  return AREAS.find((item) => item.id === area)?.label ?? area;
}
