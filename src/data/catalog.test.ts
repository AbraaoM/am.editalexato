import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";
import { APOSTILAS, APOSTILA_JANDIRA, AVISO_LEGAL } from "./catalog.ts";

function arquivos(dir: string): string[] {
  return readdirSync(dir).flatMap((nome) => {
    const caminho = join(dir, nome);
    if (statSync(caminho).isDirectory()) return arquivos(caminho);
    return /\.(ts|tsx|css)$/.test(nome) && !nome.endsWith(".test.ts") && nome !== "routeTree.gen.ts" ? [caminho] : [];
  });
}

describe("catálogo", () => {
  it("tem só a apostila real de Jandira, com os números do material", () => {
    assert.equal(APOSTILAS.length, 1);
    assert.equal(APOSTILA_JANDIRA.paginas, 103);
    assert.equal(APOSTILA_JANDIRA.questoes, 173);
    assert.equal(APOSTILA_JANDIRA.capitulos, 24);
    assert.equal(APOSTILA_JANDIRA.topicos, 63);
    assert.equal(
      APOSTILA_JANDIRA.materias.reduce((soma, m) => soma + m.questoes, 0),
      APOSTILA_JANDIRA.questoes,
    );
    assert.equal(
      APOSTILA_JANDIRA.materias.reduce((soma, m) => soma + m.capitulos.length, 0),
      APOSTILA_JANDIRA.capitulos,
    );
  });

  it("tem 5 questões de amostra completas, com gabarito dentro das alternativas", () => {
    assert.equal(APOSTILA_JANDIRA.amostra.length, 5);
    for (const q of APOSTILA_JANDIRA.amostra) {
      assert.equal(q.alternativas.length, 5);
      assert.ok("ABCDE".includes(q.gabarito));
      assert.ok(q.comentario.length > 10);
    }
  });

  it("deixa preço e autor como placeholder", () => {
    assert.equal(APOSTILA_JANDIRA.preco, "R$ 29–39 (a definir)");
    assert.match(APOSTILA_JANDIRA.autor, /a definir/);
  });

  it("mantém o aviso legal exato", () => {
    assert.equal(
      AVISO_LEGAL,
      "Material independente, sem vínculo com a banca ou o órgão. A apostila organiza o estudo e não garante aprovação. Consulte sempre o edital oficial.",
    );
  });

  it("não deixa no código o catálogo fictício, contadores antigos, termos proibidos ou link genérico da Hotmart", () => {
    const proibidos = [
      ["PC", "PE"].join("-"),
      "TJSP",
      "Aracaju",
      "SEDUC",
      ["Pre", "feitura"].join(""),
      ["Pindamon", "hangaba"].join(""),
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
