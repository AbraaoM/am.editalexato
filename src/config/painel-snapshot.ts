/**
 * SNAPSHOT DO PAINEL DE KPIs (/painel)
 *
 * Dados que o servidor NÃO consegue ler ao vivo (sem credencial de API na Vercel),
 * mas que foram conferidos manualmente. Cada bloco tem fonte e carimbo de data/hora.
 * Só entram fatos verificados. O que não foi verificado fica null e o painel mostra
 * "—" com o selo "Aguardando credencial/sync".
 *
 * Para atualizar sem novo deploy, defina a env var PAINEL_SNAPSHOT_JSON (JSON com o
 * mesmo formato deste objeto; campos ausentes mantêm o valor daqui).
 */

export type PainelSnapshot = {
  hotmart: {
    atualizadoEm: string;
    fonte: string;
    /** Vendas aprovadas/completas, líquidas de reembolso, dos 4 produtos ANPD. */
    vendasLiquidas: number | null;
    /** Receita líquida do produtor (R$), se conferida. */
    receitaLiquida: number | null;
    porCargo: { c1: number | null; c2: number | null; c3: number | null; c4: number | null };
    vendasAfiliados: number | null;
  };
  ads: {
    atualizadoEm: string | null;
    fonte: string;
    gastoGoogle: number | null;
    gastoMeta: number | null;
  };
  ga4: {
    atualizadoEm: string | null;
    fonte: string;
    visitasPaginasCargo: number | null;
    beginCheckout: number | null;
  };
  afiliados: {
    atualizadoEm: string;
    fonte: string;
    convitesOriginais: number | null;
    convitesOriginaisData: string;
    convitesNovos: number | null;
    convitesNovosData: string;
    respostas: number | null;
    bounces: number | null;
  };
};

export const PAINEL_SNAPSHOT: PainelSnapshot = {
  hotmart: {
    // Conferido em 28/12/2026 por volta de 08:45 BRT na API da Hotmart (histórico e resumo de vendas
    // dos produtos 9367077, 9367086, 9367100 e 9367115): nenhuma venda registrada.
    atualizadoEm: "2026-12-28T08:45:00-03:00",
    fonte: "Hotmart · conferência manual (sem credencial no servidor)",
    vendasLiquidas: 0,
    receitaLiquida: null,
    porCargo: { c1: 0, c2: 0, c3: 0, c4: 0 },
    vendasAfiliados: 0,
  },
  ads: {
    atualizadoEm: null,
    fonte: "Google Ads 895-132-7046 e Meta Ads · sem credencial de API no servidor",
    gastoGoogle: null,
    gastoMeta: null,
  },
  ga4: {
    atualizadoEm: null,
    fonte: "Google Analytics 4 · sem credencial de API no servidor",
    visitasPaginasCargo: null,
    beginCheckout: null,
  },
  afiliados: {
    // Conferido em 28/12/2026 por volta de 08:45 BRT na caixa de envio dos convites:
    // 25 conversas de convite enviadas (15 em 22/12 e 10 em 27/12), cada uma com só a mensagem
    // de envio; nenhuma resposta e nenhum bounce encontrados.
    atualizadoEm: "2026-12-28T08:45:00-03:00",
    fonte: "Caixa de e-mail dos convites · conferência manual",
    convitesOriginais: 15,
    convitesOriginaisData: "22/12/2026",
    convitesNovos: 10,
    convitesNovosData: "27/12/2026",
    respostas: 0,
    bounces: 0,
  },
};

function num(v: unknown): number | null | undefined {
  if (v === null) return null;
  if (typeof v === "number" && Number.isFinite(v) && v >= 0) return v;
  return undefined;
}

function str(v: unknown): string | undefined {
  return typeof v === "string" && v.trim() && v.length <= 200 ? v.trim() : undefined;
}

/** Aplica a env var PAINEL_SNAPSHOT_JSON sobre o snapshot do código. JSON inválido é ignorado. */
export function resolverSnapshot(overrideJson: string | undefined, base: PainelSnapshot = PAINEL_SNAPSHOT): PainelSnapshot {
  const out: PainelSnapshot = structuredClone(base);
  if (!overrideJson || !overrideJson.trim()) return out;
  let raw: unknown;
  try {
    raw = JSON.parse(overrideJson);
  } catch {
    return out;
  }
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return out;
  const o = raw as Record<string, Record<string, unknown> | undefined>;

  const h = o.hotmart;
  if (h && typeof h === "object") {
    out.hotmart.atualizadoEm = str(h.atualizadoEm) ?? out.hotmart.atualizadoEm;
    out.hotmart.fonte = str(h.fonte) ?? out.hotmart.fonte;
    for (const k of ["vendasLiquidas", "receitaLiquida", "vendasAfiliados"] as const) {
      const v = num(h[k]);
      if (v !== undefined) out.hotmart[k] = v;
    }
    const pc = h.porCargo as Record<string, unknown> | undefined;
    if (pc && typeof pc === "object") {
      for (const k of ["c1", "c2", "c3", "c4"] as const) {
        const v = num(pc[k]);
        if (v !== undefined) out.hotmart.porCargo[k] = v;
      }
    }
  }
  for (const bloco of ["ads", "ga4"] as const) {
    const b = o[bloco];
    if (!b || typeof b !== "object") continue;
    const alvo = out[bloco] as Record<string, unknown>;
    if (b.atualizadoEm === null) alvo.atualizadoEm = null;
    else alvo.atualizadoEm = str(b.atualizadoEm) ?? alvo.atualizadoEm;
    alvo.fonte = str(b.fonte) ?? alvo.fonte;
    const campos = bloco === "ads" ? ["gastoGoogle", "gastoMeta"] : ["visitasPaginasCargo", "beginCheckout"];
    for (const k of campos) {
      const v = num(b[k]);
      if (v !== undefined) alvo[k] = v;
    }
  }
  const a = o.afiliados;
  if (a && typeof a === "object") {
    out.afiliados.atualizadoEm = str(a.atualizadoEm) ?? out.afiliados.atualizadoEm;
    out.afiliados.fonte = str(a.fonte) ?? out.afiliados.fonte;
    for (const k of ["convitesOriginais", "convitesNovos", "respostas", "bounces"] as const) {
      const v = num(a[k]);
      if (v !== undefined) out.afiliados[k] = v;
    }
  }
  return out;
}
