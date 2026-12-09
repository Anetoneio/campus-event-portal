import { describe, expect, it } from "vitest";
import { querySchema } from "../../src/lib/validation/query";

describe("querySchema (VAL-02)", () => {
  it("accepts valid input with defaults", () => {
    const out = querySchema.parse({});
    expect(out.q).toBe("");
    expect(out.category).toBeUndefined();
    expect(out.page).toBe(1);
  });

  it("coerces page from a string", () => {
    const out = querySchema.parse({ q: "ai", category: "TECH", page: "2" });
    expect(out.q).toBe("ai");
    expect(out.category).toBe("TECH");
    expect(out.page).toBe(2);
  });

  it("rejects q longer than 100 chars (VAL-02)", () => {
    expect(() =>
      querySchema.parse({ q: "x".repeat(101) })
    ).toThrow();
    expect(() => querySchema.parse({ q: "x".repeat(100) })).not.toThrow();
  });

  it("rejects page below 1", () => {
    expect(() => querySchema.parse({ page: 0 })).toThrow();
    expect(() => querySchema.parse({ page: -3 })).toThrow();
  });

  it("rejects an unknown category", () => {
    expect(() => querySchema.parse({ category: "NOT_A_CATEGORY" })).toThrow();
  });

  it("trims and accepts all valid categories", () => {
    for (const cat of ["TECH", "CULTURAL", "SPORTS", "WORKSHOP", "CAREER"]) {
      const out = querySchema.parse({ category: cat });
      expect(out.category).toBe(cat);
    }
  });
});
