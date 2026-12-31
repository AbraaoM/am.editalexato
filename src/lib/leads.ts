import { isValidLeadSlug } from "../data/catalog.ts";
import { AMOSTRA_PDF_URL } from "../config/launch.ts";

/** Validação e gravação do opt-in de e-mail. Sem dependência de banco aqui, para testar isolado. */

export const EMAIL_MAX = 254;
export const SLUG_MAX = 120;
export const SOURCE_MAX = 60;

export type LeadInput = {
  email: string;
  slug: string;
  source: string;
};

/** Resultado da validação. `consent` diz se a pessoa autorizou receber avisos por e-mail. */
export type LeadChecked = LeadInput & { consent: boolean };

export type LeadValidation =
  | { ok: true; value: LeadChecked; spam: false }
  | { ok: true; spam: true }
  | { ok: false; message: string };

// Formato básico: sem espaços, um @, domínio com ponto. Não tenta validar se a caixa existe.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function validateLeadPayload(body: unknown): LeadValidation {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { ok: false, message: "Dados inválidos." };
  }
  const data = body as Record<string, unknown>;

  // Honeypot: campo oculto que pessoas não preenchem. Preenchido = robô.
  if (typeof data.website === "string" && data.website.trim() !== "") {
    return { ok: true, spam: true };
  }

  // A autorização para receber avisos é opcional: sem ela a amostra é liberada e nada é gravado.
  const consent = data.consent === true;

  const emailRaw = typeof data.email === "string" ? data.email : "";
  const email = normalizeEmail(emailRaw);
  if (consent || email) {
    if (!email) return { ok: false, message: "Informe um e-mail." };
    if (email.length > EMAIL_MAX) return { ok: false, message: "O e-mail é longo demais." };
    if (!EMAIL_RE.test(email)) return { ok: false, message: "Digite um e-mail válido." };
  }

  if (typeof data.slug !== "string" || !data.slug || data.slug.length > SLUG_MAX || !isValidLeadSlug(data.slug)) {
    return { ok: false, message: "Cargo não encontrado." };
  }

  let source = "pagina-anpd";
  if (typeof data.source === "string" && data.source.trim()) {
    const s = data.source.trim();
    if (s.length > SOURCE_MAX || !/^[a-z0-9_-]+$/i.test(s)) {
      return { ok: false, message: "Origem inválida." };
    }
    source = s;
  }

  return { ok: true, spam: false, value: { email, slug: data.slug, source, consent } };
}

export type LeadStore = {
  /** Insere o lead. Retorna true se inseriu, false se já existia (email + slug). */
  insert(lead: LeadInput): Promise<boolean>;
};

export type LeadResult = { status: number; body: { ok: boolean; message: string; sampleUrl?: string } };

export const MSG = {
  criado: "Pronto. Sua amostra grátis em PDF está liberada abaixo.",
  repetido: "Este e-mail já está cadastrado. Sua amostra grátis em PDF está liberada abaixo.",
  indisponivel: "Não foi possível cadastrar agora. Tente de novo mais tarde.",
  semCadastro: "Pronto. Sua amostra grátis em PDF está liberada abaixo. Seu e-mail não foi cadastrado para avisos.",
} as const;

export async function handleLead(body: unknown, store: LeadStore): Promise<LeadResult> {
  const checked = validateLeadPayload(body);
  if (!checked.ok) return { status: 400, body: { ok: false, message: checked.message } };
  // Robô: responde como sucesso, sem gravar nada.
  if (checked.spam) return { status: 200, body: { ok: true, message: MSG.criado, sampleUrl: AMOSTRA_PDF_URL } };
  // Sem autorização para avisos: libera a amostra sem guardar o e-mail (LGPD: avisos só para quem autorizou).
  if (!checked.value.consent) {
    return { status: 200, body: { ok: true, message: MSG.semCadastro, sampleUrl: AMOSTRA_PDF_URL } };
  }
  try {
    const inserted = await store.insert(checked.value);
    return inserted
      ? { status: 201, body: { ok: true, message: MSG.criado, sampleUrl: AMOSTRA_PDF_URL } }
      : { status: 200, body: { ok: true, message: MSG.repetido, sampleUrl: AMOSTRA_PDF_URL } };
  } catch {
    return { status: 503, body: { ok: false, message: MSG.indisponivel } };
  }
}
