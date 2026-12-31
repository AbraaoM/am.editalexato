/**
 * Rastreamento leve do funil: UTMs -> checkout da Hotmart (src/sck), clique no checkout
 * Meta Pixel (opcional, controlado por NEXT_PUBLIC_META_PIXEL_ID)
 * e Google Analytics 4 (opcional, controlado por NEXT_PUBLIC_GA_MEASUREMENT_ID).
 *
 * Tudo aqui é seguro sem navegador (SSR) e sem Pixel/GA4 configurado (no-op).
 */

export const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"] as const;
export type UtmKey = (typeof UTM_KEYS)[number];
/** Identificadores de clique do Google Ads (auto-tagging): gclid, e gbraid/wbraid no iOS. */
export const CLICK_ID_KEYS = ["gclid", "gbraid", "wbraid"] as const;
export type ClickIdKey = (typeof CLICK_ID_KEYS)[number];
export type ClickIds = Partial<Record<ClickIdKey, string>>;
/** UTMs da visita e, quando houver, os identificadores de clique do Google Ads guardados junto. */
export type UtmParams = Partial<Record<UtmKey, string>> & ClickIds;

export const UTM_STORAGE_KEY = "editalexato_utms";
const UTM_VALUE_MAX = 60;
const TRACK_VALUE_MAX = 120;
const CLICK_ID_MAX = 200;
/**
 * Limite do sck. A Central de Ajuda da Hotmart fala em códigos de até 30 caracteres, mas o sck atual
 * (cargo + campanha) já passa disso e é aceito; mantemos o teto de 120 já usado pelo site.
 */
const SCK_MAX = TRACK_VALUE_MAX;
/** Com identificador de clique, o sck pode ir até 255 para caber cargo + gclid inteiro. */
const SCK_COM_CLIQUE_MAX = 255;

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

/**
 * Identificadores de clique diferenciam maiúsculas de minúsculas e podem trazer "_" e "-":
 * só removemos espaços e caracteres fora de [A-Za-z0-9._-], sem normalizar o resto.
 */
export function sanitizeClickId(raw: unknown): string {
  if (typeof raw !== "string") return "";
  return raw.trim().replace(/[^A-Za-z0-9._-]/g, "").slice(0, CLICK_ID_MAX);
}

/** Lê gclid/gbraid/wbraid presentes na query string (com ou sem "?"). */
export function readClickIdsFromSearch(search: string): ClickIds {
  const params = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
  const out: ClickIds = {};
  for (const key of CLICK_ID_KEYS) {
    const value = sanitizeClickId(params.get(key));
    if (value) out[key] = value;
  }
  return out;
}

function hasClickIds(ids: ClickIds): boolean {
  return CLICK_ID_KEYS.some((k) => Boolean(ids[k]));
}

function pickClickIds(source: Record<string, unknown> | ClickIds | null | undefined): ClickIds {
  const out: ClickIds = {};
  for (const key of CLICK_ID_KEYS) {
    const value = sanitizeClickId(source?.[key]);
    if (value) out[key] = value;
  }
  return out;
}

function safeStorage(storage?: StorageLike | null): StorageLike | null {
  if (storage !== undefined) return storage;
  try {
    return typeof window !== "undefined" ? window.sessionStorage : null;
  } catch {
    return null;
  }
}

function readStoredRecord(store: StorageLike | null): Record<string, unknown> {
  if (!store) return {};
  try {
    const raw = store.getItem(UTM_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? (parsed as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

function pickUtms(parsed: Record<string, unknown>): UtmParams {
  const out: UtmParams = {};
  for (const key of UTM_KEYS) {
    const value = sanitizeTrackingValue(parsed?.[key]);
    if (value) out[key] = value;
  }
  return out;
}

export function loadStoredUtms(storage?: StorageLike | null): UtmParams {
  const parsed = readStoredRecord(safeStorage(storage));
  return { ...pickUtms(parsed), ...pickClickIds(parsed) };
}

/**
 * Captura as UTMs e os identificadores de clique (gclid/gbraid/wbraid) da URL atual.
 * UTMs: se a URL traz alguma UTM, ela substitui a guardada (último toque); se não traz, devolve a
 * guardada na sessão (ex.: navegou da home para /anpd-*).
 * Cliques do Google Ads: seguem a mesma regra, de forma independente das UTMs (o auto-tagging manda
 * só o gclid, sem UTM). Um novo clique substitui o anterior; sem clique novo, mantém o da sessão.
 */
export function captureUtms(search: string, storage?: StorageLike | null): UtmParams {
  const store = safeStorage(storage);
  const stored = readStoredRecord(store);
  const fromUrl = readUtmsFromSearch(search);
  const clicksFromUrl = readClickIdsFromSearch(search);

  const utms = hasUtms(fromUrl) ? fromUrl : pickUtms(stored);
  const clicks = hasClickIds(clicksFromUrl) ? clicksFromUrl : pickClickIds(stored);

  if (hasUtms(fromUrl) || hasClickIds(clicksFromUrl)) {
    try {
      store?.setItem(UTM_STORAGE_KEY, JSON.stringify({ ...utms, ...clicks }));
    } catch {
      // sessionStorage indisponível (modo privado restrito): segue só com a URL.
    }
  }
  return { ...utms, ...clicks };
}

/** Valor de src: origem da visita (utm_source, com utm_medium quando houver). */
export function buildHotmartSrc(utms: UtmParams): string {
  const parts = [utms.utm_source, utms.utm_medium].filter(Boolean) as string[];
  return sanitizeTrackingValue(parts.length ? parts.join("|") : "site", TRACK_VALUE_MAX);
}

/**
 * Valor de sck: cargo + campanha/conteúdo/termo, para separar venda por cargo e criativo.
 * Com clique do Google Ads, acrescenta "gclid:<id>" (ou gbraid:/wbraid:) no fim, preservando o
 * formato anterior. Se passar do limite do sck, descarta antes termo, conteúdo e campanha, para
 * manter o cargo e o identificador de clique inteiros.
 */
export function buildHotmartSck(cargoSlug: string, utms: UtmParams): string {
  const cargo = sanitizeTrackingValue(cargoSlug);
  const optional = [utms.utm_campaign, utms.utm_content, utms.utm_term]
    .map((v) => sanitizeTrackingValue(v))
    .filter(Boolean);
  const clickKey = CLICK_ID_KEYS.find((k) => sanitizeClickId(utms[k]));
  const click = clickKey ? `${clickKey}:${sanitizeClickId(utms[clickKey])}` : "";

  const join = (opts: string[]) => [cargo, ...opts, click].filter(Boolean).join("|");
  let kept = optional;
  const limiteOpcionais = click ? SCK_COM_CLIQUE_MAX : SCK_MAX;
  while (join(kept).length > limiteOpcionais && kept.length) kept = kept.slice(0, -1);
  const value = join(kept);
  const limite = click ? SCK_COM_CLIQUE_MAX : SCK_MAX;
  if (value.length <= limite) return value;
  // Cargo + clique ainda acima do limite: mantém o clique inteiro (é o que liga a venda ao anúncio).
  return click ? click.slice(0, limite) : value.slice(0, limite);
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
  /** Posição do botão clicado (topo, meio, fim, barra-mobile), quando informada. */
  posicao?: string;
  /** document.referrer; o servidor guarda só origem + caminho. */
  referrer?: string;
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

// ---------------------------------------------------------------- Consentimento de cookies de anúncios

export const COOKIE_CONSENT_KEY = "editalexato_cookie_consent";
export type CookieConsent = "accepted" | "declined";
const COOKIE_CONSENT_EVENT = "editalexato:cookie-consent";

type CookieConsentSnapshot = {
  consent: CookieConsent | null;
  open: boolean;
};

export const COOKIE_CONSENT_SERVER: CookieConsentSnapshot = { consent: null, open: false };
let consentSnapshot: CookieConsentSnapshot = COOKIE_CONSENT_SERVER;
let memoryOnly = false;

function parseConsent(value: unknown): CookieConsent | null {
  return value === "accepted" || value === "declined" ? value : null;
}

function readStoredConsent(): CookieConsent | null {
  try {
    const stored = parseConsent(window.localStorage.getItem(COOKIE_CONSENT_KEY));
    return memoryOnly ? consentSnapshot.consent : stored;
  } catch {
    return consentSnapshot.consent;
  }
}

export function readCookieConsent(): CookieConsent | null {
  if (typeof window === "undefined") return null;
  return readStoredConsent();
}

export function getCookieConsentSnapshot(): CookieConsentSnapshot {
  return consentSnapshot;
}

function publishConsent(consent: CookieConsent | null, open: boolean) {
  if (
    consentSnapshot.consent === consent &&
    consentSnapshot.open === open &&
    consentSnapshot !== COOKIE_CONSENT_SERVER
  )
    return;
  consentSnapshot = { consent, open };
  window.dispatchEvent(new Event(COOKIE_CONSENT_EVENT));
}

function stopMetaPixel() {
  try {
    if (typeof window !== "undefined" && typeof window.fbq === "function" && metaPixelId) {
      window.fbq("consent", "revoke");
    }
    if (typeof document !== "undefined") {
      for (const name of ["_fbp", "_fbc"]) {
        document.cookie = `${name}=; Max-Age=0; path=/`;
        const host = window.location?.hostname;
        if (host) {
          document.cookie = `${name}=; Max-Age=0; path=/; domain=${host}`;
          document.cookie = `${name}=; Max-Age=0; path=/; domain=.${host}`;
        }
      }
    }
  } catch {
    // A revogação continua valendo: os eventos verificam o consentimento antes de enviar.
  }
}

export function setCookieConsent(consent: CookieConsent): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(COOKIE_CONSENT_KEY, consent);
    memoryOnly = false;
  } catch {
    memoryOnly = true;
    try {
      window.localStorage.removeItem(COOKIE_CONSENT_KEY);
    } catch {
      // Sem armazenamento: a escolha vale apenas nesta página.
    }
  }
  consentSnapshot = { consent, open: false };
  if (consent === "declined" && metaPixelId) stopMetaPixel();
  window.dispatchEvent(new Event(COOKIE_CONSENT_EVENT));
}

/** Reabre o aviso para o visitante mudar ou revogar a escolha. */
export function reopenCookieConsent(): void {
  if (typeof window === "undefined") return;
  consentSnapshot = { consent: readCookieConsent(), open: true };
  window.dispatchEvent(new Event(COOKIE_CONSENT_EVENT));
}

function refreshConsentFromStorage(event?: StorageEvent) {
  if (event && event.key !== null && event.key !== COOKIE_CONSENT_KEY) return;
  if (event) memoryOnly = false;
  const consent = readCookieConsent();
  if (consent !== "accepted" && metaPixelId) stopMetaPixel();
  publishConsent(consent, consent === null || consentSnapshot.open);
}

const consentListeners = new Set<() => void>();
function onConsentStorage(event: StorageEvent) {
  refreshConsentFromStorage(event);
}
function onConsentChange() {
  for (const listener of consentListeners) listener();
}

export function subscribeCookieConsent(listener: () => void): () => void {
  if (typeof window === "undefined") return () => undefined;
  if (consentListeners.size === 0) {
    window.addEventListener("storage", onConsentStorage);
    window.addEventListener(COOKIE_CONSENT_EVENT, onConsentChange);
  }
  consentListeners.add(listener);
  if (consentSnapshot === COOKIE_CONSENT_SERVER) {
    const consent = readCookieConsent();
    publishConsent(consent, consent === null);
  } else {
    listener();
  }
  return () => {
    consentListeners.delete(listener);
    if (consentListeners.size === 0) {
      window.removeEventListener("storage", onConsentStorage);
      window.removeEventListener(COOKIE_CONSENT_EVENT, onConsentChange);
    }
  };
}

// ---------------------------------------------------------------- Meta Pixel

let metaPixelId: string | null = null;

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
 * Carrega o Meta Pixel e dispara o PageView inicial somente após o visitante aceitar.
 * Sem consentimento ou sem ID válido, não faz nada
 * (nenhum <script>, nenhuma requisição a connect.facebook.net).
 */
export function initMetaPixel(pixelId: unknown): boolean {
  const id = normalizePixelId(pixelId);
  if (!id || typeof window === "undefined" || typeof document === "undefined") return false;
  if (readCookieConsent() !== "accepted") return false;
  try {
    if (metaPixelId === id && typeof window.fbq === "function") {
      window.fbq("consent", "grant");
      window.fbq("track", "PageView");
      return true;
    }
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
    window.fbq("consent", "grant");
    window.fbq("init", id);
    window.fbq("track", "PageView");
    metaPixelId = id;
    return true;
  } catch {
    return false;
  }
}

/** Dispara um evento padrão do Pixel. Sem Pixel carregado (ID vazio), é no-op. */
export function trackPixelEvent(event: string, params?: Record<string, unknown>): boolean {
  try {
    if (typeof window === "undefined" || typeof window.fbq !== "function") return false;
    if (readCookieConsent() !== "accepted") return false;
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
    window.gtag("consent", "default", {
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
      analytics_storage: "granted",
    });
    if (!document.querySelector(`script[data-ga-measurement="${id}"]`)) {
      const script = document.createElement("script");
      script.async = true;
      script.src = `${GA_SCRIPT_BASE}${encodeURIComponent(id)}`;
      script.setAttribute("data-ga-measurement", id);
      document.head.appendChild(script);
    }
    window.gtag("js", new Date());
    window.gtag("config", id, {
      send_page_view: false,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
    });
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
