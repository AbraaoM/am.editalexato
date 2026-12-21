import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { validatePublish } from "./publish.ts";

const valid = {
  slug: "anpd-direito",
  title: "Especialista em Regulação de Proteção de Dados — Direito",
  cargo: "Cargo 2 — Direito",
  orgao: "ANPD",
  edital: "Edital nº 1/2026",
  banca: "Cebraspe",
  area: "tribunais",
  price: "R$ 97",
  questions: 120,
  chapters: 10,
  simulations: 2,
  summary: "Conteúdo oficial do edital.",
  items: ["Língua Portuguesa", "Direito Constitucional"],
  hotmartUrl: "https://pay.hotmart.com/exemplo",
};

describe("validatePublish", () => {
  it("aceita uma apostila válida e normaliza o preço numérico", () => {
    const result = validatePublish({ ...valid, price: 97 });
    assert.equal(result.ok, true);
    if (result.ok) assert.equal(result.value.price, "R$ 97");
  });

  it("recusa slug, área e link inseguros", () => {
    assert.equal(validatePublish({ ...valid, slug: "PC PE" }).ok, false);
    assert.equal(validatePublish({ ...valid, area: "medicina" }).ok, false);
    assert.equal(validatePublish({ ...valid, hotmartUrl: "http://hotmart.com" }).ok, false);
    assert.equal(validatePublish({ ...valid, items: [] }).ok, false);
  });
});
