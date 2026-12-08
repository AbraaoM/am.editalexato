import { PUBLISH_AREAS, validatePublish, type NormalizedApostila } from "./publish.ts";

export const MCP_TOOL = "publish_apostila";

const inputSchema = {
  type: "object",
  additionalProperties: false,
  required: [
    "slug",
    "title",
    "cargo",
    "orgao",
    "edital",
    "banca",
    "area",
    "price",
    "questions",
    "chapters",
    "simulations",
    "summary",
    "items",
    "hotmartUrl",
  ],
  properties: {
    slug: { type: "string", description: "Identificador estável, minúsculo, com hífens." },
    title: { type: "string" },
    cargo: { type: "string" },
    orgao: { type: "string" },
    edital: { type: "string" },
    banca: { type: "string" },
    area: { type: "string", enum: [...PUBLISH_AREAS] },
    price: { description: "Número em reais ou texto como R$ 47.", anyOf: [{ type: "number" }, { type: "string" }] },
    questions: { type: "integer" },
    chapters: { type: "integer" },
    simulations: { type: "integer" },
    summary: { type: "string" },
    items: { type: "array", items: { type: "string" } },
    hotmartUrl: { type: "string", description: "Link https do produto no Hotmart." },
  },
} as const;

type Rpc = {
  jsonrpc?: unknown;
  id?: unknown;
  method?: unknown;
  params?: unknown;
};

export type McpResult = { status: number; body: Record<string, unknown> | null };

function rpcError(id: unknown, code: number, message: string): McpResult {
  return { status: 200, body: { jsonrpc: "2.0", id: id ?? null, error: { code, message } } };
}

function rpcOk(id: unknown, result: unknown): McpResult {
  return { status: 200, body: { jsonrpc: "2.0", id: id ?? null, result } };
}

export async function handleMcpMessage(
  message: unknown,
  publish: (value: NormalizedApostila) => Promise<{ ok: true; slug: string } | { ok: false; error: string }>,
): Promise<McpResult> {
  if (!message || typeof message !== "object" || Array.isArray(message)) {
    return rpcError(null, -32600, "JSON-RPC inválido.");
  }
  const rpc = message as Rpc;
  if (rpc.jsonrpc !== "2.0" || typeof rpc.method !== "string") {
    return rpcError(rpc.id ?? null, -32600, "JSON-RPC inválido.");
  }
  if (rpc.method === "notifications/initialized") {
    return { status: 202, body: null };
  }
  if (rpc.method === "initialize") {
    return rpcOk(rpc.id, {
      protocolVersion: "2025-03-26",
      capabilities: { tools: { listChanged: false } },
      serverInfo: { name: "editalexato", version: "1.0.0" },
    });
  }
  if (rpc.method === "ping") return rpcOk(rpc.id, {});
  if (rpc.method === "tools/list") {
    return rpcOk(rpc.id, {
      tools: [
        {
          name: MCP_TOOL,
          description:
            "Publica ou atualiza uma apostila na vitrine do EditalExato. O slug existente é sobrescrito.",
          inputSchema,
        },
      ],
    });
  }
  if (rpc.method === "tools/call") {
    const params = (rpc.params ?? {}) as { name?: unknown; arguments?: unknown };
    if (params.name !== MCP_TOOL) {
      return rpcError(rpc.id, -32602, `Ferramenta desconhecida. Use ${MCP_TOOL}.`);
    }
    const checked = validatePublish(params.arguments);
    if (!checked.ok) {
      return rpcOk(rpc.id, {
        content: [{ type: "text", text: checked.error }],
        isError: true,
      });
    }
    const saved = await publish(checked.value);
    if (!saved.ok) {
      return rpcOk(rpc.id, {
        content: [{ type: "text", text: saved.error }],
        isError: true,
      });
    }
    return rpcOk(rpc.id, {
      content: [
        {
          type: "text",
          text: `Publicado: ${saved.slug}. Página: /apostila/${saved.slug}`,
        },
      ],
      isError: false,
    });
  }
  return rpcError(rpc.id, -32601, "Método não suportado.");
}
