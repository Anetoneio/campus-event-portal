import { describe, expect, it } from "vitest";
import { loginSchema, registerSchema } from "../../src/lib/validation/auth";

function validRegister() {
  return { name: "Ada Lovelace", email: "Ada@Example.COM", password: "Abc12345" };
}

describe("registerSchema", () => {
  it("accepts valid input and lowercases the email", () => {
    const out = registerSchema.parse(validRegister());
    expect(out.name).toBe("Ada Lovelace");
    expect(out.email).toBe("ada@example.com");
    expect(out.password).toBe("Abc12345");
  });

  it("rejects names outside 2-60 chars", () => {
    expect(() =>
      registerSchema.parse({ ...validRegister(), name: "X" })
    ).toThrow();
    expect(() =>
      registerSchema.parse({ ...validRegister(), name: "x".repeat(61) })
    ).toThrow();
  });

  it("rejects invalid emails", () => {
    expect(() =>
      registerSchema.parse({ ...validRegister(), email: "not-an-email" })
    ).toThrow();
  });

  it("enforces the password rules (8-72 chars, letter + number)", () => {
    const base = { ...validRegister() };
    expect(() => registerSchema.parse({ ...base, password: "short1" })).toThrow(); // < 8
    expect(() => registerSchema.parse({ ...base, password: "ABCDEFGH" })).toThrow(); // no digit
    expect(() => registerSchema.parse({ ...base, password: "12345678" })).toThrow(); // no letter
    expect(() => registerSchema.parse({ ...base, password: "Abc12345" })).not.toThrow();
  });

  it("strips a role sent by the client (always STUDENT)", () => {
    const out = registerSchema.parse({ ...validRegister(), role: "ORGANISER" });
    expect((out as Record<string, unknown>).role).toBeUndefined();
  });
});

describe("loginSchema", () => {
  it("accepts email and password", () => {
    const out = loginSchema.parse({ email: "Ada@Example.COM", password: "secret" });
    expect(out.email).toBe("ada@example.com");
    expect(out.password).toBe("secret");
  });

  it("rejects invalid email and empty password", () => {
    expect(() => loginSchema.parse({ email: "nope", password: "secret" })).toThrow();
    expect(() => loginSchema.parse({ email: "a@b.com", password: "" })).toThrow();
  });
});
