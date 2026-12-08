import { SignJWT, jwtVerify } from "jose";

const COOKIE_NAME = "session";
const SECRET = new TextEncoder().encode(process.env.AUTH_SECRET!);
const MAX_AGE = 7 * 24 * 60 * 60; // 7 days

export type Session = {
  userId: string;
  role: "STUDENT" | "ORGANISER";
};

export async function signToken(payload: { sub: string; role: string }): Promise<string> {
  return new SignJWT({ sub: payload.sub, role: payload.role })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(SECRET);
}

export async function verifyToken(token: string): Promise<Session | null> {
  try {
    const { payload } = await jwtVerify(token, SECRET);
    return {
      userId: String(payload.sub),
      role: (payload.role as "STUDENT" | "ORGANISER") ?? "STUDENT",
    };
  } catch {
    // Expired, tampered, or signed with a different secret -> no session.
    return null;
  }
}

export function getTokenFromHeaders(headers: Headers): string | undefined {
  const cookie = headers.get("cookie");
  if (!cookie) return undefined;
  const match = cookie.match(/(?:^|;\s*)session=([^;]+)/);
  return match?.[1];
}

export function setSessionHeaders(token: string, secure: boolean): HeadersInit {
  return { "Set-Cookie": serializeCookie(COOKIE_NAME, token, MAX_AGE, secure) };
}

export function clearSessionHeaders(secure: boolean): HeadersInit {
  return { "Set-Cookie": serializeCookie(COOKIE_NAME, "", 0, secure) };
}

function serializeCookie(name: string, value: string, maxAge: number, secure: boolean): string {
  return `${name}=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure ? "; Secure" : ""}`;
}
