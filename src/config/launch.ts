/**
 * CONFIGURAÇÃO CENTRAL DE LANÇAMENTO — EditalExato
 *
 * Um único lugar para URL do site, autor e dados do controlador LGPD.
 * Preços e links de checkout da ANPD ficam em src/config/anpd.ts.
 *
 * Variáveis aceitas (todas opcionais):
 *   NEXT_PUBLIC_SITE_URL               URL pública do site, sem barra no fim.
 *   NEXT_PUBLIC_EDITALEXATO_AUTOR      Nome do autor/responsável editorial exibido nas páginas.
 *   NEXT_PUBLIC_LGPD_CONTROLADOR_NOME  Nome ou razão social do controlador.
 *   NEXT_PUBLIC_LGPD_CONTROLADOR_DOC   CPF/CNPJ e endereço do controlador (ou status).
 *   NEXT_PUBLIC_LGPD_CONTATO_EMAIL     E-mail de contato para assuntos de privacidade.
 *   NEXT_PUBLIC_GA_MEASUREMENT_ID      ID de medição do Google Analytics 4 (G-XXXXXXXXXX).
 *
 * Não coloque senha, token ou chave aqui: este arquivo vai para o navegador.
 */

const FALLBACK = {
  siteUrl: "https://editalexato.vercel.app",
  autor: "Equipe Editorial EditalExato",
  lgpdControladorNome: "[Controlador a definir: nome ou razão social]",
  lgpdControladorDoc: "[CPF/CNPJ e endereço a definir]",
  lgpdContatoEmail: "[E-mail de contato para assuntos de privacidade a definir]",
} as const;

/** Lê a variável no servidor (process.env) e, no navegador, o valor embutido pelo Vite. */
export function readPublicEnv(key: string): string | undefined {
  let value: unknown;
  if (typeof process !== "undefined" && process.env) value = process.env[key];
  if (typeof value !== "string" || !value.trim()) {
    const meta = (import.meta as ImportMeta & { env?: Record<string, unknown> }).env;
    value = meta?.[key];
  }
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

export function pickPublicEnv(key: string, fallback: string): string {
  return readPublicEnv(key) ?? fallback;
}

/**
 * Aceita só link https. Qualquer outra coisa
 * mantém o fallback sem link quebrado.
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

export const SITE_URL = pickPublicEnv("NEXT_PUBLIC_SITE_URL", FALLBACK.siteUrl).replace(/\/+$/, "");

export const AUTOR = pickPublicEnv("NEXT_PUBLIC_EDITALEXATO_AUTOR", FALLBACK.autor);

export const LGPD = {
  controladorNome: pickPublicEnv("NEXT_PUBLIC_LGPD_CONTROLADOR_NOME", FALLBACK.lgpdControladorNome),
  controladorDoc: pickPublicEnv("NEXT_PUBLIC_LGPD_CONTROLADOR_DOC", FALLBACK.lgpdControladorDoc),
  contatoEmail: pickPublicEnv("NEXT_PUBLIC_LGPD_CONTATO_EMAIL", FALLBACK.lgpdContatoEmail),
} as const;

/** Texto do controlador usado em /privacidade e /termos. */
export const CONTROLADOR = `${LGPD.controladorNome}, ${LGPD.controladorDoc}`;
export const CONTATO_PRIVACIDADE = LGPD.contatoEmail;

/** Amostra grátis em PDF (arquivo estático em public/amostras). Entregue após o opt-in em /api/leads. */
export const AMOSTRA_PDF_URL = "/amostras/EditalExato_AmostraGratis_ANPD_2026.pdf";

/**
 * ID do Meta Pixel (somente números). Vazio = pixel desligado: nenhum script é injetado
 * e todas as funções de rastreamento viram no-op.
 */
export const META_PIXEL_ID = readPublicEnv("NEXT_PUBLIC_META_PIXEL_ID") ?? "";

/**
 * ID de medição do Google Analytics 4 (G-XXXXXXXXXX). Vazio = GA4 desligado: nenhum script é injetado
 * e os eventos do GA4 viram no-op.
 */
export const GA_MEASUREMENT_ID = readPublicEnv("NEXT_PUBLIC_GA_MEASUREMENT_ID") ?? "";

/** Monta URL absoluta a partir de um caminho do site. */
export function absoluteUrl(path: string): string {
  if (/^https?:\/\//.test(path)) return path;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}
