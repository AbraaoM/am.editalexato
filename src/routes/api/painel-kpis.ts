import { createFileRoute } from "@tanstack/react-router";

async function get(request: Request): Promise<Response> {
  const { respostaApiPainel } = await import("@/lib/painel-kpis.server");
  return respostaApiPainel(request);
}

export const Route = createFileRoute("/api/painel-kpis")({
  server: {
    handlers: {
      GET: ({ request }) => get(request),
    },
  },
});
