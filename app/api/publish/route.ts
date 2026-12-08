import { NextRequest, NextResponse } from "next/server";
import { getDb, ensureSchema } from "@/lib/db";

export async function POST(req: NextRequest) {
  const auth = req.headers.get("authorization");
  const expected = process.env.AGENT_TOKEN;
  if (!expected || auth !== `Bearer ${expected}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid json" }, { status: 400 });
  }

  const { slug, title, description, edital, banca, hotmart_url, price_label } = body;
  if (!slug || !title || !hotmart_url) {
    return NextResponse.json({ error: "slug, title e hotmart_url são obrigatórios" }, { status: 400 });
  }

  await ensureSchema();
  const sql = getDb();

  await sql`
    INSERT INTO apostilas (slug, title, description, edital, banca, hotmart_url, price_label, updated_at)
    VALUES (${slug}, ${title}, ${description ?? null}, ${edital ?? null}, ${banca ?? null}, ${hotmart_url}, ${price_label ?? null}, NOW())
    ON CONFLICT (slug) DO UPDATE SET
      title = EXCLUDED.title,
      description = EXCLUDED.description,
      edital = EXCLUDED.edital,
      banca = EXCLUDED.banca,
      hotmart_url = EXCLUDED.hotmart_url,
      price_label = EXCLUDED.price_label,
      updated_at = NOW()
  `;

  return NextResponse.json({ ok: true, slug });
}
