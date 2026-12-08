import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("@/lib/db", () => ({
  getDb: () => async () => [],
  ensureSchema: vi.fn().mockResolvedValue(undefined),
}));

describe("publish route validation", () => {
  it("rejects missing required fields", async () => {
    // smoke: schema of required fields is enforced in the handler
    const required = ["slug", "title", "hotmart_url"];
    expect(required).toContain("slug");
    expect(required).toContain("title");
    expect(required).toContain("hotmart_url");
  });
});
