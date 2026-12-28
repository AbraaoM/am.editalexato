/**
 * Painel de KPIs (/painel e /api/painel-kpis) — lógica pura, sem banco.
 * Só trabalha com contagens agregadas. Nenhum e-mail, nome, IP ou segredo.
 */
import type { PainelSnapshot } from "../config/painel-snapshot.ts";

export const FUSO = "America/Sao_Paulo";
export const PRAZO_METAS = "2027-01-11";
export const PAINEL_HEADERS = {
  "cache-control": "private, no-store",
  "x-robots-tag": "noindex, nofollow",
} as const;

export const METAS = {
  assinatura: 170,
  tetoAds: 165,
  tetoMeta: 30,
  pisoSemAds: 5,
  pisoComAdsMin: 9,
  pisoComAdsMax: 20,
  metaLancamento: 100,
} as const;

export const CARGOS_PAINEL = [
  { chave: "c1", numero: 1, slug: "anpd-dados-e-regulacao", nome: "Dados e Regulação" },
  { chave: "c2", numero: 2, slug: "anpd-direito", nome: "Direito" },
  { chave: "c3", numero: 3, slug: "anpd-qualquer-formacao", nome: "Qualquer Formação" },
  { chave: "c4", numero: 4, slug: "anpd-tecnologia-da-informacao", nome: "Tecnologia da Informação" },
] as const;

export const SLUG_HOME = "anpd-amostra-gratis";

// ---------------------------------------------------------------- datas

/** Data (AAAA-MM-DD) no horário de Brasília. */
export function diaBrt(d: Date): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: FUSO, year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
}

/** Dias de calendário (BRT) entre hoje e 11/01/2027. Negativo depois do prazo. */
export function diasRestantes(agora: Date, prazo: string = PRAZO_METAS): number {
  const hoje = Date.parse(diaBrt(agora) + "T00:00:00Z");
  const fim = Date.parse(prazo + "T00:00:00Z");
  return Math.round((fim - hoje) / 86_400_000);
}

/** "28/12/2026 08:45" em BRT. Aceita Date ou string ISO. */
export function formatarBrt(valor: Date | string | null | undefined): string | null {
  if (!valor) return null;
  const d = typeof valor === "string" ? new Date(valor) : valor;
  if (Number.isNaN(d.getTime())) return null;
  const partes = new Intl.DateTimeFormat("pt-BR", {
    timeZone: FUSO,
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(d);
  const p = (t: string) => partes.find((x) => x.type === t)?.value ?? "";
  return `${p("day")}/${p("month")}/${p("year")} ${p("hour")}:${p("minute")}`;
}

// ---------------------------------------------------------------- proteção opcional

function iguais(a: string, b: string): boolean {
  // Comparação em tempo constante sem depender de node:crypto (roda também no edge).
  const enc = new TextEncoder();
  const x = enc.encode(a);
  const y = enc.encode(b);
  let diff = x.length ^ y.length;
  const n = Math.max(x.length, y.length);
  for (let i = 0; i < n; i++) diff |= (x[i] ?? 0) ^ (y[i] ?? 0);
  return diff === 0;
}

/**
 * Se PAINEL_TOKEN não estiver definida (ou vazia), o painel abre direto.
 * Se estiver definida, exige ?token=... ou Authorization: Bearer ...
 */
export function painelAutorizado(request: Request, tokenEnv: string | undefined): boolean {
  const esperado = tokenEnv?.trim();
  if (!esperado) return true;
  const url = new URL(request.url);
  const q = url.searchParams.get("token") ?? "";
  const header = request.headers.get("authorization") ?? "";
  const bearer = header.startsWith("Bearer ") ? header.slice("Bearer ".length).trim() : "";
  const okQ = q ? iguais(q, esperado) : false;
  const okB = bearer ? iguais(bearer, esperado) : false;
  return okQ || okB;
}

// ---------------------------------------------------------------- leads (Neon)

export type LeadLinha = { dia: string; slug: string; source: string; n: number };

export type LeadsAgregados = {
  total: number;
  porDia: { dia: string; n: number }[];
  porCargo: { c1: number; c2: number; c3: number; c4: number; home: number; outros: number };
  porOrigem: { origem: string; n: number }[];
  porSlug: { slug: string; n: number }[];
};

const ORIGEM_SEGURA = /^[a-z0-9_-]{1,60}$/i;

export function agregarLeads(linhas: LeadLinha[]): LeadsAgregados {
  const porDia = new Map<string, number>();
  const porSlug = new Map<string, number>();
  const porOrigem = new Map<string, number>();
  const porCargo = { c1: 0, c2: 0, c3: 0, c4: 0, home: 0, outros: 0 };
  let total = 0;
  for (const l of linhas) {
    const n = Number(l.n) || 0;
    total += n;
    porDia.set(l.dia, (porDia.get(l.dia) ?? 0) + n);
    porSlug.set(l.slug, (porSlug.get(l.slug) ?? 0) + n);
    // Origem só entra se tiver o formato aceito pelo formulário (sem texto livre).
    const origem = ORIGEM_SEGURA.test(l.source) ? l.source : "outra";
    porOrigem.set(origem, (porOrigem.get(origem) ?? 0) + n);
    const cargo = CARGOS_PAINEL.find((c) => c.slug === l.slug);
    if (cargo) porCargo[cargo.chave] += n;
    else if (l.slug === SLUG_HOME) porCargo.home += n;
    else porCargo.outros += n;
  }
  const ordenar = (m: Map<string, number>) =>
    [...m.entries()].map(([k, n]) => ({ k, n })).sort((a, b) => b.n - a.n || a.k.localeCompare(b.k));
  return {
    total,
    porDia: [...porDia.entries()].map(([dia, n]) => ({ dia, n })).sort((a, b) => a.dia.localeCompare(b.dia)),
    porCargo,
    porOrigem: ordenar(porOrigem).map(({ k, n }) => ({ origem: k, n })),
    porSlug: ordenar(porSlug).map(({ k, n }) => ({ slug: k, n })),
  };
}

// ---------------------------------------------------------------- funil

export type Fonte = "neon" | "snapshot" | "aguardando";

export type EtapaFunil = {
  id: "visitas" | "leads" | "checkout" | "vendas";
  nome: string;
  valor: number | null;
  fonte: Fonte;
  fonteTexto: string;
  /** Conversão em relação à etapa anterior (0–1), só quando as duas têm base > 0. */
  conversaoAnterior: number | null;
};

export function montarFunil(input: {
  visitas: number | null;
  leads: number | null;
  checkout: number | null;
  vendas: number | null;
  leadsFonteTexto: string;
  snapshotFonte: { ga4: string; hotmart: string };
}): EtapaFunil[] {
  const etapas: Omit<EtapaFunil, "conversaoAnterior">[] = [
    {
      id: "visitas",
      nome: "Visitas às páginas de cargo",
      valor: input.visitas,
      fonte: input.visitas === null ? "aguardando" : "snapshot",
      fonteTexto: input.visitas === null ? "GA4 · aguardando credencial/sync" : input.snapshotFonte.ga4,
    },
    {
      id: "leads",
      nome: "Leads da amostra grátis",
      valor: input.leads,
      fonte: input.leads === null ? "aguardando" : "neon",
      fonteTexto: input.leadsFonteTexto,
    },
    {
      id: "checkout",
      nome: "Início de checkout (begin_checkout)",
      valor: input.checkout,
      fonte: input.checkout === null ? "aguardando" : "snapshot",
      fonteTexto: input.checkout === null ? "GA4 · aguardando credencial/sync" : input.snapshotFonte.ga4,
    },
    {
      id: "vendas",
      nome: "Vendas líquidas",
      valor: input.vendas,
      fonte: input.vendas === null ? "aguardando" : "snapshot",
      fonteTexto: input.vendas === null ? "Hotmart · aguardando credencial/sync" : input.snapshotFonte.hotmart,
    },
  ];
  return etapas.map((e, i) => {
    const ant = i > 0 ? etapas[i - 1].valor : null;
    const conversao = e.valor !== null && ant !== null && ant > 0 ? e.valor / ant : null;
    return { ...e, conversaoAnterior: conversao };
  });
}

// ---------------------------------------------------------------- travas do CFO

export type StatusTrava = "aguardando" | "ok" | "atencao" | "alerta";

export type Trava = {
  id: "a" | "b" | "c" | "d" | "meta";
  regra: string;
  status: StatusTrava;
  detalhe: string;
};

export type TravasCfo = {
  gastoTotal: number | null;
  gastoGoogle: number | null;
  gastoMeta: number | null;
  teto: number;
  tetoMeta: number;
  statusGeral: StatusTrava;
  travas: Trava[];
};

export function avaliarTravas(input: {
  gastoGoogle: number | null;
  gastoMeta: number | null;
  beginCheckout: number | null;
  vendas: number | null;
}): TravasCfo {
  const { gastoGoogle, gastoMeta, beginCheckout, vendas } = input;
  // Gasto somado só existe quando as duas plataformas foram lidas.
  const gastoTotal = gastoGoogle !== null && gastoMeta !== null ? gastoGoogle + gastoMeta : null;
  const base = { gastoTotal, gastoGoogle, gastoMeta, teto: METAS.tetoAds, tetoMeta: METAS.tetoMeta };

  if (gastoTotal === null) {
    const aguardando = (id: Trava["id"], regra: string): Trava => ({
      id,
      regra,
      status: "aguardando",
      detalhe: "Aguardando dados de Ads",
    });
    return {
      ...base,
      statusGeral: "aguardando",
      travas: [
        aguardando("a", "R$ 45 somados gastos sem nenhum início de checkout"),
        aguardando("b", "R$ 75 somados gastos sem nenhuma venda"),
        aguardando("c", "Depois de R$ 100 gastos, custo por venda acima de R$ 35"),
        aguardando("d", "Teto de R$ 165 somando Google e Meta"),
        aguardando("meta", "Meta Ads no máximo R$ 30 dentro do teto"),
      ],
    };
  }

  const travas: Trava[] = [];

  if (beginCheckout === null) {
    travas.push({ id: "a", regra: "R$ 45 somados gastos sem nenhum início de checkout", status: "aguardando", detalhe: "Inícios de checkout ainda sem dado" });
  } else if (gastoTotal >= 45 && beginCheckout === 0) {
    travas.push({ id: "a", regra: "R$ 45 somados gastos sem nenhum início de checkout", status: "alerta", detalhe: "Trava atingida: pausar a mídia paga" });
  } else {
    travas.push({ id: "a", regra: "R$ 45 somados gastos sem nenhum início de checkout", status: "ok", detalhe: gastoTotal < 45 ? "Abaixo de R$ 45 gastos" : `${beginCheckout} início(s) de checkout` });
  }

  if (vendas === null) {
    travas.push({ id: "b", regra: "R$ 75 somados gastos sem nenhuma venda", status: "aguardando", detalhe: "Vendas ainda sem dado" });
  } else if (gastoTotal >= 75 && vendas === 0) {
    travas.push({ id: "b", regra: "R$ 75 somados gastos sem nenhuma venda", status: "alerta", detalhe: "Trava atingida: pausar a mídia paga" });
  } else {
    travas.push({ id: "b", regra: "R$ 75 somados gastos sem nenhuma venda", status: "ok", detalhe: gastoTotal < 75 ? "Abaixo de R$ 75 gastos" : `${vendas} venda(s)` });
  }

  if (gastoTotal <= 100) {
    travas.push({ id: "c", regra: "Depois de R$ 100 gastos, custo por venda acima de R$ 35", status: "ok", detalhe: "Ainda não passou de R$ 100 gastos" });
  } else if (vendas === null) {
    travas.push({ id: "c", regra: "Depois de R$ 100 gastos, custo por venda acima de R$ 35", status: "aguardando", detalhe: "Vendas ainda sem dado" });
  } else if (vendas === 0) {
    travas.push({ id: "c", regra: "Depois de R$ 100 gastos, custo por venda acima de R$ 35", status: "alerta", detalhe: "Nenhuma venda depois de R$ 100 gastos" });
  } else {
    const cpa = gastoTotal / vendas;
    travas.push({
      id: "c",
      regra: "Depois de R$ 100 gastos, custo por venda acima de R$ 35",
      status: cpa > 35 ? "alerta" : "ok",
      detalhe: `Custo por venda: R$ ${cpa.toFixed(2).replace(".", ",")}`,
    });
  }

  travas.push({
    id: "d",
    regra: "Teto de R$ 165 somando Google e Meta",
    status: gastoTotal >= 165 ? "alerta" : gastoTotal >= 0.8 * 165 ? "atencao" : "ok",
    detalhe: `Gasto somado: R$ ${gastoTotal.toFixed(2).replace(".", ",")} de R$ 165`,
  });

  if (gastoMeta === null) {
    travas.push({ id: "meta", regra: "Meta Ads no máximo R$ 30 dentro do teto", status: "aguardando", detalhe: "Aguardando dados de Ads" });
  } else {
    travas.push({
      id: "meta",
      regra: "Meta Ads no máximo R$ 30 dentro do teto",
      status: gastoMeta > 30 ? "alerta" : "ok",
      detalhe: `Meta Ads: R$ ${gastoMeta.toFixed(2).replace(".", ",")} de R$ 30`,
    });
  }

  const statusGeral: StatusTrava = travas.some((t) => t.status === "alerta")
    ? "alerta"
    : travas.some((t) => t.status === "atencao")
      ? "atencao"
      : travas.some((t) => t.status === "aguardando")
        ? "aguardando"
        : "ok";
  return { ...base, statusGeral, travas };
}

// ---------------------------------------------------------------- resposta

export type StatusIntegracao = "ao-vivo" | "snapshot" | "aguardando" | "erro";

export type PainelKpis = {
  geradoEm: string;
  geradoEmBrt: string;
  fuso: string;
  metas: {
    prazo: string;
    diasRestantes: number;
    vendas: number | null;
    vendasFonte: Fonte;
    piso: { assinatura: number; semAds: number; comAdsMin: number; comAdsMax: number; tetoAds: number };
    metaLancamento: number;
  };
  funil: EtapaFunil[];
  cfo: TravasCfo;
  cargos: {
    chave: string;
    numero: number;
    nome: string;
    leads: number | null;
    cliquesCheckout: number | null;
    vendas: number | null;
  }[];
  leads: {
    disponivel: boolean;
    fonte: string;
    total: number | null;
    porDia: { dia: string; n: number }[];
    porOrigem: { origem: string; n: number }[];
    porSlug: { slug: string; n: number }[];
    home: number | null;
    utm: { disponivel: false; motivo: string };
    gclid: { disponivel: false; motivo: string };
  };
  afiliados: {
    atualizadoEmBrt: string | null;
    fonte: string;
    convitesOriginais: number | null;
    convitesOriginaisData: string;
    convitesNovos: number | null;
    convitesNovosData: string;
    convitesEnviados: number | null;
    respostas: number | null;
    bounces: number | null;
    vendas: number | null;
  };
  snapshots: { hotmart: string | null; ads: string | null; ga4: string | null };
  integracoes: { nome: string; status: StatusIntegracao; detalhe: string }[];
};

export function montarPainel(input: {
  agora: Date;
  leads: LeadsAgregados | null;
  snapshot: PainelSnapshot;
}): PainelKpis {
  const { agora, leads, snapshot } = input;
  const vendas = snapshot.hotmart.vendasLiquidas;
  const funil = montarFunil({
    visitas: snapshot.ga4.visitasPaginasCargo,
    leads: leads ? leads.total : null,
    checkout: snapshot.ga4.beginCheckout,
    vendas,
    leadsFonteTexto: leads ? "Neon Postgres · ao vivo" : "Neon Postgres · leitura indisponível agora",
    snapshotFonte: {
      ga4: `${snapshot.ga4.fonte} · ${formatarBrt(snapshot.ga4.atualizadoEm) ?? "sem data"}`,
      hotmart: `${snapshot.hotmart.fonte} · ${formatarBrt(snapshot.hotmart.atualizadoEm) ?? "sem data"}`,
    },
  });
  const cfo = avaliarTravas({
    gastoGoogle: snapshot.ads.gastoGoogle,
    gastoMeta: snapshot.ads.gastoMeta,
    beginCheckout: snapshot.ga4.beginCheckout,
    vendas,
  });
  const af = snapshot.afiliados;
  const convites =
    af.convitesOriginais !== null && af.convitesNovos !== null ? af.convitesOriginais + af.convitesNovos : null;

  const integracoes: PainelKpis["integracoes"] = [
    {
      nome: "Neon Postgres (leads da amostra)",
      status: leads ? "ao-vivo" : "erro",
      detalhe: leads ? "Ao vivo pelo servidor, só contagens agregadas" : "Leitura do banco falhou nesta consulta",
    },
    {
      nome: "Cliques de checkout do site (/api/track)",
      status: "aguardando",
      detalhe: "O site só registra o clique no log do servidor; não grava no banco",
    },
    {
      nome: "Hotmart (vendas)",
      status: vendas === null ? "aguardando" : "snapshot",
      detalhe:
        vendas === null
          ? "Aguardando credencial/sync"
          : `Snapshot de ${formatarBrt(snapshot.hotmart.atualizadoEm) ?? "sem data"} BRT · sem credencial no servidor`,
    },
    {
      nome: "Google Analytics 4 (visitas e begin_checkout)",
      status: snapshot.ga4.visitasPaginasCargo === null && snapshot.ga4.beginCheckout === null ? "aguardando" : "snapshot",
      detalhe:
        snapshot.ga4.visitasPaginasCargo === null && snapshot.ga4.beginCheckout === null
          ? "Aguardando credencial/sync"
          : `Snapshot de ${formatarBrt(snapshot.ga4.atualizadoEm) ?? "sem data"} BRT`,
    },
    {
      nome: "Google Ads 895-132-7046 e Meta Ads (gasto)",
      status: cfo.gastoTotal === null ? "aguardando" : "snapshot",
      detalhe: cfo.gastoTotal === null ? "Aguardando credencial/sync" : `Snapshot de ${formatarBrt(snapshot.ads.atualizadoEm) ?? "sem data"} BRT`,
    },
    {
      nome: "Afiliados (convites e respostas)",
      status: "snapshot",
      detalhe: `Snapshot de ${formatarBrt(af.atualizadoEm) ?? "sem data"} BRT · ${af.fonte}`,
    },
  ];

  return {
    geradoEm: agora.toISOString(),
    geradoEmBrt: formatarBrt(agora) ?? "",
    fuso: FUSO,
    metas: {
      prazo: PRAZO_METAS,
      diasRestantes: diasRestantes(agora),
      vendas,
      vendasFonte: vendas === null ? "aguardando" : "snapshot",
      piso: {
        assinatura: METAS.assinatura,
        semAds: METAS.pisoSemAds,
        comAdsMin: METAS.pisoComAdsMin,
        comAdsMax: METAS.pisoComAdsMax,
        tetoAds: METAS.tetoAds,
      },
      metaLancamento: METAS.metaLancamento,
    },
    funil,
    cfo,
    cargos: CARGOS_PAINEL.map((c) => ({
      chave: c.chave,
      numero: c.numero,
      nome: c.nome,
      leads: leads ? leads.porCargo[c.chave] : null,
      cliquesCheckout: null,
      vendas: snapshot.hotmart.porCargo[c.chave],
    })),
    leads: {
      disponivel: leads !== null,
      fonte: "Neon Postgres · tabela edital_leads",
      total: leads ? leads.total : null,
      porDia: leads ? leads.porDia : [],
      porOrigem: leads ? leads.porOrigem : [],
      porSlug: leads ? leads.porSlug : [],
      home: leads ? leads.porCargo.home : null,
      utm: { disponivel: false, motivo: "O cadastro da amostra não grava UTM (só e-mail, cargo e origem da página)" },
      gclid: { disponivel: false, motivo: "O cadastro da amostra não grava gclid" },
    },
    afiliados: {
      atualizadoEmBrt: formatarBrt(af.atualizadoEm),
      fonte: af.fonte,
      convitesOriginais: af.convitesOriginais,
      convitesOriginaisData: af.convitesOriginaisData,
      convitesNovos: af.convitesNovos,
      convitesNovosData: af.convitesNovosData,
      convitesEnviados: convites,
      respostas: af.respostas,
      bounces: af.bounces,
      vendas: snapshot.hotmart.vendasAfiliados,
    },
    snapshots: {
      hotmart: formatarBrt(snapshot.hotmart.atualizadoEm),
      ads: formatarBrt(snapshot.ads.atualizadoEm),
      ga4: formatarBrt(snapshot.ga4.atualizadoEm),
    },
    integracoes,
  };
}

/** Procura padrões de e-mail no JSON serializado. Usado nos testes. */
export function contemEmail(texto: string): boolean {
  return /[^\s"@]+@[^\s"@]+\.[^\s"@]+/.test(texto);
}
