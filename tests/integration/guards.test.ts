import { describe, expect, it } from "vitest";
import { SignJWT } from "jose";
import { requireRole, requireUser } from "../../src/lib/auth/guards";

function requestWithCookie(token?: string): Request {
  return new Request("http://localhost/api/auth/me", {
    headers: token ? { cookie: `session=${token}` } : {},
  });
}

describe("auth guards", () => {
  it("ACC-01 (direct): requireUser rejects a missing session with 401", async () => {
    await expect(
      requireUser(requestWithCookie())
    ).rejects.toMatchObject({ code: "UNAUTHENTICATED", status: 401 });
  });

  it("ACC-06: a tampered cookie is rejected with 401", async () => {
    await expect(
      requireUser(requestWithCookie("tampered.token.value"))
    ).rejects.toMatchObject({ code: "UNAUTHENTICATED", status: 401 });
  });

  it("ACC-06: an expired cookie is rejected with 401", async () => {
    const secret = new TextEncoder().encode(process.env.AUTH_SECRET!);
    const expired = await new SignJWT({ sub: "user_1", role: "STUDENT" })
      .setProtectedHeader({ alg: "HS256" })
      .setIssuedAt(new Date("1990-01-01T00:00:00Z"))
      .setExpirationTime(new Date("1990-01-02T00:00:00Z"))
      .sign(secret);
    await expect(
      requireUser(requestWithCookie(expired))
    ).rejects.toMatchObject({ code: "UNAUTHENTICATED", status: 401 });
  });

  it("requireUser accepts a valid session", async () => {
    const token = await signTokenHelper({ sub: "user_1", role: "STUDENT" });
    const session = await requireUser(requestWithCookie(token));
    expect(session).toEqual({ userId: "user_1", role: "STUDENT" });
  });

  it("requireRole rejects a student from organiser routes with 403", async () => {
    const token = await signTokenHelper({ sub: "user_1", role: "STUDENT" });
    await expect(
      requireRole(requestWithCookie(token), ["ORGANISER"])
    ).rejects.toMatchObject({ code: "FORBIDDEN", status: 403 });
  });

  it("requireRole re-checks organiser status from the DB", async () => {
    const token = await signTokenHelper({ sub: "user_1", role: "ORGANISER" });

    // Token says organiser, but the DB says student -> 403.
    await expect(
      requireRole(requestWithCookie(token), ["ORGANISER"], {
        fetchUserById: async () => ({ role: "STUDENT" }),
      })
    ).rejects.toMatchObject({ code: "FORBIDDEN", status: 403 });

    // DB agrees -> access granted.
    const session = await requireRole(requestWithCookie(token), ["ORGANISER"], {
      fetchUserById: async () => ({ role: "ORGANISER" }),
    });
    expect(session.role).toBe("ORGANISER");
  });
});

async function signTokenHelper(payload: { sub: string; role: string }) {
  const { signToken } = await import("../../src/lib/auth/session");
  return signToken(payload);
}
