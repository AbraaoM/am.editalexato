/**
 * CONFIGURAÇÃO CENTRAL DE LANÇAMENTO — EditalExato (Jandira)
 *
 * Um único lugar para preço, autor, checkout da Hotmart, amostra grátis em PDF,
 * URL do site e dados do controlador LGPD.
 *
 * Como atualizar (cerca de 5 minutos), escolha UM dos caminhos:
 *   A) Editar os valores padrão (FALLBACK) abaixo, fazer commit e publicar; ou
 *   B) Definir a variável de ambiente correspondente no painel da hospedagem e
 *      publicar de novo (as variáveis são lidas na hora do build).
 *
 * Variáveis aceitas (todas opcionais):
 *   NEXT_PUBLIC_SITE_URL               URL pública do site, sem barra no fim.
 *   NEXT_PUBLIC_JANDIRA_PRECO          Preço exibido da apostila de Jandira.
 *   NEXT_PUBLIC_JANDIRA_AUTOR          Nome do autor exibido na página.
 *   NEXT_PUBLIC_HOTMART_JANDIRA_URL    Link de checkout da Hotmart (https://...). Vazio = botão "Em breve".
 *   NEXT_PUBLIC_AMOSTRA_JANDIRA_URL    Caminho/URL do PDF da amostra grátis.
 *   NEXT_PUBLIC_LGPD_CONTROLADOR_NOME  Nome ou razão social do controlador.
 *   NEXT_PUBLIC_LGPD_CONTROLADOR_DOC   CPF/CNPJ e endereço do controlador (ou status).
 *   NEXT_PUBLIC_LGPD_CONTATO_EMAIL     E-mail de contato para assuntos de privacidade.
 *
 * Não coloque senha, token ou chave aqui: este arquivo vai para o navegador.
 */

const FALLBACK = {
  siteUrl: "https://editalexato.vercel.app",
  jandiraPreco: "R$ 29–39 (a definir)",
  jandiraAutor: "[Autor a definir]",
  hotmartJandiraUrl: "",
  amostraJandiraUrl: "/amostras/EditalExato_AmostraGratis_Jandira_2026.pdf",
  lgpdControladorNome: "[Controlador a definir: nome ou razão social]",
  lgpdControladorDoc: "[CPF/CNPJ e endereço a definir]",
  lgpdContatoEmail: "[E-mail de contato para assuntos de privacidade a definir]",
} as const;

type EnvKey =
  | "NEXT_PUBLIC_SITE_URL"
  | "NEXT_PUBLIC_JANDIRA_PRECO"
  | "NEXT_PUBLIC_JANDIRA_AUTOR"
  | "NEXT_PUBLIC_HOTMART_JANDIRA_URL"
  | "NEXT_PUBLIC_AMOSTRA_JANDIRA_URL"
  | "NEXT_PUBLIC_LGPD_CONTROLADOR_NOME"
  | "NEXT_PUBLIC_LGPD_CONTROLADOR_DOC"
  | "NEXT_PUBLIC_LGPD_CONTATO_EMAIL";

/** Lê a variável no servidor (process.env) e, no navegador, o valor embutido pelo Vite. */
function readEnv(key: EnvKey): string | undefined {
  let value: unknown;
  if (typeof process !== "undefined" && process.env) value = process.env[key];
  if (typeof value !== "string" || !value.trim()) {
    const meta = (import.meta as ImportMeta & { env?: Record<string, unknown> }).env;
    value = meta?.[key];
  }
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

function pick(key: EnvKey, fallback: string): string {
  return readEnv(key) ?? fallback;
}

/**
 * Aceita só link https. Qualquer outra coisa
 * mantém o botão "Em breve", sem link quebrado.
 */
export function normalizeHotmartUrl(raw: string): string {
  const value = raw.trim();
  if (!value) return "";
  try {
    const url = new URL(value);
    if (url.protocol !== "https:") return "";
    return url.toString();
  } catch {
    return "";
  }
}

export const SITE_URL = pick("NEXT_PUBLIC_SITE_URL", FALLBACK.siteUrl).replace(/\/+$/, "");

export const JANDIRA_PRECO = pick("NEXT_PUBLIC_JANDIRA_PRECO", FALLBACK.jandiraPreco);
export const JANDIRA_AUTOR = pick("NEXT_PUBLIC_JANDIRA_AUTOR", FALLBACK.jandiraAutor);

export const HOTMART_JANDIRA_URL = normalizeHotmartUrl(
  pick("NEXT_PUBLIC_HOTMART_JANDIRA_URL", FALLBACK.hotmartJandiraUrl),
);

export const AMOSTRA_JANDIRA_PDF_PATH = FALLBACK.amostraJandiraUrl;
export const AMOSTRA_JANDIRA_URL = pick("NEXT_PUBLIC_AMOSTRA_JANDIRA_URL", FALLBACK.amostraJandiraUrl);

export const LGPD = {
  controladorNome: pick("NEXT_PUBLIC_LGPD_CONTROLADOR_NOME", FALLBACK.lgpdControladorNome),
  controladorDoc: pick("NEXT_PUBLIC_LGPD_CONTROLADOR_DOC", FALLBACK.lgpdControladorDoc),
  contatoEmail: pick("NEXT_PUBLIC_LGPD_CONTATO_EMAIL", FALLBACK.lgpdContatoEmail),
} as const;

/** Texto do controlador usado em /privacidade e /termos. */
export const CONTROLADOR = `${LGPD.controladorNome}, ${LGPD.controladorDoc}`;
export const CONTATO_PRIVACIDADE = LGPD.contatoEmail;

/** Monta URL absoluta a partir de um caminho do site. */
export function absoluteUrl(path: string): string {
  if (/^https?:\/\//.test(path)) return path;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

export const JANDIRA_SEO_TITLE =
  "Apostila Concurso Prefeitura de Jandira Auxiliar Administrativo 2026/2027 | EditalExato";
export const JANDIRA_SEO_DESCRIPTION =
  "Apostila em PDF para o concurso da Prefeitura de Jandira, cargo de Auxiliar Administrativo: conteúdo programático do edital tópico por tópico, questões inéditas e gabarito comentado. Veja a amostra grátis.";
