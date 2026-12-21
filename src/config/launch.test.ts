import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { absoluteUrl, normalizeHotmartUrl, AMOSTRA_JANDIRA_URL, HOTMART_JANDIRA_URL, SITE_URL } from "./launch.ts";
import { robotsTxt, sitemapPaths, sitemapXml } from "../lib/seo.ts";
import { amostraPdfDisponivel } from "../lib/amostra.server.ts";

describe("configuração central", () => {
  it("usa os padrões enquanto nada foi confirmado", () => {
    assert.equal(SITE_URL, "https://editalexato.vercel.app");
    assert.equal(HOTMART_JANDIRA_URL, "");
    assert.equal(AMOSTRA_JANDIRA_URL, "/amostras/EditalExato_AmostraGratis_Jandira_2026.pdf");
  });
  it("só aceita checkout https", () => {
    assert.equal(normalizeHotmartUrl(""), "");
    assert.equal(normalizeHotmartUrl("http://pay.hotmart.com/x"), "");
    assert.equal(normalizeHotmartUrl("javascript:alert(1)"), "");
    assert.equal(normalizeHotmartUrl("https://pay.hotmart.com/ABC"), "https://pay.hotmart.com/ABC");
  });
  it("monta URL absoluta", () => {
    assert.equal(absoluteUrl("/termos"), "https://editalexato.vercel.app/termos");
  });
});

describe("SEO", () => {
  it("sitemap lista as páginas públicas", () => {
    assert.deepEqual(sitemapPaths(), ["/", "/apostila/jandira-auxiliar-administrativo", "/termos", "/privacidade"]);
    const xml = sitemapXml();
    assert.match(xml, /<loc>https:\/\/editalexato\.vercel\.app\/apostila\/jandira-auxiliar-administrativo<\/loc>/);
    assert.doesNotMatch(xml, /interno|login|api/);
  });
  it("robots libera o público, bloqueia interno e api e aponta o sitemap", () => {
    const txt = robotsTxt();
    assert.match(txt, /Disallow: \/interno/);
    assert.match(txt, /Disallow: \/api\//);
    assert.match(txt, /Sitemap: https:\/\/editalexato\.vercel\.app\/sitemap\.xml/);
  });
});

describe("amostra em PDF", () => {
  it("não oferece download de arquivo local inexistente", () => {
    assert.equal(amostraPdfDisponivel("/amostras/nao-existe.pdf"), false);
    assert.equal(amostraPdfDisponivel("/../etc/passwd"), false);
    assert.equal(amostraPdfDisponivel("https://exemplo.com/a.pdf"), true);
  });
});
