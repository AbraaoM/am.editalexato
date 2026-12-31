import { ANPD_SLUGS } from "../config/anpd.ts";
import { sanitizeTrackingValue, UTM_KEYS, type UtmParams } from "./tracking.ts";

/** Validação do POST /api/track. O registro é gravado em checkout_clicks (sem dados pessoais). */

export type TrackRecord = {
  type: "checkout_click";
  cargo: string;
  src: string;
  sck: string;
  path: string;
  utms: UtmParams;
  /** Posição do botão clicado, quando informada. */
  posicao?: string;
  /** Referrer só com origem + caminho, sem query string. */
  referrer: string;
  at: string;
};

/** Mantém só origem e caminho do referrer; descarta query string e fragmento (podem ter dados pessoais). */
export function sanitizeReferrer(raw: unknown): string {
  if (typeof raw !== "string" || !raw.trim()) return "";
  try {
    const u = new URL(raw.trim());
    if (u.protocol !== "https:" && u.protocol !== "http:") return "";
    return (u.origin + u.pathname).slice(0, 300);
  } catch {
    return "";
  }
}

export function parseTrackPayload(body: unknown, now: Date = new Date()): TrackRecord | null {
  if (!body || typeof body !== "object" || Array.isArray(body)) return null;
  const data = body as Record<string, unknown>;
  if (data.event !== "checkout_click") return null;
  if (typeof data.cargo !== "string" || !(ANPD_SLUGS as readonly string[]).includes(data.cargo)) return null;
  const utms: UtmParams = {};
  if (data.utms && typeof data.utms === "object" && !Array.isArray(data.utms)) {
    const raw = data.utms as Record<string, unknown>;
    for (const key of UTM_KEYS) {
      const v = sanitizeTrackingValue(raw[key]);
      if (v) utms[key] = v;
    }
  }
  const path = typeof data.path === "string" && /^\/[A-Za-z0-9\-_/]{0,120}$/.test(data.path) ? data.path : "";
  return {
    type: "checkout_click",
    cargo: data.cargo,
    src: sanitizeTrackingValue(data.src, 120),
    sck: sanitizeTrackingValue(data.sck, 255),
    path,
    utms,
    referrer: sanitizeReferrer(data.referrer),
    ...(typeof data.posicao === "string" && /^(topo|meio|fim|barra-mobile)$/.test(data.posicao)
      ? { posicao: data.posicao }
      : {}),
    at: now.toISOString(),
  };
}
