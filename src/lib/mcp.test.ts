import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { handleMcpMessage, MCP_TOOL } from "./mcp.ts";

const valid = {
  slug: "bb-escriturario-2026",
  title: "BB",
  cargo: "Escriturário",
  orgao: "Banco do Brasil",
  edital: "BB",
  banca: "Cesgranrio",
  area: "administrativo",
  price: 49,
  questions: 20,
  chapters: 5,
  simulations: 1,
  summary: "Bloco do edital.",
  items: ["Português", "Bancários"],
  hotmartUrl: "https://hotmart.com/pt-br/produto",
};

describe("mcp", () => {
  it("lista a ferramenta de publicação", async () => {
    const result = await handleMcpMessage(
      { jsonrpc: "2.0", id: 1, method: "tools/list" },
      async () => ({ ok: true, slug: "x" }),
    );
    const tools = (result.body?.result as { tools: { name: string }[] }).tools;
    assert.equal(tools[0]?.name, MCP_TOOL);
  });

  it("publica quando o payload é válido", async () => {
    const seen: string[] = [];
    const result = await handleMcpMessage(
      { jsonrpc: "2.0", id: 2, method: "tools/call", params: { name: MCP_TOOL, arguments: valid } },
      async (value) => {
        seen.push(value.slug);
        return { ok: true, slug: value.slug };
      },
    );
    const payload = result.body?.result as { isError: boolean; content: { text: string }[] };
    assert.equal(payload.isError, false);
    assert.match(payload.content[0].text, /bb-escriturario-2026/);
    assert.deepEqual(seen, ["bb-escriturario-2026"]);
  });

  it("devolve erro de ferramenta sem gravar payload inválido", async () => {
    let called = false;
    const result = await handleMcpMessage(
      {
        jsonrpc: "2.0",
        id: 3,
        method: "tools/call",
        params: { name: MCP_TOOL, arguments: { ...valid, slug: "ruim slug" } },
      },
      async () => {
        called = true;
        return { ok: true, slug: "x" };
      },
    );
    const payload = result.body?.result as { isError: boolean };
    assert.equal(payload.isError, true);
    assert.equal(called, false);
  });
});
