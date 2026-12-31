import { getSql } from "@/lib/db";
import type { TrackRecord } from "@/lib/track-event";

/** Grava o clique em "Comprar" em checkout_clicks. Sem dados pessoais. */
export async function saveCheckoutClick(record: TrackRecord): Promise<void> {
  const sql = await getSql();
  const u = record.utms;
  await sql`
    insert into checkout_clicks
      (cargo, path, posicao, utm_source, utm_medium, utm_campaign, utm_content, utm_term, referrer)
    values (
      ${record.cargo},
      ${record.path || null},
      ${record.posicao ?? null},
      ${u.utm_source ?? null},
      ${u.utm_medium ?? null},
      ${u.utm_campaign ?? null},
      ${u.utm_content ?? null},
      ${u.utm_term ?? null},
      ${record.referrer || null}
    )
  `;
}
