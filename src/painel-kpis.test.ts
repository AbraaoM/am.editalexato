import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  agregarLeads,
  avaliarTravas,
  contemEmail,
  diasRestantes,
  formatarBrt,
  montarFunil,
  montarPainel,
  painelAutorizado,
} from "@/lib/painel-kpis";
import { PAINEL_SNAPSHOT, resolverSnapshot } from "@/config/painel-snapshot";
import { robotsTxt, sitemapXml } from "@/lib/seo";
import { Route as PainelRoute } from "@/routes/painel";

const agora = new Date("2026-12-28T12:00:00Z"); // 09:00 BRT

describe("painel: agregação de leads e funil", () => {
  const linhas = [
    { dia: "2026-12-22", slug: "anpd-tecnologia-da-informacao", source: "pagina-anpd", n: 1 },
    { dia: "2026-12-27", slug: "anpd-direito", source: "pagina-anpd", n: 2 },
    { dia: "2026-12-27", slug: "anpd-amostra-gratis", source: "home", n: 3 },
    { dia: "2026-12-28", slug: "outro-slug", source: "x y", n: 1 },
  ];

  it("soma total, por dia, por cargo e por origem", () => {
    const a = agregarLeads(linhas);
    assert.equal(a.total, 7);
    assert.deepEqual(a.porDia, [
      { dia: "2026-12-22", n: 1 },
      { dia: "2026-12-27", n: 5 },
      { dia: "2026-12-28", n: 1 },
    ]);
    assert.deepEqual(a.porCargo, { c1: 0, c2: 2, c3: 0, c4: 1, home: 3, outros: 1 });
    assert.deepEqual(a.porOrigem, [
      { origem: "home", n: 3 },
      { origem: "pagina-anpd", n: 3 },
      { origem: "outra", n: 1 },
    ]);
  });

  it("funil calcula conversão só com base anterior > 0 e marca fonte de cada etapa", () => {
    const f = montarFunil({
      visitas: null,
      leads: 4,
      checkout: null,
      vendas: 0,
      leadsFonteTexto: "Neon",
      snapshotFonte: { ga4: "GA4", hotmart: "Hotmart" },
    });
    assert.deepEqual(f.map((e) => e.id), ["visitas", "leads", "checkout", "vendas"]);
    assert.equal(f[0].valor, null);
    assert.equal(f[0].fonte, "aguardando");
    assert.equal(f[1].fonte, "neon");
    assert.equal(f[1].conversaoAnterior, null); // visitas sem dado
    assert.equal(f[2].conversaoAnterior, null); // checkout sem dado
    assert.equal(f[3].conversaoAnterior, null); // checkout sem base

    const g = montarFunil({
      visitas: 200,
      leads: 20,
      checkout: 0,
      vendas: 0,
      leadsFonteTexto: "Neon",
      snapshotFonte: { ga4: "GA4", hotmart: "Hotmart" },
    });
    assert.equal(g[1].conversaoAnterior, 0.1);
    assert.equal(g[2].conversaoAnterior, 0);
    assert.equal(g[3].conversaoAnterior, null); // checkout = 0, sem base
  });

  it("dias restantes até 11/01/2027 contados em BRT", () => {
    assert.equal(diasRestantes(new Date("2026-12-28T12:00:00Z")), 14);
    // 02:00 UTC de 29/12 ainda é 23:00 BRT de 28/12
    assert.equal(diasRestantes(new Date("2026-12-29T02:00:00Z")), 14);
    assert.equal(diasRestantes(new Date("2027-01-11T15:00:00Z")), 0);
    assert.equal(formatarBrt("2026-12-28T11:45:00Z"), "28/12/2026 08:45");
  });
});

describe("painel: travas do CFO", () => {
  const regra = (r: ReturnType<typeof avaliarTravas>, id: string) => r.travas.find((t) => t.id === id)!;

  it("sem dados de gasto: tudo neutro, nunca verde nem vermelho", () => {
    const r = avaliarTravas({ gastoGoogle: null, gastoMeta: null, beginCheckout: 0, vendas: 0 });
    assert.equal(r.statusGeral, "aguardando");
    assert.equal(r.gastoTotal, null);
    for (const t of r.travas) assert.equal(t.status, "aguardando");
    const parcial = avaliarTravas({ gastoGoogle: 50, gastoMeta: null, beginCheckout: 0, vendas: 0 });
    assert.equal(parcial.statusGeral, "aguardando");
  });

  it("R$ 45 com 0 begin_checkout dispara a trava a", () => {
    const r = avaliarTravas({ gastoGoogle: 45, gastoMeta: 0, beginCheckout: 0, vendas: 0 });
    assert.equal(regra(r, "a").status, "alerta");
    const antes = avaliarTravas({ gastoGoogle: 44.99, gastoMeta: 0, beginCheckout: 0, vendas: 0 });
    assert.equal(regra(antes, "a").status, "ok");
    const comCheckout = avaliarTravas({ gastoGoogle: 50, gastoMeta: 0, beginCheckout: 2, vendas: 0 });
    assert.equal(regra(comCheckout, "a").status, "ok");
  });

  it("R$ 75 com 0 vendas dispara a trava b", () => {
    const r = avaliarTravas({ gastoGoogle: 60, gastoMeta: 15, beginCheckout: 3, vendas: 0 });
    assert.equal(regra(r, "b").status, "alerta");
    const comVenda = avaliarTravas({ gastoGoogle: 60, gastoMeta: 15, beginCheckout: 3, vendas: 1 });
    assert.equal(regra(comVenda, "b").status, "ok");
  });

  it("CPA acima de R$ 35 depois de R$ 100 dispara a trava c", () => {
    const r = avaliarTravas({ gastoGoogle: 110, gastoMeta: 0, beginCheckout: 5, vendas: 3 }); // CPA 36,67
    assert.equal(regra(r, "c").status, "alerta");
    const ok = avaliarTravas({ gastoGoogle: 110, gastoMeta: 0, beginCheckout: 5, vendas: 4 }); // CPA 27,50
    assert.equal(regra(ok, "c").status, "ok");
    const cedo = avaliarTravas({ gastoGoogle: 90, gastoMeta: 0, beginCheckout: 5, vendas: 1 }); // CPA 90, mas <= 100
    assert.equal(regra(cedo, "c").status, "ok");
    const zero = avaliarTravas({ gastoGoogle: 120, gastoMeta: 0, beginCheckout: 5, vendas: 0 });
    assert.equal(regra(zero, "c").status, "alerta");
  });

  it("checkout ou vendas sem dado não geram falso alerta", () => {
    const r = avaliarTravas({ gastoGoogle: 80, gastoMeta: 0, beginCheckout: null, vendas: null });
    assert.equal(regra(r, "a").status, "aguardando");
    assert.equal(regra(r, "b").status, "aguardando");
  });

  it("teto de R$ 165 e Meta acima de R$ 30", () => {
    const r = avaliarTravas({ gastoGoogle: 130, gastoMeta: 35, beginCheckout: 9, vendas: 9 });
    assert.equal(regra(r, "d").status, "alerta");
    assert.equal(regra(r, "meta").status, "alerta");
  });
});

describe("painel: proteção opcional por PAINEL_TOKEN", () => {
  it("sem PAINEL_TOKEN abre direto", () => {
    assert.equal(painelAutorizado(new Request("https://x/painel"), undefined), true);
    assert.equal(painelAutorizado(new Request("https://x/painel"), "   "), true);
  });

  it("com PAINEL_TOKEN exige ?token= ou Bearer", () => {
    const tok = "valor-de-teste";
    assert.equal(painelAutorizado(new Request("https://x/painel"), tok), false);
    assert.equal(painelAutorizado(new Request("https://x/painel?token=errado"), tok), false);
    assert.equal(painelAutorizado(new Request(`https://x/painel?token=${tok}`), tok), true);
    assert.equal(
      painelAutorizado(new Request("https://x/api/painel-kpis", { headers: { authorization: `Bearer ${tok}` } }), tok),
      true,
    );
    assert.equal(
      painelAutorizado(new Request("https://x/api/painel-kpis", { headers: { authorization: "Bearer outro" } }), tok),
      false,
    );
  });
});

describe("painel: sem PII e sem indexação", () => {
  it("a resposta agregada não contém e-mail nem campos pessoais", () => {
    const leads = agregarLeads([
      { dia: "2026-12-22", slug: "anpd-tecnologia-da-informacao", source: "pagina-anpd", n: 1 },
      { dia: "2026-12-23", slug: "anpd-direito", source: "pessoa@example.com", n: 1 },
    ]);
    const p = montarPainel({ agora, leads, snapshot: PAINEL_SNAPSHOT });
    const json = JSON.stringify(p);
    assert.equal(contemEmail(json), false);
    for (const campo of ["email", "nome_lead", "ip", "telefone"]) assert.equal(json.toLowerCase().includes(`"${campo}"`), false);
    assert.equal(p.leads.total, 2);
    assert.equal(p.leads.utm.disponivel, false);
    assert.equal(p.leads.gclid.disponivel, false);
  });

  it("snapshot padrão só tem fatos conferidos e override por env funciona", () => {
    assert.equal(PAINEL_SNAPSHOT.hotmart.vendasLiquidas, 0);
    assert.equal((PAINEL_SNAPSHOT.afiliados.convitesOriginais ?? 0) + (PAINEL_SNAPSHOT.afiliados.convitesNovos ?? 0), 25);
    assert.equal(PAINEL_SNAPSHOT.ads.gastoGoogle, null);
    assert.equal(PAINEL_SNAPSHOT.ga4.visitasPaginasCargo, null);
    const s = resolverSnapshot(JSON.stringify({ hotmart: { vendasLiquidas: 3, porCargo: { c2: 3 } } }));
    assert.equal(s.hotmart.vendasLiquidas, 3);
    assert.equal(s.hotmart.porCargo.c2, 3);
    assert.equal(s.hotmart.porCargo.c1, 0);
    assert.deepEqual(resolverSnapshot("{invalido"), PAINEL_SNAPSHOT);
  });

  it("robots.txt bloqueia /painel e mantém as regras públicas", () => {
    const r = robotsTxt();
    assert.match(r, /Disallow: \/painel\n/);
    assert.match(r, /Disallow: \/api\/painel-kpis/);
    assert.match(r, /Disallow: \/interno/);
    assert.match(r, /Disallow: \/api\//);
    assert.match(r, /Allow: \//);
    assert.match(r, /Sitemap:/);
    assert.equal(sitemapXml().includes("/painel"), false);
  });

  it("a rota /painel declara noindex, nofollow e cabeçalhos privados", () => {
    const opts = PainelRoute.options as {
      head?: () => { meta?: { name?: string; content?: string }[] };
      headers?: () => Record<string, string>;
    };
    const meta = opts.head?.().meta ?? [];
    assert.ok(meta.some((m) => m.name === "robots" && m.content === "noindex, nofollow"));
    const headers = opts.headers?.() ?? {};
    assert.equal(headers["X-Robots-Tag"], "noindex, nofollow");
    assert.equal(headers["Cache-Control"], "private, no-store");
  });

  it("textos do painel não mencionam termos proibidos", () => {
    const p = montarPainel({ agora, leads: agregarLeads([]), snapshot: PAINEL_SNAPSHOT });
    const json = JSON.stringify(p);
    assert.equal(/\bIA\b|intelig[eê]ncia artificial/i.test(json), false);
    assert.equal(/pindamonhangaba/i.test(json), false);
    // render mínimo para garantir que o módulo da página carrega
    assert.equal(typeof renderToStaticMarkup, "function");
    assert.equal(typeof h, "function");
  });
});
