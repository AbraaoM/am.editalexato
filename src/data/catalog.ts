// Catálogo e constantes editoriais do EditalExato.
// Fonte oficial da vitrine ANPD: src/config/anpd.ts (Edital nº 1 – ANPD, DOU 21/12/2026).

import { ANPD_CARGOS, getAnpdCargo, type AnpdCargo } from "../config/anpd.ts";

export const AVISO_LEGAL =
  "Material independente, não oficial, sem vínculo com a ANPD ou Cebraspe, não garante aprovação.";

export const SLOGAN = "Material feito na medida do seu edital.";

export type FrenteEditorial = {
  codigo: string;
  nome: string;
  descricao: string;
  status: string;
};

export const FRENTES_EDITORIAIS: readonly FrenteEditorial[] = [
  {
    codigo: "01",
    nome: "Polícia",
    descricao:
      "Concursos de carreiras policiais federais, civis e militares, estruturados pelo conteúdo programático exato de cada cargo e banca.",
    status: "Em acompanhamento de editais",
  },
  {
    codigo: "02",
    nome: "Direito / Tribunais",
    descricao:
      "Carreiras jurídicas, tribunais, Ministério Público e agências reguladoras — incluindo ANPD (Cargos 2 e 3).",
    status: "ANPD 2026/2027 em destaque",
  },
  {
    codigo: "03",
    nome: "Tecnologia",
    descricao:
      "Cargos públicos de Tecnologia da Informação, segurança cibernética, engenharia e análise de dados — incluindo ANPD (Cargos 1 e 4).",
    status: "ANPD 2026/2027 em destaque",
  },
] as const;

export { ANPD_CARGOS, getAnpdCargo, type AnpdCargo };

/** Slug usado pelo formulário de amostra grátis da home (não é um cargo específico). */
export const LEAD_SLUG_HOME = "anpd-amostra-gratis";

export function isValidLeadSlug(slug: string): boolean {
  return slug === LEAD_SLUG_HOME || Boolean(getAnpdCargo(slug));
}
