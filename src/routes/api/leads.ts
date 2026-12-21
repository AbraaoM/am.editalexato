import { createFileRoute } from "@tanstack/react-router";
import { handleLead } from "@/lib/leads";

const MAX_BODY_BYTES = 2048;

async function post(request: Request): Promise<Response> {
  const text = await request.text();
  if (text.length > MAX_BODY_BYTES) {
    return Response.json({ ok: false, message: "Dados inválidos." }, { status: 413 });
  }
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return Response.json({ ok: false, message: "Dados inválidos." }, { status: 400 });
  }
  const { sqlLeadStore } = await import("@/lib/leads.server");
  const result = await handleLead(body, sqlLeadStore);
  return Response.json(result.body, { status: result.status, headers: { "cache-control": "no-store" } });
}

export const Route = createFileRoute("/api/leads")({
  server: {
    handlers: {
      POST: ({ request }) => post(request),
    },
  },
});
