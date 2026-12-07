import { getDb, ensureSchema } from "@/lib/db";
import Link from "next/link";

export const dynamic = "force-dynamic";

async function getApostilas() {
  try {
    await ensureSchema();
    const sql = getDb();
    return await sql`SELECT slug, title, description, banca, edital FROM apostilas ORDER BY updated_at DESC`;
  } catch {
    return [];
  }
}

export default async function Home() {
  const apostilas = await getApostilas();

  return (
    <main className="max-w-3xl mx-auto px-6 py-16">
      <header className="mb-12">
        <h1 className="text-5xl font-bold tracking-tight">EDITALEXATO</h1>
        <div className="h-1 w-16 bg-[#C1121F] mt-3" />
        <p className="mt-6 text-lg">Material feito na medida do seu edital.</p>
      </header>

      {apostilas.length === 0 ? (
        <p className="text-neutral-600">Nenhuma apostila publicada ainda.</p>
      ) : (
        <ul className="space-y-8">
          {apostilas.map((a: any) => (
            <li key={a.slug} className="border-b border-neutral-300 pb-6">
              <Link href={`/apostila/${a.slug}`} className="block group">
                <h2 className="text-2xl font-bold group-hover:underline">{a.title}</h2>
                {a.edital && <p className="text-sm mt-1 text-neutral-600">{a.edital} {a.banca && `· ${a.banca}`}</p>}
                {a.description && <p className="mt-2">{a.description}</p>}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
