import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";
import { ANPD_CARGOS, AVISO_LEGAL, FRENTES_EDITORIAIS, SLOGAN } from "./catalog.ts";

function arquivos(dir: string): string[] {
  return readdirSync(dir).flatMap((nome) => {
    const caminho = join(dir, nome);
    if (statSync(caminho).isDirectory()) return arquivos(caminho);
    return /\.(ts|tsx|css)$/.test(nome) && !nome.endsWith(".test.ts") && nome !== "routeTree.gen.ts" ? [caminho] : [];
  });
}

describe("catálogo e pivô ANPD", () => {
  it("tem as 3 frentes editoriais e os 4 cargos da ANPD", () => {
    assert.equal(FRENTES_EDITORIAIS.length, 3);
    assert.equal(ANPD_CARGOS.length, 4);
    assert.equal(SLOGAN, "Material feito na medida do seu edital.");
  });

  it("mantém o disclaimer obrigatório exato", () => {
    assert.equal(
      AVISO_LEGAL,
      "Material independente, não oficial, sem vínculo com a ANPD ou Cebraspe, não garante aprovação.",
    );
  });

  it("não deixa no código menções a termos proibidos ou catálogo antigo", () => {
    const proibidos = [
      ["Jan", "dira"].join(""),
      ["muni", "cipal"].join(""),
      ["Pindamon", "hangaba"].join(""),
      ["PC", "PE"].join("-"),
      "TJSP",
      "Aracaju",
      "SEDUC",
      "2180",
      "editais prontos",
      "hotmart.com/pt-br",
    ];
    for (const arquivo of arquivos("src")) {
      const texto = readFileSync(arquivo, "utf8");
      for (const termo of proibidos) {
        assert.ok(!texto.toLowerCase().includes(termo.toLowerCase()), `${termo} em ${arquivo}`);
      }
    }
  });
});
