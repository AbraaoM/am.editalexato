import { getSql } from "@/lib/db";
import type { LeadStore } from "@/lib/leads";

/** Grava no Postgres (Neon) ou no PGLite local. Idempotente pelo índice único (email, slug). */
export const sqlLeadStore: LeadStore = {
  async insert(lead) {
    const sql = await getSql();
    const rows = await sql<{ id: string }>`
      insert into edital_leads (email, slug, consent_accepted, consent_at, source)
      values (${lead.email}, ${lead.slug}, true, now(), ${lead.source})
      on conflict (email, slug) do nothing
      returning id
    `;
    return rows.length > 0;
  },
};
