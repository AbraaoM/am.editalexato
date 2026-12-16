import { getSql, type Sql } from "@/lib/db";
import { validatePublish, type NormalizedApostila } from "@/lib/publish";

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
