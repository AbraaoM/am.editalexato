import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { ANPD_CARGOS } from "./anpd.ts";
import {
  HOME_H1,
  HOME_SEO_DESCRIPTION,
  HOME_SEO_TITLE,
  cargoCapaPath,
  cargoFaq,
  cargoH1,
  cargoJsonLd,
  cargoOgImageUrl,
  cargoSeoDescription,
  cargoSeoTitle,
  googleSiteVerification,
  OUTRAS_PAGINAS_SEO,
  homeJsonLd,
  publicPageHead,
  shareMeta,
} from "./seo.ts";
import { sitemapXml } from "../lib/seo.ts";
import { injectGrokPwaHead } from "../../scripts/grok-pwa-shared.mjs";

const src = (rel: string) => readFileSync(new URL(rel, import.meta.url), "utf8");
const pub = (rel: string) => new URL(`../../public${rel}`, import.meta.url);

describe("SEO: títulos e descrições", () => {
  it("títulos com até 60 caracteres e iguais ao brief", () => {
    assert.equal(HOME_SEO_TITLE, "Concurso ANPD 2026: apostilas Cebraspe | EditalExato");
    const esperado = [
      "Apostila ANPD 2026: Cargo 1 – Dados e Regulação",
      "Apostila ANPD 2026: Cargo 2 – Direito | EditalExato",
      "Apostila ANPD 2026: Cargo 3 – Qualquer Formação",
      "Apostila ANPD 2026: Cargo 4 – TI | EditalExato",
    ];
    assert.ok(HOME_SEO_TITLE.length <= 60);
    ANPD_CARGOS.forEach((c, i) => {
      assert.equal(cargoSeoTitle(c), esperado[i]);
      assert.ok(cargoSeoTitle(c).length <= 60, c.slug);
    });
  });
  it("meta descriptions entre 120 e 155 caracteres", () => {
    for (const d of [HOME_SEO_DESCRIPTION, ...ANPD_CARGOS.map(cargoSeoDescription)]) {
      assert.ok(d.length >= 120 && d.length <= 155, `${d.length}: ${d}`);
    }
    assert.ok(HOME_SEO_DESCRIPTION.startsWith("Concurso ANPD 2026 (Cebraspe)"));
  });
  it("as rotas usam os títulos e descrições de seo.ts", () => {
    assert.match(src("../routes/index.tsx"), /HOME_SEO_TITLE/);
    for (const c of ANPD_CARGOS)
      assert.match(src(`../routes${c.rota}.tsx`), /cargoSeoTitle\(cargo\)/);
  });
});

describe("SEO: H1", () => {
  it("H1 da home contém ANPD e H1 dos cargos começa com Apostila", () => {
    assert.match(HOME_H1, /ANPD/);
    assert.match(src("../routes/index.tsx"), /\{HOME_H1\}/);
    for (const c of ANPD_CARGOS) {
      assert.equal(cargoH1(c), `Apostila ANPD 2026/2027 · ${c.tituloCompleto}`);
    }
    assert.match(src("../components/anpd-sales-page.tsx"), /\{cargoH1\(cargo\)\}/);
  });
});

describe("SEO: Open Graph", () => {
  it("gera og:* e twitter:* completos, absolutos e marcados", () => {
    const tags = shareMeta({
      title: "t",
      description: "d",
      url: "https://editalexato.vercel.app/x",
      image: "https://editalexato.vercel.app/og/x.png",
      imageAlt: "a",
    });
    const keys = tags.map((t) => t.property ?? t.name);
    for (const k of [
      "og:title",
      "og:description",
      "og:url",
      "og:type",
      "og:site_name",
      "og:image",
      "twitter:title",
      "twitter:description",
      "twitter:image",
    ]) {
      assert.ok(keys.includes(k), k);
    }
    for (const t of tags) {
      if (t.property === "og:url" || t.property === "og:image" || t.name === "twitter:image") {
        assert.match(t.content, /^https:\/\/editalexato\.vercel\.app\//);
      }
    }
  });
  it("imagens OG 1200x630 existem em public/og", () => {
    for (const url of [
      "/og/home.png",
      ...ANPD_CARGOS.map((c) => `/og/anpd-cargo${c.numero}.png`),
    ]) {
      const buf = readFileSync(pub(url));
      assert.equal(buf.readUInt32BE(16), 1200, url);
      assert.equal(buf.readUInt32BE(20), 630, url);
    }
    assert.equal(
      cargoOgImageUrl(ANPD_CARGOS[0]),
      "https://editalexato.vercel.app/og/anpd-cargo1.png",
    );
  });
  it("o middleware da plataforma preserva as metas marcadas do site", () => {
    const html =
      '<html><head><title>T</title><meta property="og:title" content="Meu" data-editalexato="seo"/>' +
      '<meta property="og:description" content="Desc" data-editalexato="seo"/>' +
      '<meta property="og:url" content="https://editalexato.vercel.app/" data-editalexato="seo"/>' +
      '<meta property="og:type" content="website" data-editalexato="seo"/>' +
      '<meta property="og:site_name" content="EditalExato" data-editalexato="seo"/>' +
      '<meta property="og:image" content="https://editalexato.vercel.app/og/home.png" data-editalexato="seo"/>' +
      "</head><body></body></html>";
    const out: string = injectGrokPwaHead(html, { host: "editalexato.vercel.app" });
    for (const k of ["og:description", "og:url", "og:type", "og:site_name", "og:image"]) {
      assert.ok(out.includes(`property="${k}"`), k);
    }
    assert.equal(out.split('property="og:title"').length - 1, 1);
    assert.match(out, /property="og:title" content="Meu"/);
  });
  it("sem metas marcadas, o middleware mantém o comportamento da plataforma", () => {
    const out: string = injectGrokPwaHead(
      "<html><head><title>T</title></head><body></body></html>",
      {
        host: "editalexato.vercel.app",
      },
    );
    assert.match(out, /property="og:title" content="T"/);
  });
});

describe("SEO: dados estruturados", () => {
  it("Product por cargo com oferta 49.00 BRL na página do cargo, sem avaliações", () => {
    for (const c of ANPD_CARGOS) {
      const [product, breadcrumb, faq] = cargoJsonLd(c) as Array<Record<string, any>>;
      assert.equal(product["@type"], "Product");
      assert.equal(product.brand.name, "EditalExato");
      assert.equal(product.image, `https://editalexato.vercel.app${cargoCapaPath(c)}`);
      assert.equal(product.offers.price, "49.00");
      assert.equal(product.offers.priceCurrency, "BRL");
      assert.equal(product.offers.availability, "https://schema.org/InStock");
      assert.equal(product.offers.url, "https://editalexato.vercel.app" + c.rota);
      assert.equal(breadcrumb["@type"], "BreadcrumbList");
      assert.equal(breadcrumb.itemListElement[0].name, "Início");
      assert.match(breadcrumb.itemListElement[1].name, new RegExp(`^Cargo ${c.numero}`));
      assert.equal(faq["@type"], "FAQPage");
      const json = JSON.stringify(cargoJsonLd(c));
      assert.doesNotMatch(json, /aggregateRating|"review"/);
    }
  });
  it("home tem Organization e ItemList com os 4 cargos", () => {
    const [org, list] = homeJsonLd() as Array<Record<string, any>>;
    assert.equal(org["@type"], "Organization");
    assert.equal(list["@type"], "ItemList");
    assert.equal(list.itemListElement.length, 4);
    assert.doesNotMatch(JSON.stringify(homeJsonLd()), /aggregateRating/);
  });
});

describe("SEO: sitemap, menu, capas, FAQ e Search Console", () => {
  it("sitemap tem lastmod 2026-12-29 em cada URL e não lista a amostra", () => {
    const xml = sitemapXml();
    const urls = xml.match(/<url>/g)?.length ?? 0;
    const mods = xml.match(/<lastmod>2026-12-29<\/lastmod>/g)?.length ?? 0;
    assert.equal(urls, 8);
    assert.equal(mods, urls);
    assert.doesNotMatch(xml, /\.pdf|amostra/i);
  });
  it("menu público sem link Publicar; /interno com noindex", () => {
    const frame = src("../components/site-frame.tsx");
    assert.doesNotMatch(frame, /Publicar/);
    assert.doesNotMatch(frame, /to="\/interno"/);
    assert.match(src("../routes/interno.tsx"), /noindex/);
  });
  it("capas finais no lugar da capa provisória", () => {
    for (const c of ANPD_CARGOS) assert.ok(existsSync(pub(cargoCapaPath(c))), c.slug);
    for (const f of [
      "../components/capa.tsx",
      "../components/anpd-sales-page.tsx",
      "../routes/index.tsx",
    ]) {
      assert.doesNotMatch(src(f), /[Cc]apa provisória/);
    }
  });
  it("FAQ por cargo só com fatos do edital e da compra", () => {
    for (const c of ANPD_CARGOS) {
      const faq = cargoFaq(c);
      const texto = faq.map((f) => f.pergunta + " " + f.resposta).join(" ");
      assert.match(texto, /PDF/);
      assert.match(texto, /Hotmart/);
      assert.match(texto, /7 dias/);
      assert.match(texto, /18\/04\/2027/);
      assert.ok(texto.includes(c.requisito));
      assert.doesNotMatch(
        texto,
        /inteligência artificial|\bIA\b|Pindamonhangaba|Edital Conferido|aprova/i,
      );
    }
    assert.match(src("../components/anpd-sales-page.tsx"), /perguntas-frequentes/);
  });
  it("meta de verificação do Google ausente quando a variável está vazia", () => {
    const antes = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION;
    delete process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION;
    assert.equal(googleSiteVerification(), "");
    process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION = "codigo-de-teste";
    assert.equal(googleSiteVerification(), "codigo-de-teste");
    if (antes === undefined) delete process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION;
    else process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION = antes;
    assert.match(src("../routes/__root.tsx"), /googleSiteVerification\(\)\s*\?\s*\[/);
  });
});

describe("SEO: demais páginas públicas", () => {
  it("títulos e descrições únicos e dentro dos limites", () => {
    const paginas = [
      { title: HOME_SEO_TITLE, description: HOME_SEO_DESCRIPTION },
      ...ANPD_CARGOS.map((c) => ({ title: cargoSeoTitle(c), description: cargoSeoDescription(c) })),
      ...Object.values(OUTRAS_PAGINAS_SEO),
    ];
    assert.equal(new Set(paginas.map((p) => p.title)).size, paginas.length);
    assert.equal(new Set(paginas.map((p) => p.description)).size, paginas.length);
    for (const page of paginas) {
      assert.ok(page.title.length > 0 && page.title.length <= 60, page.title);
      assert.ok(page.description.length > 0 && page.description.length <= 155, page.description);
    }
    for (const page of Object.values(OUTRAS_PAGINAS_SEO)) {
      const head = publicPageHead(page);
      assert.equal(head.links[0].href, "https://editalexato.vercel.app" + page.path);
    }
  });
});
