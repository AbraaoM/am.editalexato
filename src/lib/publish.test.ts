import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { validatePublish } from "./publish.ts";

const valid = {
  slug: "jandira-auxiliar-administrativo",
  title: "Auxiliar Administrativo",
  cargo: "Auxiliar Administrativo",
  orgao: "Município de Jandira/SP",
  edital: "2026",
  banca: "VUNESP",
  area: "administrativo",
  price: "R$ 47",
  questions: 10,
  chapters: 4,
  simulations: 1,
  summary: "Conteúdo do edital.",
  items: ["Português"],
  hotmartUrl: "https://pay.hotmart.com/exemplo",
};

describe("validatePublish", () => {
  it("aceita uma apostila válida e normaliza o preço numérico", () => {
    const result = validatePublish({ ...valid, price: 47 });
    assert.equal(result.ok, true);
    if (result.ok) assert.equal(result.value.price, "R$ 47");
  });

  it("recusa slug, área e link inseguros", () => {
    assert.equal(validatePublish({ ...valid, slug: "PC PE" }).ok, false);
    assert.equal(validatePublish({ ...valid, area: "medicina" }).ok, false);
    assert.equal(validatePublish({ ...valid, hotmartUrl: "http://hotmart.com" }).ok, false);
    assert.equal(validatePublish({ ...valid, items: [] }).ok, false);
  });
});
