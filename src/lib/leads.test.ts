import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { handleLead, validateLeadPayload, type LeadInput, type LeadStore } from "./leads.ts";

function memoria(): LeadStore & { rows: LeadInput[] } {
  const rows: LeadInput[] = [];
  return {
    rows,
    async insert(lead) {
      if (rows.some((r) => r.email === lead.email && r.slug === lead.slug)) return false;
      rows.push(lead);
      return true;
    },
  };
}

const slugsAnpd = [
  "anpd-dados-e-regulacao",
  "anpd-direito",
  "anpd-qualquer-formacao",
  "anpd-tecnologia-da-informacao",
];

describe("validação do opt-in", () => {
  it("aceita e-mail válido com consentimento para todos os 4 slugs da ANPD", () => {
    for (const slug of slugsAnpd) {
      const r = validateLeadPayload({ email: "  Pessoa@Exemplo.COM ", consent: true, slug });
      assert.ok(r.ok && !r.spam, slug);
      if (r.ok && !r.spam) {
        assert.equal(r.value.email, "pessoa@exemplo.com");
        assert.equal(r.value.slug, slug);
      }
    }
  });
  it("recusa e-mail inválido", () => {
    for (const email of ["", "abc", "a@b", "a b@c.com", "a@@b.com"]) {
      assert.equal(validateLeadPayload({ email, consent: true, slug: "anpd-direito" }).ok, false, email);
    }
  });
  it("recusa e-mail longo demais", () => {
    const email = "a".repeat(250) + "@exemplo.com";
    assert.equal(validateLeadPayload({ email, consent: true, slug: "anpd-direito" }).ok, false);
  });
  it("consentimento é opcional: sem ele a amostra é liberada e nada é gravado", async () => {
    for (const consent of [undefined, false, "true", 1]) {
      const v = validateLeadPayload({ email: "a@exemplo.com", consent, slug: "anpd-direito" });
      assert.equal(v.ok, true);
      assert.equal(v.ok && !v.spam && v.value.consent, false);
    }
    const store = memoria();
    const r = await handleLead({ slug: "anpd-direito" }, store);
    assert.equal(r.status, 200);
    assert.equal(r.body.ok, true);
    assert.ok(r.body.sampleUrl);
    assert.equal(store.rows.length, 0);
    const r2 = await handleLead({ email: "a@exemplo.com", consent: false, slug: "anpd-direito" }, store);
    assert.equal(r2.body.ok, true);
    assert.equal(store.rows.length, 0);
    const r3 = await handleLead({ email: "invalido", consent: false, slug: "anpd-direito" }, store);
    assert.equal(r3.status, 400);
  });
  it("recusa slug inexistente", () => {
    assert.equal(validateLeadPayload({ email: "a@exemplo.com", consent: true, slug: "outro" }).ok, false);
  });
  it("marca honeypot preenchido como spam", () => {
    const r = validateLeadPayload({
      email: "a@exemplo.com",
      consent: true,
      slug: "anpd-direito",
      website: "http://spam",
    });
    assert.ok(r.ok && r.spam);
  });
  it("recusa corpo que não é objeto", () => {
    for (const body of [null, "x", 1, []]) assert.equal(validateLeadPayload(body).ok, false);
  });
});

describe("handler do opt-in", () => {
  it("cadastra, responde já cadastrado na repetição e não duplica", async () => {
    const store = memoria();
    const a = await handleLead({ email: "a@exemplo.com", consent: true, slug: "anpd-direito" }, store);
    const b = await handleLead({ email: "A@exemplo.com", consent: true, slug: "anpd-direito" }, store);
    assert.equal(a.status, 201);
    assert.equal(b.status, 200);
    assert.match(b.body.message, /já está cadastrado/);
    assert.equal(store.rows.length, 1);
  });
  it("não grava quando o honeypot vem preenchido", async () => {
    const store = memoria();
    const r = await handleLead({ email: "a@exemplo.com", consent: true, slug: "anpd-direito", website: "x" }, store);
    assert.equal(r.status, 200);
    assert.equal(store.rows.length, 0);
  });
  it("responde 400 em erro de validação", async () => {
    const r = await handleLead({ email: "x", consent: true, slug: "anpd-direito" }, memoria());
    assert.equal(r.status, 400);
  });
  it("responde 503 se o banco falhar (por exemplo, migration ainda não aplicada)", async () => {
    const r = await handleLead(
      { email: "a@exemplo.com", consent: true, slug: "anpd-direito" },
      {
        async insert() {
          throw new Error("relation does not exist");
        },
      },
    );
    assert.equal(r.status, 503);
  });
});
