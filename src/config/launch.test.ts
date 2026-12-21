import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { absoluteUrl, normalizeHotmartUrl, SITE_URL } from "./launch.ts";
import { ANPD_CARGOS, ANPD_CONCURSO, ANPD_CONHECIMENTOS_BASICOS, getAnpdCargo } from "./anpd.ts";
import { robotsTxt, sitemapPaths, sitemapXml } from "../lib/seo.ts";
import { amostraPdfDisponivel } from "../lib/amostra.server.ts";

describe("configuração central", () => {
  it("usa os padrões enquanto nada foi confirmado", () => {
    assert.equal(SITE_URL, "https://editalexato.vercel.app");
    assert.equal(ANPD_CARGOS.length, 4);
    for (const cargo of ANPD_CARGOS) {
      assert.equal(cargo.hotmartUrl, "");
      assert.equal(cargo.preco, "A definir");
    }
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

describe("configuração ANPD 2026/2027", () => {
  it("confere totais oficiais do Edital nº 1 – ANPD", () => {
    assert.equal(ANPD_CONCURSO.banca, "Cebraspe");
    assert.equal(ANPD_CONCURSO.remuneracao, "R$ 17.726,42");
    assert.equal(ANPD_CONCURSO.vagasImediatasTotal, 50);
    assert.equal(ANPD_CONCURSO.limiteAprovadosTotal, 286);
    assert.equal(ANPD_CONHECIMENTOS_BASICOS.length, 5);
    assert.equal(
      ANPD_CARGOS.reduce((s, c) => s + c.vagasImediatas, 0),
      50,
    );
    assert.equal(
      ANPD_CARGOS.reduce((s, c) => s + c.limiteAprovados, 0),
      286,
    );
    assert.equal(getAnpdCargo("anpd-direito")?.vagasImediatas, 25);
    assert.equal(getAnpdCargo("anpd-tecnologia-da-informacao")?.materiasEspecificas.length, 10);
  });
});

describe("SEO", () => {
  it("sitemap lista a home, os 4 cargos ANPD e as páginas legais", () => {
    assert.deepEqual(sitemapPaths(), [
      "/",
      "/anpd-dados-e-regulacao",
      "/anpd-direito",
      "/anpd-qualquer-formacao",
      "/anpd-tecnologia-da-informacao",
      "/termos",
      "/privacidade",
    ]);
    const xml = sitemapXml();
    assert.match(xml, /<loc>https:\/\/editalexato\.vercel\.app\/anpd-direito<\/loc>/);
    assert.match(xml, /<loc>https:\/\/editalexato\.vercel\.app\/anpd-tecnologia-da-informacao<\/loc>/);
    assert.doesNotMatch(xml, new RegExp(["interno", "login", "api", "jan" + "dira"].join("|"), "i"));
  });
  it("robots libera o público, bloqueia interno e api e aponta o sitemap", () => {
    const txt = robotsTxt();
    assert.match(txt, /Disallow: \/interno/);
    assert.match(txt, /Disallow: \/login/);
    assert.match(txt, /Disallow: \/api\//);
    assert.match(txt, /Sitemap: https:\/\/editalexato\.vercel\.app\/sitemap\.xml/);
  });
});

describe("amostra em PDF", () => {
  it("não oferece download de arquivo local inexistente", () => {
    assert.equal(amostraPdfDisponivel(""), false);
    assert.equal(amostraPdfDisponivel("/amostras/nao-existe.pdf"), false);
    assert.equal(amostraPdfDisponivel("/../etc/passwd"), false);
    assert.equal(amostraPdfDisponivel("https://exemplo.com/a.pdf"), true);
  });
});
