import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { isAdminEmail, parseAdminEmails } from "./admin-emails.ts";

describe("ADMIN_EMAILS", () => {
  it("separa por vírgula, remove espaços e ignora maiúsculas", () => {
    assert.deepEqual(parseAdminEmails("  A@Example.com , b@example.com ,,"), ["a@example.com", "b@example.com"]);
    assert.equal(isAdminEmail("  a@EXAMPLE.com ", "A@example.com, b@example.com"), true);
    assert.equal(isAdminEmail("B@example.com", "a@example.com,b@example.com"), true);
  });

  it("recusa quem está fora da lista", () => {
    assert.equal(isAdminEmail("outro@example.com", "a@example.com"), false);
    assert.equal(isAdminEmail("a@example.com.evil", "a@example.com"), false);
  });

  it("falha fechada com lista vazia, ausente ou e-mail vazio", () => {
    assert.equal(isAdminEmail("a@example.com", undefined), false);
    assert.equal(isAdminEmail("a@example.com", ""), false);
    assert.equal(isAdminEmail("a@example.com", " , ,"), false);
    assert.equal(isAdminEmail("", "a@example.com"), false);
    assert.equal(isAdminEmail(null, "a@example.com"), false);
    assert.equal(isAdminEmail(undefined, "a@example.com"), false);
  });
});
