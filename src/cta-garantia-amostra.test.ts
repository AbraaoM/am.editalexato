import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from "@tanstack/react-router";
import { AnpdSalesPage } from "@/components/anpd-sales-page";
import { ANPD_CARGOS, type AnpdCargo } from "@/config/anpd";

async function renderCargo(cargo: AnpdCargo): Promise<string> {
  const rootRoute = createRootRoute({ component: () => h(AnpdSalesPage, { cargo }) });
  const router = createRouter({
    routeTree: rootRoute,
    history: createMemoryHistory({ initialEntries: ["/"] }),
  });
  await router.load();
  return renderToStaticMarkup(h(RouterProvider, { router }));
}

const GENERICO = "Amostra grátis: veja o formato da apostila (exemplo do Cargo 3).";

describe("páginas de cargo: amostra, garantia e botões de compra", () => {
  for (const cargo of ANPD_CARGOS) {
    it(`Cargo ${cargo.numero}: texto da amostra honesto sobre o exemplo do Cargo 3`, async () => {
      const html = await renderCargo(cargo);
      if (cargo.numero === 3) {
        assert.ok(
          html.includes("Amostra grátis: veja o formato da apostila deste cargo (Cargo 3)."),
        );
      } else {
        assert.ok(html.includes(GENERICO), "texto genérico da amostra ausente");
        assert.ok(!html.includes("deste cargo"));
      }
      assert.ok(
        !html.includes("questões comentadas do Cargo 3"),
        "texto antigo da amostra ainda presente",
      );
    });

    it(`Cargo ${cargo.numero}: "Garantia de 7 dias" junto de cada preço`, async () => {
      const html = await renderCargo(cargo);
      const precos = [...html.matchAll(new RegExp(cargo.preco.replace(/\$/g, "\\$"), "g"))].map(
        (m) => m.index ?? 0,
      );
      // Topo, meio, fim e barra fixa do celular.
      assert.ok(
        precos.length >= 4,
        `esperava ao menos 4 exibições do preço, achei ${precos.length}`,
      );
      for (const idx of precos) {
        const vizinhanca = html.slice(idx, idx + 400);
        assert.ok(
          vizinhanca.includes("Garantia de 7 dias"),
          `preço sem garantia em destaque (índice ${idx})`,
        );
      }
    });

    it(`Cargo ${cargo.numero}: botões de compra no topo, meio e fim com o link Hotmart do cargo`, async () => {
      const html = await renderCargo(cargo);
      assert.ok(cargo.hotmartUrl.startsWith("https://pay.hotmart.com/"));
      for (const posicao of ["topo", "meio", "fim"]) {
        const re = new RegExp(`<a[^>]*data-cta-position="${posicao}"[^>]*>`, "g");
        const tags = html.match(re) ?? [];
        assert.equal(
          tags.length,
          1,
          `esperava 1 botão na posição ${posicao}, achei ${tags.length}`,
        );
        const href = /href="([^"]+)"/.exec(tags[0])?.[1]?.replace(/&amp;/g, "&");
        assert.equal(
          href,
          cargo.hotmartUrl,
          `href do botão ${posicao} diferente do link Hotmart do cargo`,
        );
      }
      const posicoes = [...html.matchAll(/data-cta-position="([a-z-]+)"/g)].map((m) => m[1]);
      assert.deepEqual(posicoes, ["topo", "meio", "fim", "barra-mobile"]);
      // Ordem na página: topo antes do meio, meio antes do fim.
      assert.ok(
        html.indexOf('data-cta-position="topo"') < html.indexOf('data-cta-position="meio"'),
      );
      assert.ok(html.indexOf('data-cta-position="meio"') < html.indexOf('data-cta-position="fim"'));
      // O botão do meio vem depois do conteúdo programático.
      assert.ok(
        html.indexOf("Conteúdo programático oficial completo") <
          html.indexOf('data-cta-position="meio"'),
      );
    });

    it(`Cargo ${cargo.numero}: mantém H1 único, aviso e PDF da amostra`, async () => {
      const html = await renderCargo(cargo);
      assert.equal((html.match(/<h1[\s>]/g) ?? []).length, 1);
      assert.ok(html.includes("Material independente"));
      assert.ok(html.includes("/amostras/EditalExato_AmostraGratis_ANPD_2026.pdf"));
    });
  }
});
