import { createFileRoute } from "@tanstack/react-router";
import { parseTrackPayload } from "@/lib/track-event";

const MAX_BODY_BYTES = 2048;

async function post(request: Request): Promise<Response> {
  const text = await request.text();
  if (text.length > MAX_BODY_BYTES) return new Response(null, { status: 413 });
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return Response.json({ ok: false }, { status: 400 });
  }
  const record = parseTrackPayload(body);
  if (!record) return Response.json({ ok: false }, { status: 400 });
  // Log estruturado (sem dados pessoais). Sem gravação em banco.
  console.log(JSON.stringify(record));
  return new Response(null, { status: 204, headers: { "cache-control": "no-store" } });
}

export const Route = createFileRoute("/api/track")({
  server: {
    handlers: {
      POST: ({ request }) => post(request),
    },
  },
});
