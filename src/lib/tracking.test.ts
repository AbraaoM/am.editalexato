import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import {
  buildHotmartCheckoutUrl,
  captureUtms,
  initGoogleAnalytics,
  initMetaPixel,
  COOKIE_CONSENT_KEY,
  readCookieConsent,
  setCookieConsent,
  loadStoredUtms,
  normalizeGaMeasurementId,
  normalizePixelId,
  readUtmsFromSearch,
  sanitizeTrackingValue,
  trackGaEvent,
  trackPixelEvent,
  UTM_STORAGE_KEY,
} from "./tracking.ts";
import { parseTrackPayload } from "./track-event.ts";
import { AUTOR } from "../config/launch.ts";
import { handleLead, type LeadStore } from "./leads.ts";
import { LEAD_SLUG_HOME, isValidLeadSlug } from "../data/catalog.ts";

function memoria(): Storage & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return {
    data,
    get length() {
      return data.size;
    },
    clear: () => data.clear(),
    key: (i: number) => [...data.keys()][i] ?? null,
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
    removeItem: (k: string) => void data.delete(k),
  };
}

const CARGO3 = "https://pay.hotmart.com/R109113454I";

describe("responsável editorial", () => {
  it("mostra Equipe Editorial EditalExato e não há mais 'Autor a definir'", () => {
    assert.equal(AUTOR, "Equipe Editorial EditalExato");
    const launch = readFileSync(new URL("../config/launch.ts", import.meta.url), "utf8");
    const pagina = readFileSync(new URL("../components/anpd-sales-page.tsx", import.meta.url), "utf8");
    assert.doesNotMatch(launch, /Autor a definir/);
    assert.doesNotMatch(pagina, /Autor a definir/);
    assert.match(pagina, /Responsável editorial: \{AUTOR\}/);
  });
});

describe("amostra grátis no /api/leads", () => {
  const store: LeadStore = { insert: async () => true };
  it("devolve sampleUrl do PDF após cadastro válido", async () => {
    const r = await handleLead({ email: "a@exemplo.com", consent: true, slug: "anpd-direito" }, store);
    assert.equal(r.status, 201);
    assert.equal(r.body.sampleUrl, "/amostras/EditalExato_AmostraGratis_ANPD_2026.pdf");
  });
  it("devolve sampleUrl também quando o e-mail já estava cadastrado", async () => {
    const r = await handleLead(
      { email: "a@exemplo.com", consent: true, slug: LEAD_SLUG_HOME },
      { insert: async () => false },
    );
    assert.equal(r.status, 200);
    assert.equal(r.body.sampleUrl, "/amostras/EditalExato_AmostraGratis_ANPD_2026.pdf");
  });
  it("não devolve sampleUrl em erro de validação", async () => {
    const r = await handleLead({ email: "x", consent: true, slug: "anpd-direito" }, store);
    assert.equal(r.status, 400);
    assert.equal(r.body.sampleUrl, undefined);
  });
  it("aceita o slug da home e o PDF existe em public/", () => {
    assert.equal(isValidLeadSlug(LEAD_SLUG_HOME), true);
    const pdf = readFileSync(new URL("../../public/amostras/EditalExato_AmostraGratis_ANPD_2026.pdf", import.meta.url));
    assert.equal(pdf.subarray(0, 5).toString(), "%PDF-");
    assert.ok(pdf.length > 10_000 && pdf.length < 2_000_000);
  });
});

describe("UTMs e checkout Hotmart", () => {
  it("lê e sanitiza as UTMs da query string", () => {
    const utms = readUtmsFromSearch("?utm_source=instagram&utm_medium=social&utm_campaign=Lancamento%20ANPD&utm_content=reel<script>&x=1");
    assert.deepEqual(utms, {
      utm_source: "instagram",
      utm_medium: "social",
      utm_campaign: "Lancamento-ANPD",
      utm_content: "reelscript",
    });
    assert.equal(sanitizeTrackingValue("  a b&c=d "), "a-bcd");
  });

  it("guarda as UTMs na sessão e mantém ao navegar para página sem UTM", () => {
    const s = memoria();
    const first = captureUtms("?utm_source=instagram&utm_campaign=lote1", s);
    assert.equal(first.utm_source, "instagram");
    assert.ok(s.data.has(UTM_STORAGE_KEY));
    const later = captureUtms("", s);
    assert.deepEqual(later, { utm_source: "instagram", utm_campaign: "lote1" });
    const novo = captureUtms("?utm_source=google", s);
    assert.deepEqual(novo, { utm_source: "google" });
    assert.deepEqual(loadStoredUtms(s), { utm_source: "google" });
  });

  it("monta src/sck com cargo + UTMs", () => {
    const url = new URL(
      buildHotmartCheckoutUrl(CARGO3, "anpd-qualquer-formacao", {
        utm_source: "instagram",
        utm_medium: "social",
        utm_campaign: "lote1",
        utm_content: "reel2",
      }),
    );
    assert.equal(url.origin + url.pathname, CARGO3);
    assert.equal(url.searchParams.get("src"), "instagram|social");
    assert.equal(url.searchParams.get("sck"), "anpd-qualquer-formacao|lote1|reel2");
  });

  it("sem UTMs, identifica o site e o cargo", () => {
    const url = new URL(buildHotmartCheckoutUrl(CARGO3, "anpd-qualquer-formacao", {}));
    assert.equal(url.searchParams.get("src"), "site");
    assert.equal(url.searchParams.get("sck"), "anpd-qualquer-formacao");
  });

  it("preserva parâmetros que já existem no link da Hotmart", () => {
    const url = new URL(
      buildHotmartCheckoutUrl(CARGO3 + "?off=abc&src=afiliado", "anpd-qualquer-formacao", { utm_source: "ig" }),
    );
    assert.equal(url.searchParams.get("off"), "abc");
    assert.equal(url.searchParams.get("src"), "afiliado");
    assert.equal(url.searchParams.get("sck"), "anpd-qualquer-formacao");
  });

  it("não altera link que não é checkout https da Hotmart", () => {
    assert.equal(buildHotmartCheckoutUrl("", "x"), "");
    assert.equal(buildHotmartCheckoutUrl("#avisos", "x"), "#avisos");
    assert.equal(buildHotmartCheckoutUrl("https://exemplo.com/p", "x"), "https://exemplo.com/p");
  });

  it("captura gclid (e gbraid/wbraid) da URL, preservando maiúsculas", () => {
    const s = memoria();
    const visita = captureUtms("?gclid=Cj0KCQiA_Test-123.abc&utm_source=google&utm_medium=cpc", s);
    assert.equal(visita.gclid, "Cj0KCQiA_Test-123.abc");
    assert.equal(visita.utm_source, "google");
    // Navegou para outra página sem parâmetros: mantém o gclid da sessão.
    assert.equal(captureUtms("", s).gclid, "Cj0KCQiA_Test-123.abc");
    assert.equal(loadStoredUtms(s).gclid, "Cj0KCQiA_Test-123.abc");

    const ios = memoria();
    assert.deepEqual(captureUtms("?gbraid=0AAAAAbbb_CC", ios), { gbraid: "0AAAAAbbb_CC" });
    assert.deepEqual(captureUtms("?wbraid=Cj8KCQ", ios), { wbraid: "Cj8KCQ" });
  });

  it("gclid sozinho não apaga as UTMs guardadas, e UTM nova não apaga o gclid", () => {
    const s = memoria();
    captureUtms("?utm_source=instagram&utm_campaign=lote1", s);
    const comClique = captureUtms("?gclid=AbC_123", s);
    assert.deepEqual(comClique, { utm_source: "instagram", utm_campaign: "lote1", gclid: "AbC_123" });
    const novaUtm = captureUtms("?utm_source=google", s);
    assert.deepEqual(novaUtm, { utm_source: "google", gclid: "AbC_123" });
    // Novo clique substitui o anterior.
    assert.equal(captureUtms("?gclid=Novo456", s).gclid, "Novo456");
  });

  it("repasse do gclid no sck mantém o formato cargo|campanha|conteúdo", () => {
    const url = new URL(
      buildHotmartCheckoutUrl(CARGO3, "anpd-qualquer-formacao", {
        utm_source: "google",
        utm_medium: "cpc",
        utm_campaign: "anpd-pesquisa",
        gclid: "Cj0KCQiA_Test-123",
      }),
    );
    assert.equal(url.searchParams.get("src"), "google|cpc");
    assert.equal(url.searchParams.get("sck"), "anpd-qualquer-formacao|anpd-pesquisa|gclid:Cj0KCQiA_Test-123");

    const semUtm = new URL(buildHotmartCheckoutUrl(CARGO3, "anpd-direito", { gclid: "XyZ9" }));
    assert.equal(semUtm.searchParams.get("sck"), "anpd-direito|gclid:XyZ9");

    const braid = new URL(buildHotmartCheckoutUrl(CARGO3, "anpd-direito", { gbraid: "0AAA_b" }));
    assert.equal(braid.searchParams.get("sck"), "anpd-direito|gbraid:0AAA_b");
  });

  it("sck com gclid longo descarta UTMs opcionais antes de cortar o clique", () => {
    const gclid = "Cj0KCQjw" + "aB3_".repeat(20); // 88 caracteres
    const url = new URL(
      buildHotmartCheckoutUrl(CARGO3, "anpd-tecnologia-da-informacao", {
        utm_campaign: "campanha-pesquisa-anpd-2026",
        utm_content: "anuncio-apostila-ti",
        utm_term: "apostila-anpd-ti",
        gclid,
      }),
    );
    const sck = url.searchParams.get("sck") ?? "";
    assert.ok(sck.length <= 255, sck);
    assert.ok(sck.startsWith("anpd-tecnologia-da-informacao|"));
    assert.ok(sck.endsWith(`gclid:${gclid}`), sck);
  });

  it("o botão mantém o href base da Hotmart no SSR", () => {
    const botao = readFileSync(new URL("../components/botao-hotmart.tsx", import.meta.url), "utf8");
    assert.match(botao, /useState\(url\)/);
    assert.match(botao, /href=\{href \|\| url\}/);
  });
});

describe("Meta Pixel", () => {
  it("só aceita ID numérico", () => {
    assert.equal(normalizePixelId(""), "");
    assert.equal(normalizePixelId(undefined), "");
    assert.equal(normalizePixelId("abc"), "");
    assert.equal(normalizePixelId("1234567890"), "1234567890");
  });

  it("sem ID (ou no servidor) é no-op e não injeta script", () => {
    assert.equal(initMetaPixel(""), false);
    assert.equal(initMetaPixel(undefined), false);
    assert.equal(trackPixelEvent("Lead"), false);
  });

  it("com ID válido carrega o script e dispara init, PageView e eventos", () => {
    const appended: { src?: string; async?: boolean }[] = [];
    const fakeScript = {
      set src(v: string) {
        appended.push({ src: v });
      },
      set async(_v: boolean) {},
      setAttribute() {},
    };
    const g = globalThis as Record<string, unknown>;
    const prevWindow = g.window;
    const prevDocument = g.document;
    const win: Record<string, unknown> = {};
    const saved = new Map<string, string>();
    win.localStorage = {
      getItem: (key: string) => saved.get(key) ?? null,
      setItem: (key: string, value: string) => saved.set(key, value),
      removeItem: (key: string) => saved.delete(key),
    };
    win.dispatchEvent = () => true;
    g.window = win;
    g.document = {
      createElement: () => fakeScript,
      getElementsByTagName: () => [{ parentNode: { insertBefore: () => undefined } }],
      head: { appendChild: () => undefined },
    };
    try {
      assert.equal(initMetaPixel(""), false);
      assert.equal(appended.length, 0);
      // Sem escolha ou com recusa, nada é carregado.
      assert.equal(initMetaPixel("1234567890"), false);
      setCookieConsent("declined");
      assert.equal(saved.get(COOKIE_CONSENT_KEY), "declined");
      assert.equal(initMetaPixel("1234567890"), false);
      assert.equal(appended.length, 0);
      assert.equal(win.fbq, undefined);
      saved.set(COOKIE_CONSENT_KEY, "valor-invalido");
      assert.equal(initMetaPixel("1234567890"), false);

      setCookieConsent("accepted");
      assert.equal(readCookieConsent(), "accepted");
      assert.equal(saved.get(COOKIE_CONSENT_KEY), "accepted");
      assert.equal(initMetaPixel("1234567890"), true);
      assert.equal(appended[0]?.src, "https://connect.facebook.net/en_US/fbevents.js");
      const fbq = win.fbq as unknown as { queue: unknown[][] };
      assert.deepEqual(fbq.queue.splice(0, 1), [["consent", "grant"]]);
      assert.deepEqual(fbq.queue[0], ["init", "1234567890"]);
      assert.deepEqual(fbq.queue[1], ["track", "PageView"]);
      assert.equal(
        trackPixelEvent("InitiateCheckout", { content_name: "anpd-direito", value: 49, currency: "BRL" }),
        true,
      );
      assert.deepEqual(fbq.queue[2], [
        "track",
        "InitiateCheckout",
        { content_name: "anpd-direito", value: 49, currency: "BRL" },
      ]);

      setCookieConsent("declined");
      assert.deepEqual(fbq.queue[3], ["consent", "revoke"]);
      assert.equal(trackPixelEvent("Lead"), false);
      assert.equal(initMetaPixel("1234567890"), false);
      assert.equal(fbq.queue.length, 4);

      // Armazenamento bloqueado: sem erro.
      win.localStorage = {
        getItem() {
          throw new Error("bloqueado");
        },
        setItem() {
          throw new Error("bloqueado");
        },
        removeItem() {
          throw new Error("bloqueado");
        },
      };
      setCookieConsent("declined");
      assert.equal(readCookieConsent(), "declined");
    } finally {
      g.window = prevWindow;
      g.document = prevDocument;
    }
  });
});

describe("Google Analytics 4", () => {
  it("aceita só ID de medição G- e devolve em maiúsculas", () => {
    assert.equal(normalizeGaMeasurementId("G-PMB0YC5WZZ"), "G-PMB0YC5WZZ");
    assert.equal(normalizeGaMeasurementId("  g-pmb0yc5wzz "), "G-PMB0YC5WZZ");
    assert.equal(normalizeGaMeasurementId(""), null);
    assert.equal(normalizeGaMeasurementId(undefined), null);
    assert.equal(normalizeGaMeasurementId(null), null);
    assert.equal(normalizeGaMeasurementId("UA-12345-1"), null);
    assert.equal(normalizeGaMeasurementId("GTM-ABC123"), null);
    assert.equal(normalizeGaMeasurementId("G-ABC<script>"), null);
  });

  it("sem ID (ou no servidor) é no-op", () => {
    assert.equal(initGoogleAnalytics(""), false);
    assert.equal(initGoogleAnalytics(undefined), false);
    assert.equal(initGoogleAnalytics("invalido"), false);
    assert.equal(trackGaEvent("page_view"), false);
  });

  it("com ID válido injeta o gtag.js uma vez, configura sem page_view automático e envia eventos", () => {
    const appended: { src?: string; async?: boolean; attrs: Record<string, string> }[] = [];
    const g = globalThis as Record<string, unknown>;
    const prevWindow = g.window;
    const prevDocument = g.document;
    const win: Record<string, unknown> = {};
    g.window = win;
    g.document = {
      createElement: () => {
        const entry = { attrs: {} as Record<string, string> } as (typeof appended)[number];
        return {
          set src(v: string) {
            entry.src = v;
          },
          set async(v: boolean) {
            entry.async = v;
          },
          setAttribute(k: string, v: string) {
            entry.attrs[k] = v;
          },
          __entry: entry,
        };
      },
      querySelector: (sel: string) =>
        appended.find((e) => sel.includes(`"${e.attrs["data-ga-measurement"]}"`)) ?? null,
      head: {
        appendChild: (el: { __entry: (typeof appended)[number] }) => void appended.push(el.__entry),
      },
    };
    try {
      assert.equal(initGoogleAnalytics(""), false);
      assert.equal(appended.length, 0);
      assert.equal(initGoogleAnalytics("g-pmb0yc5wzz"), true);
      assert.equal(appended.length, 1);
      assert.equal(appended[0]?.src, "https://www.googletagmanager.com/gtag/js?id=G-PMB0YC5WZZ");
      assert.equal(appended[0]?.async, true);
      assert.equal(appended[0]?.attrs["data-ga-measurement"], "G-PMB0YC5WZZ");

      const dataLayer = win.dataLayer as unknown[];
      assert.ok(Array.isArray(dataLayer));
      const calls = dataLayer.map((a) => Array.from(a as ArrayLike<unknown>));
      assert.deepEqual(calls.shift(), [
        "consent",
        "default",
        {
          ad_storage: "denied",
          ad_user_data: "denied",
          ad_personalization: "denied",
          analytics_storage: "granted",
        },
      ]);
      assert.equal(calls[0]?.[0], "js");
      assert.ok(calls[0]?.[1] instanceof Date);
      assert.deepEqual(calls[1], [
        "config",
        "G-PMB0YC5WZZ",
        {
          send_page_view: false,
          allow_google_signals: false,
          allow_ad_personalization_signals: false,
        },
      ]);
      // O gtag.js ignora arrays: cada item precisa ser um objeto arguments.
      assert.equal(Array.isArray(dataLayer[0]), false);

      // Idempotente: segunda chamada não injeta outro script nem reconfigura.
      assert.equal(initGoogleAnalytics("G-PMB0YC5WZZ"), true);
      assert.equal(appended.length, 1);
      assert.equal((win.dataLayer as unknown[]).length, 3);

      assert.equal(
        trackGaEvent("begin_checkout", {
          currency: "BRL",
          value: 49,
          cargo: "anpd-direito",
          items: [{ item_id: "anpd-direito", item_name: "anpd-direito", price: 49 }],
        }),
        true,
      );
      assert.equal(trackGaEvent("generate_lead", { content_name: "amostra-gratis-anpd", cargo: "anpd-direito" }), true);
      const after = (win.dataLayer as unknown[]).map((a) => Array.from(a as ArrayLike<unknown>)).slice(1);
      assert.deepEqual(after[2], [
        "event",
        "begin_checkout",
        {
          currency: "BRL",
          value: 49,
          cargo: "anpd-direito",
          items: [{ item_id: "anpd-direito", item_name: "anpd-direito", price: 49 }],
        },
      ]);
      assert.deepEqual(after[3], ["event", "generate_lead", { content_name: "amostra-gratis-anpd", cargo: "anpd-direito" }]);

      // Nunca lança erro, mesmo se o gtag falhar.
      win.gtag = () => {
        throw new Error("falha");
      };
      assert.equal(trackGaEvent("page_view"), false);
    } finally {
      g.window = prevWindow;
      g.document = prevDocument;
    }
  });
});

describe("/api/track", () => {
  it("aceita clique de checkout válido e sanitiza", () => {
    const r = parseTrackPayload({
      event: "checkout_click",
      cargo: "anpd-direito",
      src: "instagram|social",
      sck: "anpd-direito|lote1",
      path: "/anpd-direito",
      utms: { utm_source: "instagram", utm_medium: "social" },
    });
    assert.ok(r);
    assert.equal(r?.cargo, "anpd-direito");
    assert.equal(r?.sck, "anpd-direito|lote1");
    assert.equal(r?.utms.utm_source, "instagram");
  });
  it("recusa evento ou cargo desconhecido", () => {
    assert.equal(parseTrackPayload(null), null);
    assert.equal(parseTrackPayload({ event: "outro", cargo: "anpd-direito" }), null);
    assert.equal(parseTrackPayload({ event: "checkout_click", cargo: "x" }), null);
  });
});
