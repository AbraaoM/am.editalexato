import { useState, type ReactNode } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import type { EtapaFunil, PainelKpis, StatusIntegracao, StatusTrava } from "@/lib/painel-kpis";

const carregarPainelPagina = createServerFn({ method: "GET" }).handler(async () => {
  const { painelParaRequisicao } = await import("@/lib/painel-kpis.server");
  return painelParaRequisicao(getRequest());
});

export const Route = createFileRoute("/painel")({
  headers: () => ({
    "X-Robots-Tag": "noindex, nofollow",
    "Cache-Control": "private, no-store",
  }),
  head: () => ({
    meta: [
      { title: "Painel de KPIs | EditalExato" },
      { name: "description", content: "Painel interno de acompanhamento dos indicadores do EditalExato." },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  loader: () => carregarPainelPagina(),
  component: Painel,
});

// ---------------------------------------------------------------- formatação

const nf = new Intl.NumberFormat("pt-BR");

function n(v: number | null | undefined): string {
  return v === null || v === undefined ? "—" : nf.format(v);
}

function brl(v: number | null | undefined): string {
  return v === null || v === undefined ? "—" : v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function pct(v: number | null): string | null {
  return v === null ? null : (v * 100).toLocaleString("pt-BR", { maximumFractionDigits: 1 }) + "%";
}

function diaBr(dia: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dia);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : dia;
}

// ---------------------------------------------------------------- peças visuais

type Tom = "verde" | "ambar" | "vermelho" | "cinza" | "azul";

const TOM: Record<Tom, string> = {
  verde: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  ambar: "bg-amber-50 text-amber-800 ring-amber-200",
  vermelho: "bg-red-50 text-red-800 ring-red-200",
  cinza: "bg-stone-100 text-stone-600 ring-stone-200",
  azul: "bg-sky-50 text-sky-800 ring-sky-200",
};

function Pill({ tom, children }: { tom: Tom; children: ReactNode }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset ${TOM[tom]}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" aria-hidden />
      {children}
    </span>
  );
}

function PillFonte({ fonte }: { fonte: EtapaFunil["fonte"] }) {
  if (fonte === "neon") return <Pill tom="verde">Ao vivo · Neon</Pill>;
  if (fonte === "snapshot") return <Pill tom="azul">Snapshot</Pill>;
  return <Pill tom="cinza">Aguardando credencial/sync</Pill>;
}

function tomTrava(s: StatusTrava): Tom {
  return s === "ok" ? "verde" : s === "atencao" ? "ambar" : s === "alerta" ? "vermelho" : "cinza";
}

function rotuloTrava(s: StatusTrava): string {
  return s === "ok" ? "Dentro da regra" : s === "atencao" ? "Atenção" : s === "alerta" ? "Trava atingida" : "Aguardando dados de Ads";
}

function tomIntegracao(s: StatusIntegracao): Tom {
  return s === "ao-vivo" ? "verde" : s === "snapshot" ? "azul" : s === "erro" ? "ambar" : "cinza";
}

function rotuloIntegracao(s: StatusIntegracao): string {
  return s === "ao-vivo" ? "Ao vivo via API" : s === "snapshot" ? "Snapshot" : s === "erro" ? "Indisponível agora" : "Aguardando credencial/sync";
}

function Card({ titulo, subtitulo, acao, children, id }: { titulo: string; subtitulo?: string; acao?: ReactNode; children: ReactNode; id?: string }) {
  return (
    <section id={id} className="min-w-0 rounded-xl border border-stone-200 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] sm:p-6">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-[15px] font-semibold tracking-tight text-stone-900">{titulo}</h2>
          {subtitulo ? <p className="mt-0.5 text-xs text-stone-500">{subtitulo}</p> : null}
        </div>
        {acao}
      </div>
      {children}
    </section>
  );
}

function Barra({ valor, max, tom = "bg-stone-800" }: { valor: number | null; max: number; tom?: string }) {
  const p = valor === null || max <= 0 ? 0 : Math.max(0, Math.min(100, (valor / max) * 100));
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-stone-100" role="progressbar" aria-valuenow={valor ?? 0} aria-valuemin={0} aria-valuemax={max}>
      <div className={`h-full rounded-full ${tom}`} style={{ width: `${p}%` }} />
    </div>
  );
}

function Numero({ valor, rotulo, nota }: { valor: string; rotulo: string; nota?: string }) {
  return (
    <div className="rounded-lg bg-stone-50 px-4 py-3">
      <p className="text-xs text-stone-500">{rotulo}</p>
      <p className="mt-1 text-2xl font-semibold tabular-nums tracking-tight text-stone-900">{valor}</p>
      {nota ? <p className="mt-1 text-xs leading-snug text-stone-500">{nota}</p> : null}
    </div>
  );
}

// ---------------------------------------------------------------- página

function Painel() {
  const inicial = Route.useLoaderData() ?? { autorizado: false as const };
  const [dados, setDados] = useState<PainelKpis | null>(inicial.autorizado ? inicial.dados : null);
  const [atualizando, setAtualizando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  async function atualizar() {
    setAtualizando(true);
    setErro(null);
    try {
      const token = new URLSearchParams(window.location.search).get("token");
      const url = token ? `/api/painel-kpis?token=${encodeURIComponent(token)}` : "/api/painel-kpis";
      const r = await fetch(url, { cache: "no-store", credentials: "same-origin" });
      if (!r.ok) throw new Error(String(r.status));
      setDados((await r.json()) as PainelKpis);
    } catch {
      setErro("Não foi possível atualizar agora. Tente de novo.");
    } finally {
      setAtualizando(false);
    }
  }

  if (!inicial.autorizado || !dados) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#fbfbfa] px-5 text-stone-700">
        <p className="text-sm">Acesso restrito.</p>
      </main>
    );
  }

  const d = dados;
  const vendas = d.metas.vendas;

  return (
    <div className="min-h-screen bg-[#fbfbfa] text-stone-800">
      <header className="border-b border-stone-200 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-wider text-stone-400">EditalExato · ANPD 2026/2027</p>
            <h1 className="text-xl font-semibold tracking-tight text-stone-900 sm:text-2xl">Painel de KPIs</h1>
          </div>
          <div className="flex items-center gap-3">
            <p className="text-xs text-stone-500" data-testid="ultima-leitura">
              Última leitura: <span className="tabular-nums text-stone-700">{d.geradoEmBrt}</span> (BRT)
            </p>
            <button
              type="button"
              onClick={() => void atualizar()}
              disabled={atualizando}
              className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm font-medium text-stone-800 shadow-sm transition hover:bg-stone-50 disabled:opacity-60"
            >
              {atualizando ? "Atualizando…" : "Atualizar"}
            </button>
          </div>
        </div>
        {erro ? <p className="mx-auto max-w-6xl px-4 pb-3 text-xs text-red-700 sm:px-6">{erro}</p> : null}
      </header>

      <main className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)] gap-4 px-4 py-6 sm:gap-5 sm:px-6">
        {/* 1. Metas */}
        <Card
          titulo="Metas até 11/01/2027"
          subtitulo="Piso: o líquido cobrir a assinatura de R$ 170 mais todo o gasto em anúncios."
          acao={<Pill tom={d.metas.diasRestantes >= 0 ? "azul" : "cinza"}>{d.metas.diasRestantes >= 0 ? `${d.metas.diasRestantes} dias restantes` : "Prazo encerrado"}</Pill>}
        >
          <div className="grid gap-3 sm:grid-cols-3">
            <Numero valor={String(Math.max(0, d.metas.diasRestantes))} rotulo="Dias restantes até 11/01/2027" />
            <Numero valor={n(vendas)} rotulo="Vendas líquidas" nota={vendas === null ? "Aguardando credencial/sync" : `Hotmart · snapshot ${d.snapshots.hotmart ?? ""} BRT`} />
            <Numero valor={brl(d.metas.piso.assinatura)} rotulo="Assinatura a cobrir" nota="Mais o gasto em anúncios" />
          </div>
          <div className="mt-5 grid gap-5 md:grid-cols-2">
            <div>
              <div className="flex items-baseline justify-between gap-2 text-sm">
                <span className="font-medium text-stone-800">Piso</span>
                <span className="tabular-nums text-stone-600">{n(vendas)} / {d.metas.piso.semAds} vendas</span>
              </div>
              <div className="mt-2"><Barra valor={vendas} max={d.metas.piso.semAds} /></div>
              <p className="mt-2 text-xs leading-relaxed text-stone-500">
                Sem anúncios: {d.metas.piso.semAds} vendas. Com o teto de {brl(d.metas.piso.tetoAds)} gasto em anúncios: {d.metas.piso.comAdsMin} a {d.metas.piso.comAdsMax} vendas, conforme o canal.
                O piso é medido em receita líquida, que depende do canal de cada venda.
              </p>
            </div>
            <div>
              <div className="flex items-baseline justify-between gap-2 text-sm">
                <span className="font-medium text-stone-800">Meta de lançamento</span>
                <span className="tabular-nums text-stone-600">{n(vendas)} / {d.metas.metaLancamento} vendas</span>
              </div>
              <div className="mt-2"><Barra valor={vendas} max={d.metas.metaLancamento} tom="bg-sky-600" /></div>
              <p className="mt-2 text-xs leading-relaxed text-stone-500">{d.metas.metaLancamento} vendas com lucro, depois de anúncios, comissão de afiliado, cupom, assinatura e taxas.</p>
            </div>
          </div>
        </Card>

        {/* 2. Funil */}
        <Card titulo="Funil de conversão" subtitulo="Cada etapa mostra a própria fonte. A taxa aparece quando a etapa anterior tem base maior que zero.">
          <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {d.funil.map((e, i) => (
              <li key={e.id} className="flex flex-col rounded-lg border border-stone-200 p-4">
                <p className="text-xs text-stone-500">Etapa {i + 1}</p>
                <p className="mt-0.5 min-h-10 text-sm font-medium text-stone-800">{e.nome}</p>
                <p className="mt-2 text-3xl font-semibold tabular-nums tracking-tight text-stone-900">{n(e.valor)}</p>
                <div className="mt-3"><PillFonte fonte={e.fonte} /></div>
                <p className="mt-2 text-[11px] leading-snug text-stone-500">{e.fonteTexto}</p>
                {i > 0 ? (
                  <p className="mt-2 text-xs text-stone-600">
                    Conversão da etapa anterior: <span className="font-medium tabular-nums">{pct(e.conversaoAnterior) ?? "—"}</span>
                  </p>
                ) : null}
              </li>
            ))}
          </ol>
        </Card>

        {/* 3. Travas do CFO */}
        <Card
          titulo="Travas do CFO"
          subtitulo={`Teto combinado Google + Meta: ${brl(d.cfo.teto)} · Meta no máximo ${brl(d.cfo.tetoMeta)} dentro dele.`}
          acao={<Pill tom={tomTrava(d.cfo.statusGeral)}>{rotuloTrava(d.cfo.statusGeral)}</Pill>}
        >
          <div className="grid gap-3 sm:grid-cols-3">
            <Numero valor={brl(d.cfo.gastoTotal)} rotulo="Gasto somado" nota={`de ${brl(d.cfo.teto)}`} />
            <Numero valor={brl(d.cfo.gastoGoogle)} rotulo="Google Ads" />
            <Numero valor={brl(d.cfo.gastoMeta)} rotulo="Meta Ads" nota={`máx. ${brl(d.cfo.tetoMeta)}`} />
          </div>
          <div className="mt-3"><Barra valor={d.cfo.gastoTotal} max={d.cfo.teto} tom={d.cfo.statusGeral === "alerta" ? "bg-red-600" : "bg-stone-800"} /></div>
          <ul className="mt-4 divide-y divide-stone-100 rounded-lg border border-stone-200">
            {d.cfo.travas.map((t) => (
              <li key={t.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
                <div>
                  <p className="text-sm text-stone-800"><span className="mr-2 font-mono text-xs text-stone-400">{t.id === "meta" ? "Meta" : t.id}</span>{t.regra}</p>
                  <p className="mt-0.5 text-xs text-stone-500">{t.detalhe}</p>
                </div>
                <Pill tom={tomTrava(t.status)}>{rotuloTrava(t.status)}</Pill>
              </li>
            ))}
          </ul>
        </Card>

        {/* 4. Por cargo */}
        <Card titulo="Por cargo" subtitulo="Leads ao vivo do Neon. Vendas pelo snapshot da Hotmart.">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[520px] text-sm">
              <thead>
                <tr className="border-b border-stone-200 text-left text-xs text-stone-500">
                  <th className="py-2 pr-3 font-medium">Cargo</th>
                  <th className="py-2 pr-3 text-right font-medium">Leads da amostra</th>
                  <th className="py-2 pr-3 text-right font-medium">Cliques de checkout</th>
                  <th className="py-2 text-right font-medium">Vendas</th>
                </tr>
              </thead>
              <tbody>
                {d.cargos.map((c) => (
                  <tr key={c.chave} className="border-b border-stone-100">
                    <td className="py-2.5 pr-3"><span className="mr-2 rounded bg-stone-100 px-1.5 py-0.5 text-xs font-medium text-stone-600">C{c.numero}</span>{c.nome}</td>
                    <td className="py-2.5 pr-3 text-right tabular-nums">{n(c.leads)}</td>
                    <td className="py-2.5 pr-3 text-right tabular-nums text-stone-500">{n(c.cliquesCheckout)}</td>
                    <td className="py-2.5 text-right tabular-nums">{n(c.vendas)}</td>
                  </tr>
                ))}
                <tr>
                  <td className="py-2.5 pr-3 text-stone-600">Home (amostra grátis)</td>
                  <td className="py-2.5 pr-3 text-right tabular-nums">{n(d.leads.home)}</td>
                  <td className="py-2.5 pr-3 text-right text-stone-400">—</td>
                  <td className="py-2.5 text-right text-stone-400">—</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs text-stone-500">Cliques de checkout: o site só registra o clique no log do servidor, sem gravar no banco. Por isso aparece "—".</p>
        </Card>

        {/* 5. Leads por dia e origem */}
        <Card
          titulo="Leads por dia e origem"
          subtitulo={d.leads.fonte}
          acao={d.leads.disponivel ? <Pill tom="verde">Ao vivo · Neon</Pill> : <Pill tom="ambar">Indisponível agora</Pill>}
        >
          <div className="grid gap-5 md:grid-cols-3">
            <div>
              <p className="text-xs text-stone-500">Total de leads</p>
              <p className="mt-1 text-3xl font-semibold tabular-nums text-stone-900">{n(d.leads.total)}</p>
            </div>
            <div>
              <p className="mb-2 text-xs font-medium text-stone-600">Por dia (BRT)</p>
              {d.leads.porDia.length === 0 ? (
                <p className="text-sm text-stone-400">—</p>
              ) : (
                <ul className="space-y-1.5">
                  {d.leads.porDia.map((x) => {
                    const max = Math.max(...d.leads.porDia.map((y) => y.n));
                    return (
                      <li key={x.dia} className="grid grid-cols-[84px_1fr_32px] items-center gap-2 text-sm">
                        <span className="tabular-nums text-stone-600">{diaBr(x.dia)}</span>
                        <Barra valor={x.n} max={max} tom="bg-emerald-600" />
                        <span className="text-right tabular-nums">{x.n}</span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
            <div>
              <p className="mb-2 text-xs font-medium text-stone-600">Por origem da página</p>
              {d.leads.porOrigem.length === 0 ? (
                <p className="text-sm text-stone-400">—</p>
              ) : (
                <ul className="space-y-1 text-sm">
                  {d.leads.porOrigem.map((x) => (
                    <li key={x.origem} className="flex justify-between gap-2"><span className="text-stone-600">{x.origem}</span><span className="tabular-nums">{x.n}</span></li>
                  ))}
                </ul>
              )}
              <p className="mb-2 mt-4 text-xs font-medium text-stone-600">Por página de cadastro</p>
              <ul className="space-y-1 text-sm">
                {d.leads.porSlug.map((x) => (
                  <li key={x.slug} className="flex justify-between gap-2"><span className="truncate text-stone-600">{x.slug}</span><span className="tabular-nums">{x.n}</span></li>
                ))}
              </ul>
            </div>
          </div>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            <p className="rounded-lg bg-stone-50 px-3 py-2 text-xs text-stone-500"><span className="font-medium text-stone-700">UTM:</span> — · {d.leads.utm.motivo}.</p>
            <p className="rounded-lg bg-stone-50 px-3 py-2 text-xs text-stone-500"><span className="font-medium text-stone-700">gclid:</span> — · {d.leads.gclid.motivo}.</p>
          </div>
        </Card>

        {/* 6. Afiliados */}
        <Card
          titulo="Afiliados"
          subtitulo={`${d.afiliados.fonte} · snapshot de ${d.afiliados.atualizadoEmBrt ?? "—"} BRT`}
          acao={<Pill tom="azul">Snapshot</Pill>}
        >
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Numero
              valor={n(d.afiliados.convitesEnviados)}
              rotulo="Convites enviados"
              nota={`${n(d.afiliados.convitesOriginais)} originais (${d.afiliados.convitesOriginaisData}) + ${n(d.afiliados.convitesNovos)} novos (${d.afiliados.convitesNovosData})`}
            />
            <Numero valor={n(d.afiliados.respostas)} rotulo="Respostas" />
            <Numero valor={n(d.afiliados.bounces)} rotulo="Bounces" nota="Parar os envios do dia se houver mais de 3 bounces definitivos" />
            <Numero valor={n(d.afiliados.vendas)} rotulo="Vendas por afiliado" nota={d.afiliados.vendas === null ? "Aguardando credencial/sync" : "Hotmart · snapshot"} />
          </div>
        </Card>

        {/* 7. Integrações */}
        <Card titulo="Status das integrações" subtitulo="Nenhum número é estimado: o que não tem fonte aparece como —.">
          <ul className="divide-y divide-stone-100 rounded-lg border border-stone-200">
            {d.integracoes.map((it) => (
              <li key={it.nome} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
                <div>
                  <p className="text-sm text-stone-800">{it.nome}</p>
                  <p className="mt-0.5 text-xs text-stone-500">{it.detalhe}</p>
                </div>
                <Pill tom={tomIntegracao(it.status)}>{rotuloIntegracao(it.status)}</Pill>
              </li>
            ))}
          </ul>
        </Card>

        <p className="pb-4 text-center text-xs text-stone-400">Painel interno · somente contagens agregadas · Material independente, não oficial</p>
      </main>
    </div>
  );
}
