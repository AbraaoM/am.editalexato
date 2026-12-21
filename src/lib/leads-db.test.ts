import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { PGlite } from "@electric-sql/pglite";

// Aplica a migration nova num Postgres embutido em memória (não toca nenhum banco externo).
describe("migration 0003_edital_leads", () => {
  it("é aditiva, idempotente e o upsert por (email, slug) não duplica", async () => {
    const pg = new PGlite();
    const sql = readFileSync(new URL("../../migrations/0003_edital_leads.sql", import.meta.url), "utf8");
    await pg.exec(sql);
    await pg.exec(sql);
    const ins = `insert into edital_leads (email, slug, consent_accepted) values ($1, $2, true)
      on conflict (email, slug) do nothing returning id`;
    const a = await pg.query(ins, ["a@exemplo.com", "jandira-auxiliar-administrativo"]);
    const b = await pg.query(ins, ["a@exemplo.com", "jandira-auxiliar-administrativo"]);
    assert.equal(a.rows.length, 1);
    assert.equal(b.rows.length, 0);
    await assert.rejects(
      pg.query("insert into edital_leads (email, slug, consent_accepted) values ('b@exemplo.com', 'x', false)"),
    );
    const cols = await pg.query<{ column_name: string }>(
      "select column_name from information_schema.columns where table_name = 'edital_leads' order by column_name",
    );
    assert.deepEqual(
      cols.rows.map((c) => c.column_name),
      ["consent_accepted", "consent_at", "created_at", "email", "id", "slug", "source"],
    );
  });
});
