/**
 * Rastreamento leve do funil: UTMs -> checkout da Hotmart (src/sck), clique no checkout
 * Meta Pixel (opcional, controlado por NEXT_PUBLIC_META_PIXEL_ID)
 * e Google Analytics 4 (opcional, controlado por NEXT_PUBLIC_GA_MEASUREMENT_ID).
 *
 * Tudo aqui é seguro sem navegador (SSR) e sem Pixel/GA4 configurado (no-op).
 */

export const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"] as const;
export type UtmKey = (typeof UTM_KEYS)[number];
export type UtmParams = Partial<Record<UtmKey, string>>;

export const UTM_STORAGE_KEY = "editalexato_utms";
const UTM_VALUE_MAX = 60;
const TRACK_VALUE_MAX = 120;

type StorageLike = Pick<Storage, "getItem" | "setItem">;

/** Mantém só letras, números e . _ ~ | : - ; espaços viram "-". Corta no limite. */
export function sanitizeTrackingValue(raw: unknown, max: number = UTM_VALUE_MAX): string {
  if (typeof raw !== "string") return "";
  return raw
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^A-Za-z0-9._~|:-]/g, "")
    .slice(0, max);
}

/** Lê as UTMs presentes na query string (com ou sem "?"). */
export function readUtmsFromSearch(search: string): UtmParams {
  const params = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
  const out: UtmParams = {};
  for (const key of UTM_KEYS) {
    const value = sanitizeTrackingValue(params.get(key));
    if (value) out[key] = value;
  }
  return out;
}

export function hasUtms(utms: UtmParams): boolean {
  return UTM_KEYS.some((k) => Boolean(utms[k]));
}

function safeStorage(storage?: StorageLike | null): StorageLike | null {
  if (storage !== undefined) return storage;
  try {
    return typeof window !== "undefined" ? window.sessionStorage : null;
  } catch {
    return null;
  }
}

export function loadStoredUtms(storage?: StorageLike | null): UtmParams {
  const store = safeStorage(storage);
  if (!store) return {};
  try {
    const raw = store.getItem(UTM_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const out: UtmParams = {};
    for (const key of UTM_KEYS) {
      const value = sanitizeTrackingValue(parsed?.[key]);
      if (value) out[key] = value;
    }
    return out;
  } catch {
    return {};
  }
}

/**
 * Captura as UTMs da URL atual. Se a URL traz alguma UTM, ela substitui a guardada
 * (último toque). Se não traz, devolve a guardada na sessão (ex.: navegou da home para /anpd-*).
 */
export function captureUtms(search: string, storage?: StorageLike | null): UtmParams {
  const fromUrl = readUtmsFromSearch(search);
  if (hasUtms(fromUrl)) {
    const store = safeStorage(storage);
    try {
      store?.setItem(UTM_STORAGE_KEY, JSON.stringify(fromUrl));
    } catch {
      // sessionStorage indisponível (modo privado restrito): segue só com a URL.
    }
    return fromUrl;
  }
  return loadStoredUtms(storage);
}

/** Valor de src: origem da visita (utm_source, com utm_medium quando houver). */
export function buildHotmartSrc(utms: UtmParams): string {
  const parts = [utms.utm_source, utms.utm_medium].filter(Boolean) as string[];
  return sanitizeTrackingValue(parts.length ? parts.join("|") : "site", TRACK_VALUE_MAX);
}

/** Valor de sck: cargo + campanha/conteúdo/termo, para separar venda por cargo e criativo. */
export function buildHotmartSck(cargoSlug: string, utms: UtmParams): string {
  const parts = [cargoSlug, utms.utm_campaign, utms.utm_content, utms.utm_term].filter(Boolean) as string[];
  return sanitizeTrackingValue(parts.join("|"), TRACK_VALUE_MAX);
}

/**
 * Acrescenta src/sck ao checkout da Hotmart sem apagar parâmetros que já existam na URL.
 * Só aceita https://pay.hotmart.com; qualquer outra coisa volta como veio.
 */
export function buildHotmartCheckoutUrl(baseUrl: string, cargoSlug: string, utms: UtmParams = {}): string {
  if (!baseUrl) return baseUrl;
  let url: URL;
  try {
    url = new URL(baseUrl);
  } catch {
    return baseUrl;
  }
  if (url.protocol !== "https:" || url.hostname !== "pay.hotmart.com") return baseUrl;
  if (!url.searchParams.has("src")) url.searchParams.set("src", buildHotmartSrc(utms));
  if (!url.searchParams.has("sck")) url.searchParams.set("sck", buildHotmartSck(sanitizeTrackingValue(cargoSlug), utms));
  return url.toString();
}

export type CheckoutClick = {
  event: "checkout_click";
  cargo: string;
  src: string;
  sck: string;
  path: string;
  utms: UtmParams;
};

/** Envia o clique de checkout para /api/track (log estruturado no servidor). Nunca lança erro. */
export function sendCheckoutClick(payload: CheckoutClick): boolean {
  try {
    if (typeof window === "undefined") return false;
    const body = JSON.stringify(payload);
    if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
      const blob = new Blob([body], { type: "application/json" });
      if (navigator.sendBeacon("/api/track", blob)) return true;
    }
    void fetch("/api/track", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body,
      keepalive: true,
    }).catch(() => undefined);
    return true;
  } catch {
    return false;
  }
}

// ---------------------------------------------------------------- Meta Pixel

type Fbq = ((...args: unknown[]) => void) & { queue?: unknown[]; loaded?: boolean };

declare global {
  interface Window {
    fbq?: Fbq;
    _fbq?: Fbq;
  }
}

/** Aceita só ID numérico (o formato dos Pixels da Meta). */
export function normalizePixelId(raw: unknown): string {
  if (typeof raw !== "string") return "";
  const value = raw.trim();
  return /^\d{5,20}$/.test(value) ? value : "";
}

export const META_PIXEL_SCRIPT_SRC = "https://connect.facebook.net/en_US/fbevents.js";

/**
 * Carrega o Meta Pixel e dispara o PageView inicial. Sem ID válido, não faz nada
 * (nenhum <script>, nenhuma requisição a connect.facebook.net).
 */
export function initMetaPixel(pixelId: unknown): boolean {
  const id = normalizePixelId(pixelId);
  if (!id || typeof window === "undefined" || typeof document === "undefined") return false;
  try {
    if (!window.fbq) {
      const fbq = function (...args: unknown[]) {
        const f = fbq as Fbq & { callMethod?: (...a: unknown[]) => void };
        if (f.callMethod) f.callMethod(...args);
        else f.queue?.push(args);
      } as Fbq & { push?: unknown; version?: string; queue: unknown[] };
      fbq.push = fbq;
      fbq.loaded = true;
      fbq.version = "2.0";
      fbq.queue = [];
      window.fbq = fbq;
      window._fbq = window._fbq || fbq;
      const script = document.createElement("script");
      script.async = true;
      script.src = META_PIXEL_SCRIPT_SRC;
      script.setAttribute("data-meta-pixel", id);
      const first = document.getElementsByTagName("script")[0];
      if (first?.parentNode) first.parentNode.insertBefore(script, first);
      else document.head.appendChild(script);
    }
    window.fbq("init", id);
    window.fbq("track", "PageView");
    return true;
  } catch {
    return false;
  }
}

/** Dispara um evento padrão do Pixel. Sem Pixel carregado (ID vazio), é no-op. */
export function trackPixelEvent(event: string, params?: Record<string, unknown>): boolean {
  try {
    if (typeof window === "undefined" || typeof window.fbq !== "function") return false;
    if (params) window.fbq("track", event, params);
    else window.fbq("track", event);
    return true;
  } catch {
    return false;
  }
}

export const PIXEL_PRICE_BRL = { value: 49, currency: "BRL" } as const;

// ---------------------------------------------------------------- Google Analytics 4

type Gtag = (...args: unknown[]) => void;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: Gtag;
  }
}

export const GA_SCRIPT_BASE = "https://www.googletagmanager.com/gtag/js?id=";

/** Aceita só ID de medição do GA4 (G- seguido de letras/números). Devolve em maiúsculas ou null. */
export function normalizeGaMeasurementId(raw: string | undefined | null): string | null {
  if (typeof raw !== "string") return null;
  const value = raw.trim();
  return /^(G-[A-Z0-9]+)$/i.test(value) ? value.toUpperCase() : null;
}

let gaInitializedId: string | null = null;

/**
 * Carrega o gtag.js do GA4 uma única vez. Sem ID válido (ou fora do navegador), não faz nada.
 * Configura com send_page_view: false porque o page_view é enviado pelo roteador (TrackingProvider),
 * evitando contagem dupla na navegação SPA.
 */
export function initGoogleAnalytics(rawId: string | undefined | null): boolean {
  const id = normalizeGaMeasurementId(rawId);
  if (!id || typeof window === "undefined" || typeof document === "undefined") return false;
  if (gaInitializedId === id && typeof window.gtag === "function") return true;
  try {
    window.dataLayer = window.dataLayer || [];
    if (typeof window.gtag !== "function") {
      // O gtag.js só processa objetos `arguments`; um array comum seria ignorado.
      window.gtag = function gtag() {
        // eslint-disable-next-line prefer-rest-params
        window.dataLayer?.push(arguments);
      };
    }
    if (!document.querySelector(`script[data-ga-measurement="${id}"]`)) {
      const script = document.createElement("script");
      script.async = true;
      script.src = `${GA_SCRIPT_BASE}${encodeURIComponent(id)}`;
      script.setAttribute("data-ga-measurement", id);
      document.head.appendChild(script);
    }
    window.gtag("js", new Date());
    window.gtag("config", id, { send_page_view: false });
    gaInitializedId = id;
    return true;
  } catch {
    return false;
  }
}

/** Envia um evento ao GA4. Sem GA4 carregado (ID vazio), é no-op. Nunca lança erro. */
export function trackGaEvent(event: string, params?: Record<string, unknown>): boolean {
  try {
    if (typeof window === "undefined" || typeof window.gtag !== "function") return false;
    if (params) window.gtag("event", event, params);
    else window.gtag("event", event);
    return true;
  } catch {
    return false;
  }
}
