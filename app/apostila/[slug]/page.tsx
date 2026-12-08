import { getDb } from "@/lib/db";
import { notFound } from "next/navigation";
import Link from "next/link";

export const dynamic = "force-dynamic";

async function getApostila(slug: string) {
  const sql = getDb();
  const rows = await sql`SELECT * FROM apostilas WHERE slug = ${slug} LIMIT 1`;
  return rows[0];
}

export default async function ApostilaPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const apostila = await getApostila(slug);
  if (!apostila) notFound();

  return (
    <main className="max-w-2xl mx-auto px-6 py-16">
      <Link href="/" className="text-sm underline mb-8 inline-block">← todas as apostilas</Link>

      <h1 className="text-4xl font-bold leading-tight">{apostila.title}</h1>
      <div className="h-1 w-12 bg-[#C1121F] mt-4" />

      {apostila.edital && (
        <p className="mt-6 text-neutral-600">
          {apostila.edital}
          {apostila.banca && ` · ${apostila.banca}`}
        </p>
      )}

      {apostila.description && <p className="mt-6 text-lg leading-relaxed">{apostila.description}</p>}

      <a
        href={apostila.hotmart_url}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-block mt-10 bg-[#0A0A0A] text-[#F5F2EB] px-8 py-4 font-bold text-sm tracking-wide hover:bg-[#C1121F] transition-colors"
      >
        COMPRAR NO HOTMART
      </a>
    </main>
  );
}
