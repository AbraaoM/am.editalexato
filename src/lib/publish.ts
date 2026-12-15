export const PUBLISH_AREAS = [
  "policia",
  "tribunais",
  "educacao",
  "administrativo",
  "guardas",
] as const;

export type PublishArea = (typeof PUBLISH_AREAS)[number];

export type NormalizedApostila = {
  slug: string;
  title: string;
  cargo: string;
  orgao: string;
  edital: string;
  banca: string;
  area: PublishArea;
  price: string;
  questions: number;
  chapters: number;
  simulations: number;
  summary: string;
  items: string[];
  hotmartUrl: string;
};

export type PublishCheck =
  | { ok: true; value: NormalizedApostila }
  | { ok: false; error: string };

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function text(input: Record<string, unknown>, key: string, max: number): string | null {
  const value = input[key];
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > max) return null;
  return trimmed;
}

function count(input: Record<string, unknown>, key: string, max: number): number | null {
  const value = input[key];
  const n = typeof value === "number" ? value : typeof value === "string" ? Number(value) : NaN;
  if (!Number.isInteger(n) || n < 0 || n > max) return null;
  return n;
}

function price(value: unknown): string | null {
  if (typeof value === "number" && Number.isFinite(value) && value > 0 && value < 100000) {
    return `R$ ${Math.round(value)}`;
  }
  if (typeof value !== "string") return null;
  const digits = value.replace(/\D/g, "");
  if (!digits) return null;
  const amount = Number(digits);
  if (!Number.isFinite(amount) || amount <= 0 || amount >= 100000) return null;
  return `R$ ${amount}`;
}

export function validatePublish(input: unknown): PublishCheck {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return { ok: false, error: "O corpo precisa ser um objeto." };
  }
  const raw = input as Record<string, unknown>;
  const slug = text(raw, "slug", 80);
  if (!slug || !SLUG.test(slug)) {
    return { ok: false, error: "slug inválido. Use minúsculas e hífens, ex.: jandira-auxiliar-administrativo." };
  }
  const title = text(raw, "title", 120);
  const cargo = text(raw, "cargo", 120);
  const orgao = text(raw, "orgao", 120);
  const edital = text(raw, "edital", 80);
  const banca = text(raw, "banca", 80);
  const summary = text(raw, "summary", 600);
  if (!title || !cargo || !orgao || !edital || !banca || !summary) {
    return { ok: false, error: "Preencha título, cargo, órgão, edital, banca e resumo." };
  }
  const area = text(raw, "area", 40);
  if (!area || !PUBLISH_AREAS.includes(area as PublishArea)) {
    return { ok: false, error: `area inválida. Use: ${PUBLISH_AREAS.join(", ")}.` };
  }
  const amount = price(raw.price);
  if (!amount) return { ok: false, error: "Preço inválido. Ex.: 47 ou \"R$ 47\"." };
  const questions = count(raw, "questions", 5000);
  const chapters = count(raw, "chapters", 200);
  const simulations = count(raw, "simulations", 50);
  if (questions === null || chapters === null || simulations === null) {
    return { ok: false, error: "questions, chapters e simulations precisam ser inteiros." };
  }
  if (!Array.isArray(raw.items) || raw.items.length < 1 || raw.items.length > 40) {
    return { ok: false, error: "items precisa ser uma lista de 1 a 40 tópicos." };
  }
  const items: string[] = [];
  for (const item of raw.items) {
    if (typeof item !== "string" || !item.trim() || item.trim().length > 180) {
      return { ok: false, error: "Cada item precisa ser um texto curto." };
    }
    items.push(item.trim());
  }
  const hotmartUrl = text(raw, "hotmartUrl", 400);
  if (!hotmartUrl) return { ok: false, error: "hotmartUrl é obrigatório." };
  try {
    const url = new URL(hotmartUrl);
    if (url.protocol !== "https:") throw new Error("protocol");
  } catch {
    return { ok: false, error: "hotmartUrl precisa ser um link https." };
  }
  return {
    ok: true,
    value: {
      slug,
      title,
      cargo,
      orgao,
      edital,
      banca,
      area: area as PublishArea,
      price: amount,
      questions,
      chapters,
      simulations,
      summary,
      items,
      hotmartUrl,
    },
  };
}
