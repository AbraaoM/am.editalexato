import type { AnpdCargoSlug } from "@/config/anpd";

/**
 * Conteúdo real de cada apostila, conferido nos PDFs em /workspace/editalexato-anpd/apostilas/
 * (27/12/2026).
 *
 * Páginas: `pdfinfo` (campo Pages).
 * Questões comentadas: itens de treino Certo/Errado contados no texto extraído por `pdftotext -layout`,
 * conferidos contra as entradas dos blocos "Gabarito consolidado comentado" de cada matéria:
 * - Cargo 1: linhas "Item NN." com "( ) CERTO ( ) ERRADO" = 100; gabarito "NN. CERTO|ERRADO" = 100.
 * - Cargo 2: linhas "Item N" com "( ) CERTO ( ) ERRADO" = 114; gabarito "Item N: CERTO|ERRADO" = 114.
 * - Cargo 3: linhas "NN." com "( ) C ( ) E" = 100; gabarito "NN. CERTO|ERRADO" = 100.
 * - Cargo 4: linhas "NN." com "( ) CERTO ( ) ERRADO" = 140; gabarito "NN · CERTO|ERRADO" = 140.
 * Nenhum PDF traz seção própria de treino da prova discursiva; por isso ela não é listada.
 */
export type ConteudoApostila = {
  paginas: number;
  questoesComentadas: number;
  materiasBasicas: number;
  materiasEspecificas: number;
  /** Todos os itens de treino são Certo/Errado com gabarito comentado. */
  certoErradoComentado: boolean;
};

export const CONTEUDO_APOSTILA: Record<AnpdCargoSlug, ConteudoApostila> = {
  "anpd-dados-e-regulacao": {
    paginas: 52,
    questoesComentadas: 100,
    materiasBasicas: 5,
    materiasEspecificas: 5,
    certoErradoComentado: true,
  },
  "anpd-direito": {
    paginas: 51,
    questoesComentadas: 114,
    materiasBasicas: 5,
    materiasEspecificas: 5,
    certoErradoComentado: true,
  },
  "anpd-qualquer-formacao": {
    paginas: 50,
    questoesComentadas: 100,
    materiasBasicas: 5,
    materiasEspecificas: 5,
    certoErradoComentado: true,
  },
  "anpd-tecnologia-da-informacao": {
    paginas: 64,
    questoesComentadas: 140,
    materiasBasicas: 5,
    materiasEspecificas: 10,
    certoErradoComentado: true,
  },
};

/**
 * Descrição da amostra grátis, conferida no PDF de 6 páginas
 * (public/amostras/EditalExato_AmostraGratis_ANPD_2026.pdf): páginas 2 a 4 trazem trechos de
 * Conhecimentos Básicos "comuns aos 4 cargos" e a página 5 traz 4 questões comentadas do Cargo 3.
 */
export const AMOSTRA_CONTEUDO = "Conhecimentos Básicos comuns aos 4 cargos + questões comentadas do Cargo 3";

export const FRASE_CERTO_ERRADO = "Questões no padrão Certo/Errado do Cebraspe, com gabarito comentado";
export const FRASE_ENTREGA = "Receba o PDF na hora pela Hotmart";
export const FRASE_POS_EDITAL = "Pós-edital: feita a partir do Edital nº 1 – ANPD";
