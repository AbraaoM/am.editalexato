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
import { CONTEUDO_APOSTILA } from "@/config/conteudo-apostila";

async function renderCargo(cargo: AnpdCargo): Promise<string> {
  const rootRoute = createRootRoute({ component: () => h(AnpdSalesPage, { cargo }) });
  const router = createRouter({
    routeTree: rootRoute,
    history: createMemoryHistory({ initialEntries: ["/"] }),
  });
  await router.load();
  return renderToStaticMarkup(h(RouterProvider, { router }));
}

function texto(html: string): string {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ");
}

// Números conferidos nos PDFs das apostilas (pdfinfo + contagem de itens C/E e de gabaritos).
const CONFERIDO: Record<number, { paginas: number; questoes: number }> = {
  1: { paginas: 52, questoes: 100 },
  2: { paginas: 51, questoes: 114 },
  3: { paginas: 50, questoes: 100 },
  4: { paginas: 64, questoes: 140 },
};

describe("conteúdo e prova nas páginas de cargo", () => {
  for (const cargo of ANPD_CARGOS) {
    const esperado = CONFERIDO[cargo.numero];

    it(`Cargo ${cargo.numero}: bloco "O que vem na apostila" com os números conferidos`, async () => {
      const html = await renderCargo(cargo);
      const bloco = /<section[^>]*data-testid="o-que-vem-na-apostila"[\s\S]*?<\/section>/.exec(
        html,
      )?.[0];
      assert.ok(bloco, "bloco ausente");
      const t = texto(bloco);
      assert.ok(t.includes("O que vem na apostila"));
      assert.ok(t.includes(`${esperado.paginas} páginas`), t);
      assert.ok(t.includes(`${esperado.questoes} questões comentadas`), t);
      assert.equal(CONTEUDO_APOSTILA[cargo.slug].paginas, esperado.paginas);
      assert.equal(CONTEUDO_APOSTILA[cargo.slug].questoesComentadas, esperado.questoes);
      // Não anuncia números de outro cargo.
      for (const [n, outro] of Object.entries(CONFERIDO)) {
        if (Number(n) !== cargo.numero && outro.paginas !== esperado.paginas) {
          assert.ok(!t.includes(`${outro.paginas} páginas`), `páginas do cargo ${n} no bloco`);
        }
        if (Number(n) !== cargo.numero && outro.questoes !== esperado.questoes) {
          assert.ok(!t.includes(`${outro.questoes} questões`), `questões do cargo ${n} no bloco`);
        }
      }
    });

    it(`Cargo ${cargo.numero}: questões Certo/Errado comentadas, entrega e pós-edital`, async () => {
      const html = await renderCargo(cargo);
      const t = texto(html);
      assert.ok(t.includes("Questões no padrão Certo/Errado do Cebraspe, com gabarito comentado"));
      assert.ok(t.includes("Receba o PDF na hora pela Hotmart"));
      assert.ok(t.includes("Pós-edital: feita a partir do Edital nº 1 – ANPD"));
    });

    it(`Cargo ${cargo.numero}: diz para qual cargo é e liga para os outros 3`, async () => {
      const html = await renderCargo(cargo);
      const t = texto(html);
      assert.ok(t.includes(`Esta apostila é do Cargo ${cargo.numero} · ${cargo.nome}`));
      const outros = ANPD_CARGOS.filter((c) => c.slug !== cargo.slug);
      for (const outro of outros) {
        const links =
          html.match(new RegExp(`<a[^>]*data-link-cargo="${outro.slug}"[^>]*>`, "g")) ?? [];
        assert.ok(links.length >= 1, `sem link para ${outro.slug}`);
        for (const a of links) assert.ok(a.includes(`href="${outro.rota}"`), a);
      }
      assert.ok(!html.includes(`data-link-cargo="${cargo.slug}"`), "link para o próprio cargo");
    });

    it(`Cargo ${cargo.numero}: banca e datas do edital, sem contagem regressiva`, async () => {
      const html = await renderCargo(cargo);
      const linha =
        /<p[^>]*data-testid="datas-concurso"[^>]*>([\s\S]*?)<\/p>/.exec(html)?.[1] ?? "";
      const t = texto(linha);
      assert.ok(t.includes("Banca Cebraspe"), t);
      assert.ok(t.includes("inscrições até 25/01/2027"), t);
      assert.ok(t.includes("prova em 18/04/2027"), t);
      assert.ok(!/faltam|contagem regressiva|\bdias?\b/i.test(t), t);
    });

    it(`Cargo ${cargo.numero}: preserva preço, CTAs, garantia, H1 e aviso`, async () => {
      const html = await renderCargo(cargo);
      // Cupom ANPD15 aprovado em 30/12/2026: precisa aparecer, com preço com cupom e validade.
      assert.ok(texto(html).includes("Cupom ANPD15"), "cupom ANPD15 ausente");
      assert.ok(texto(html).includes("R$ 41,65"), "preço com cupom ausente");
      assert.ok(texto(html).includes("11/01/2027"), "validade do cupom ausente");
      for (const pos of ["topo", "meio", "fim"]) {
        const tag = new RegExp(`<a[^>]*data-cta-position="${pos}"[^>]*>`).exec(html)?.[0] ?? "";
        assert.ok(tag.includes(`href="${cargo.hotmartUrl}"`), `${pos}: ${tag}`);
      }
      assert.equal((html.match(/data-testid="garantia-7-dias"/g) ?? []).length, 4);
      assert.equal((html.match(/<h1[\s>]/g) ?? []).length, 1);
      assert.ok(html.includes("Material independente, não oficial"));
      assert.ok(html.includes("R$ 49,00"));
    });
  }
});
