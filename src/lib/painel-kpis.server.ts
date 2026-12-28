import { getSql } from "@/lib/db";
import { resolverSnapshot } from "@/config/painel-snapshot";
import {
  PAINEL_HEADERS,
  agregarLeads,
  montarPainel,
  painelAutorizado,
  type LeadLinha,
  type PainelKpis,
} from "@/lib/painel-kpis";

const TIMEOUT_MS = 5000;

function comTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const t = setTimeout(() => reject(new Error("timeout")), ms);
    p.then(
      (v) => {
        clearTimeout(t);
        resolve(v);
      },
      (e) => {
        clearTimeout(t);
        reject(e);
      },
    );
  });
}

/** Lê só contagens agregadas de edital_leads. Nunca seleciona e-mail. */
async function lerLeads(): Promise<LeadLinha[]> {
  const sql = await getSql();
  const rows = await sql.query<{ dia: string; slug: string; source: string; n: number | string }>(
    `select to_char(created_at at time zone 'America/Sao_Paulo', 'YYYY-MM-DD') as dia,
            slug, source, count(*)::int as n
       from edital_leads
      group by 1, 2, 3
      order by 1`,
  );
  return rows.map((r) => ({ dia: String(r.dia), slug: String(r.slug), source: String(r.source), n: Number(r.n) }));
}

export async function carregarPainel(agora: Date = new Date()): Promise<PainelKpis> {
  let leads = null;
  try {
    leads = agregarLeads(await comTimeout(lerLeads(), TIMEOUT_MS));
  } catch {
    // Sem detalhe do erro na resposta (pode conter dados de conexão).
    console.error("[painel] leitura agregada de leads indisponível");
    leads = null;
  }
  const snapshot = resolverSnapshot(process.env.PAINEL_SNAPSHOT_JSON);
  return montarPainel({ agora, leads, snapshot });
}

export type ResultadoPainel =
  | { autorizado: true; dados: PainelKpis }
  | { autorizado: false };

export async function painelParaRequisicao(request: Request): Promise<ResultadoPainel> {
  if (!painelAutorizado(request, process.env.PAINEL_TOKEN)) return { autorizado: false };
  return { autorizado: true, dados: await carregarPainel() };
}

export async function respostaApiPainel(request: Request): Promise<Response> {
  const r = await painelParaRequisicao(request);
  if (!r.autorizado) {
    return Response.json({ ok: false, message: "Não autorizado." }, { status: 401, headers: PAINEL_HEADERS });
  }
  return Response.json(r.dados, { status: 200, headers: { ...PAINEL_HEADERS, "content-type": "application/json; charset=utf-8" } });
}
