// Fonte dos números e textos: material revisado em 06/12/2026 (apostila Jandira/SP, Auxiliar Administrativo).
// Sumário, páginas, questões e gabarito foram copiados do material (JSON de fonte e PDF). Não inventar números aqui.

import { JANDIRA_AUTOR, JANDIRA_PRECO } from "../config/launch.ts";

export const AVISO_LEGAL =
  "Material independente, sem vínculo com a banca ou o órgão. A apostila organiza o estudo e não garante aprovação. Consulte sempre o edital oficial.";

export const SLOGAN = "Material feito na medida do seu edital.";

export type Capitulo = { num: number; titulo: string; pagina: number };
export type Materia = { nome: string; questoes: number; capitulos: Capitulo[] };
export type QuestaoAmostra = {
  n: number;
  materia: string;
  capitulo: string;
  enunciado: string;
  alternativas: string[];
  gabarito: "A" | "B" | "C" | "D" | "E";
  comentario: string;
};

export type Apostila = {
  slug: string;
  title: string;
  cargo: string;
  orgao: string;
  edital: string;
  banca: string;
  escolaridade: string;
  prova: string;
  autor: string;
  preco: string;
  paginas: number;
  questoes: number;
  capitulos: number;
  topicos: number;
  resumo: string;
  materias: Materia[];
  apoio: { titulo: string; pagina: number }[];
  amostra: QuestaoAmostra[];
};

const conteudo = {
  "paginas": 103,
  "questoes": 173,
  "capitulos": 24,
  "topicos": 63,
  "materias": [
    {
      "nome": "Língua Portuguesa",
      "capitulos": [
        {
          "num": 1,
          "titulo": "Leitura e interpretação de textos",
          "pagina": 6
        },
        {
          "num": 2,
          "titulo": "Significação das palavras: sinônimos, antônimos, sentido próprio e figurado",
          "pagina": 12
        },
        {
          "num": 3,
          "titulo": "Pontuação",
          "pagina": 14
        },
        {
          "num": 4,
          "titulo": "Classes de palavras: emprego e sentido",
          "pagina": 16
        },
        {
          "num": 5,
          "titulo": "Concordância verbal e nominal",
          "pagina": 20
        },
        {
          "num": 6,
          "titulo": "Regência verbal e nominal",
          "pagina": 22
        },
        {
          "num": 7,
          "titulo": "Colocação pronominal",
          "pagina": 24
        },
        {
          "num": 8,
          "titulo": "Crase",
          "pagina": 26
        }
      ],
      "questoes": 44
    },
    {
      "nome": "Matemática",
      "capitulos": [
        {
          "num": 9,
          "titulo": "Números racionais: operações, potências e raízes",
          "pagina": 29
        },
        {
          "num": 10,
          "titulo": "Mínimo múltiplo comum e máximo divisor comum",
          "pagina": 31
        },
        {
          "num": 11,
          "titulo": "Razão, proporção e regra de três",
          "pagina": 33
        },
        {
          "num": 12,
          "titulo": "Porcentagem",
          "pagina": 36
        },
        {
          "num": 13,
          "titulo": "Equações do 1º e do 2º grau e sistemas do 1º grau",
          "pagina": 38
        },
        {
          "num": 14,
          "titulo": "Grandezas e medidas, tabelas e gráficos, média aritmética",
          "pagina": 41
        },
        {
          "num": 15,
          "titulo": "Noções de geometria",
          "pagina": 45
        }
      ],
      "questoes": 46
    },
    {
      "nome": "Conhecimentos Específicos",
      "capitulos": [
        {
          "num": 16,
          "titulo": "Noções de Administração Pública",
          "pagina": 49
        },
        {
          "num": 17,
          "titulo": "Rotinas administrativas, gestão de processos e fluxos de trabalho",
          "pagina": 53
        },
        {
          "num": 18,
          "titulo": "Gestão de materiais e manutenção de equipamentos",
          "pagina": 57
        },
        {
          "num": 19,
          "titulo": "Noções de Arquivologia",
          "pagina": 60
        },
        {
          "num": 20,
          "titulo": "Protocolo, agenda e gestão de prioridades",
          "pagina": 66
        },
        {
          "num": 21,
          "titulo": "Comunicação, relações interpessoais e hierarquia",
          "pagina": 70
        },
        {
          "num": 22,
          "titulo": "Atendimento ao público",
          "pagina": 74
        },
        {
          "num": 23,
          "titulo": "Comportamento moral e ético na função pública",
          "pagina": 80
        },
        {
          "num": 24,
          "titulo": "Redação oficial (Manual de Redação da Presidência da República, 3ª edição)",
          "pagina": 83
        }
      ],
      "questoes": 83
    }
  ],
  "apoio": [
    {
      "titulo": "Gabarito comentado",
      "pagina": 89
    },
    {
      "titulo": "Matriz de cobertura do edital",
      "pagina": 100
    },
    {
      "titulo": "Plano de estudo",
      "pagina": 103
    }
  ],
  "amostra": [
    {
      "n": 22,
      "materia": "Língua Portuguesa",
      "capitulo": "Pontuação",
      "enunciado": "Em “Senhor diretor, o relatório solicitado está pronto”, a vírgula isola",
      "alternativas": [
        "o aposto.",
        "o vocativo.",
        "o sujeito.",
        "o adjunto adverbial.",
        "o objeto direto."
      ],
      "gabarito": "B",
      "comentario": "“Senhor diretor” é um chamamento dirigido ao interlocutor: vocativo, que sempre se isola por vírgula."
    },
    {
      "n": 42,
      "materia": "Língua Portuguesa",
      "capitulo": "Crase",
      "enunciado": "Assinale a alternativa em que o acento grave está corretamente empregado.",
      "alternativas": [
        "O setor de protocolo funciona das 8h às 17h.",
        "Os dois candidatos ficaram frente à frente.",
        "Refiro-me à você, que chegou primeiro.",
        "No próximo mês, o diretor viajará à Curitiba.",
        "O setor de protocolo funciona de 8h às 17h."
      ],
      "gabarito": "A",
      "comentario": "Com “das”, o paralelismo pede “às” (das 8h às 17h). Não há crase em “de 8h às 17h” (o correto é “de 8h a 17h”), antes de cidade que não admite artigo (a Curitiba), antes de pronome pessoal (a você) nem entre palavras repetidas (frente a frente)."
    },
    {
      "n": 46,
      "materia": "Matemática",
      "capitulo": "Números racionais: operações, potências e raízes",
      "enunciado": "O valor da expressão (0,5 + 1/4) × 8 − 2² é",
      "alternativas": [
        "0.",
        "6.",
        "2.",
        "1.",
        "4."
      ],
      "gabarito": "C",
      "comentario": "0,5 + 1/4 = 0,75; 0,75 × 8 = 6; 2² = 4; 6 − 4 = 2."
    },
    {
      "n": 54,
      "materia": "Matemática",
      "capitulo": "Mínimo múltiplo comum e máximo divisor comum",
      "enunciado": "Dois ônibus saem juntos do terminal às 7h. Um deles sai a cada 15 minutos, e o outro, a cada 20 minutos. Os dois voltarão a sair juntos às",
      "alternativas": [
        "9h.",
        "8h.",
        "8h15.",
        "7h35.",
        "7h30."
      ],
      "gabarito": "B",
      "comentario": "MMC(15, 20) = 60 minutos. 7h + 60 min = 8h."
    },
    {
      "n": 121,
      "materia": "Conhecimentos Específicos",
      "capitulo": "Noções de Arquivologia",
      "enunciado": "O instrumento de gestão de documentos que estabelece os prazos de guarda nas fases corrente e intermediária e indica a destinação final (eliminação ou guarda permanente) é",
      "alternativas": [
        "o organograma do órgão.",
        "o plano de classificação.",
        "o inventário de bens patrimoniais.",
        "a tabela de temporalidade e destinação.",
        "o livro de protocolo."
      ],
      "gabarito": "D",
      "comentario": "A tabela de temporalidade define por quanto tempo cada tipo de documento é guardado e qual é sua destinação. O plano de classificação organiza os documentos por funções e assuntos."
    }
  ]
};

export const APOSTILA_JANDIRA: Apostila = {
  slug: "jandira-auxiliar-administrativo",
  title: "Auxiliar Administrativo — Jandira/SP",
  cargo: "Auxiliar Administrativo",
  orgao: "Prefeitura de Jandira",
  edital: "Concurso Público nº 1/2026",
  banca: "VUNESP",
  escolaridade: "Ensino médio completo",
  prova: "Objetiva, 40 questões",
  autor: JANDIRA_AUTOR,
  preco: JANDIRA_PRECO,
  paginas: conteudo.paginas,
  questoes: conteudo.questoes,
  capitulos: conteudo.capitulos,
  topicos: conteudo.topicos,
  resumo:
    "Conteúdo programático do edital, tópico por tópico, com questões inéditas de múltipla escolha e gabarito comentado.",
  materias: conteudo.materias,
  apoio: conteudo.apoio,
  amostra: conteudo.amostra as QuestaoAmostra[],
};

export const APOSTILAS: Apostila[] = [APOSTILA_JANDIRA];

export function getApostila(slug: string) {
  return APOSTILAS.find((item) => item.slug === slug);
}
