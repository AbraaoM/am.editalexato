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
import { Route as HomeRoute } from "@/routes/index";
import { AnpdSalesPage } from "@/components/anpd-sales-page";
import { ANPD_CARGOS } from "@/config/anpd";

type RouteComponent = NonNullable<Parameters<typeof createRootRoute>[0]>["component"];

async function renderWith(component: RouteComponent): Promise<string> {
  const rootRoute = createRootRoute({ component });
  const router = createRouter({
    routeTree: rootRoute,
    history: createMemoryHistory({ initialEntries: ["/"] }),
  });
  await router.load();
  return renderToStaticMarkup(h(RouterProvider, { router }));
}

const GENERICO =
  "Amostra grátis: Conhecimentos Básicos comuns aos 4 cargos + questões comentadas do Cargo 3.";

describe("texto da amostra grátis na home", () => {
  it("home descreve o conteúdo real da amostra", async () => {
    const Home = HomeRoute.options.component;
    const html = await renderWith(Home);
    assert.ok(html.includes('data-testid="amostra-gratis"'), "bloco da amostra ausente na home");
    assert.ok(html.includes(GENERICO), "texto genérico da amostra ausente na home");
    assert.ok(!html.includes("exemplo do Cargo 3"), "texto anterior da amostra ainda na home");
    assert.equal((html.match(/<h1[\s>]/g) ?? []).length, 1);
    assert.ok(html.includes("Material independente"));
  });

  for (const cargo of ANPD_CARGOS) {
    it(`Cargo ${cargo.numero}: texto da amostra das páginas de cargo não mudou`, async () => {
      const html = await renderWith(() => h(AnpdSalesPage, { cargo }));
      assert.ok(html.includes(GENERICO));
    });
  }
});
