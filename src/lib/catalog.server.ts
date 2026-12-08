import { APOSTILAS, type Apostila } from "@/data/catalog";
import { getSql, type Sql } from "@/lib/db";
import { validatePublish, type NormalizedApostila } from "@/lib/publish";

type Row = {
  slug: string;
  title: string;
  cargo: string;
  orgao: string;
  edital: string;
  banca: string;
  area: Apostila["area"];
  price: string;
  questions: number;
  chapters: number;
  simulations: number;
  summary: string;
  items: unknown;
  hotmart_url: string;
};

function asItems(value: unknown): string[] {
  if (Array.isArray(value)) return value.map((item) => String(item));
  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value) as unknown;
      if (Array.isArray(parsed)) return parsed.map((item) => String(item));
    } catch {
      return [];
    }
  }
  return [];
}

function toApostila(row: Row): Apostila {
  return {
    slug: row.slug,
    title: row.title,
    cargo: row.cargo,
    orgao: row.orgao,
    edital: row.edital,
    banca: row.banca,
    area: row.area,
    price: row.price,
    questions: Number(row.questions),
    chapters: Number(row.chapters),
    simulations: Number(row.simulations),
    summary: row.summary,
    items: asItems(row.items),
    hotmartUrl: row.hotmart_url,
  };
}

async function upsert(sql: Sql, value: NormalizedApostila, publishedBy: string | null, source: string) {
  await sql`
    insert into apostilas (
      slug, title, cargo, orgao, edital, banca, area, price,
      questions, chapters, simulations, summary, items, hotmart_url,
      published_by, source, updated_at
    ) values (
      ${value.slug}, ${value.title}, ${value.cargo}, ${value.orgao}, ${value.edital},
      ${value.banca}, ${value.area}, ${value.price}, ${value.questions}, ${value.chapters},
      ${value.simulations}, ${value.summary}, ${JSON.stringify(value.items)}::jsonb,
      ${value.hotmartUrl}, ${publishedBy}, ${source}, now()
    )
    on conflict (slug) do update set
      title = excluded.title,
      cargo = excluded.cargo,
      orgao = excluded.orgao,
      edital = excluded.edital,
      banca = excluded.banca,
      area = excluded.area,
      price = excluded.price,
      questions = excluded.questions,
      chapters = excluded.chapters,
      simulations = excluded.simulations,
      summary = excluded.summary,
      items = excluded.items,
      hotmart_url = excluded.hotmart_url,
      published_by = excluded.published_by,
      source = excluded.source,
      updated_at = now()
  `;
}

async function ensureSeed(sql: Sql) {
  const rows = await sql<{ n: number }>`select count(*)::int as n from apostilas`;
  if (Number(rows[0]?.n ?? 0) > 0) return;
  for (const item of APOSTILAS) {
    const checked = validatePublish(item);
    if (checked.ok) await upsert(sql, checked.value, null, "seed");
  }
}

export async function listStored(): Promise<Apostila[]> {
  const sql = await getSql();
  await ensureSeed(sql);
  const rows = await sql<Row>`select * from apostilas order by updated_at desc, title asc`;
  return rows.map(toApostila);
}

export async function getStored(slug: string): Promise<Apostila | null> {
  const sql = await getSql();
  await ensureSeed(sql);
  const rows = await sql<Row>`select * from apostilas where slug = ${slug} limit 1`;
  return rows[0] ? toApostila(rows[0]) : null;
}

export async function saveApostila(
  input: unknown,
  meta: { publishedBy: string | null; source: "agent" | "interno" },
): Promise<{ ok: true; slug: string } | { ok: false; error: string }> {
  const checked = validatePublish(input);
  if (!checked.ok) return checked;
  const sql = await getSql();
  await upsert(sql, checked.value, meta.publishedBy, meta.source);
  return { ok: true, slug: checked.value.slug };
}
