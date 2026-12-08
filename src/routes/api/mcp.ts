import { createFileRoute } from "@tanstack/react-router";
import { timingSafeEqual } from "node:crypto";
import { handleMcpMessage } from "@/lib/mcp";

function authorized(request: Request) {
  const secret = process.env.PUBLISH_TOKEN?.trim();
  const header = request.headers.get("authorization");
  if (!secret || !header?.startsWith("Bearer ")) return false;
  const got = Buffer.from(header.slice("Bearer ".length));
  const expected = Buffer.from(secret);
  if (got.length !== expected.length) return false;
  return timingSafeEqual(got, expected);
}

async function post(request: Request) {
  if (!process.env.PUBLISH_TOKEN?.trim()) {
    return Response.json({ error: "PUBLISH_TOKEN não configurado." }, { status: 503 });
  }
  if (!authorized(request)) {
    return Response.json({ error: "Não autorizado." }, { status: 401 });
  }
  let message: unknown;
  try {
    message = await request.json();
  } catch {
    return Response.json(
      { jsonrpc: "2.0", id: null, error: { code: -32700, message: "JSON inválido." } },
      { status: 400 },
    );
  }
  const { saveApostila } = await import("@/lib/catalog.server");
  const result = await handleMcpMessage(message, async (value) =>
    saveApostila(value, { publishedBy: null, source: "agent" }),
  );
  if (!result.body) return new Response(null, { status: result.status });
  return Response.json(result.body, { status: result.status });
}

export const Route = createFileRoute("/api/mcp")({
  server: {
    handlers: {
      POST: ({ request }) => post(request),
    },
  },
});
