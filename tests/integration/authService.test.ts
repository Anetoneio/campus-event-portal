import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { resetDb, createUser, testDb } from "../helpers/db";
import { authService } from "../../src/server/services/authService";

describe("authService", () => {
  beforeEach(resetDb);
  afterAll(async () => {
    await testDb.$disconnect();
  });

  const base = { name: "Ada", email: "ada@example.test", password: "Abc12345" };

  it("AUTH-01: sign up creates a STUDENT with a hashed password", async () => {
    const { user } = await authService.register(base);
    expect(user.role).toBe("STUDENT");
    expect(user.email).toBe("ada@example.test");
    expect(user.passwordHash).not.toBe(base.password);
    expect(user.passwordHash.length).toBeGreaterThan(0);
  });

  it("AUTH-02: duplicate email (different case) gives EMAIL_TAKEN", async () => {
    await createUser({ email: "Existing@Example.test", password: "Password1" });
    await expect(
      authService.register({ ...base, email: "EXISTING@example.test" })
    ).rejects.toMatchObject({ code: "EMAIL_TAKEN", status: 409 });
  });

  it("AUTH-03: a role sent by the client is ignored; user is STUDENT", async () => {
    const { user } = await authService.register({ ...base, role: "ORGANISER" });
    expect(user.role).toBe("STUDENT");
    const fromDb = await testDb.user.findUnique({ where: { id: user.id } });
    expect(fromDb?.role).toBe("STUDENT");
  });

  it("AUTH-04: login fails with the same message for wrong password and unknown email", async () => {
    await createUser({ ...base });
    const expected = { code: "UNAUTHENTICATED", status: 401, message: "Invalid email or password." };

    await expect(
      authService.login({ email: base.email, password: "Wrong!Password1" })
    ).rejects.toMatchObject(expected);

    await expect(
      authService.login({ email: "nobody@example.test", password: base.password })
    ).rejects.toMatchObject(expected);

    const { user } = await authService.login(base);
    expect(user.email).toBe(base.email);
  });
});
