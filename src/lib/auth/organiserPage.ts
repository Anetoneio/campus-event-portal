import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { verifyToken } from "@/lib/auth/session";
import { authService } from "@/server/services/authService";

export type OrganiserPageAuth =
  | { status: "ok"; userId: string }
  | { status: "forbidden" };

/**
 * Server-side guard for /organiser pages:
 * redirects anonymous visitors to /login and re-checks ORGANISER role in DB
 * so stale JWTs cannot retain organiser access.
 */
export async function requireOrganiserPage(): Promise<OrganiserPageAuth> {
  // Opt out of partial-prefetch prerendering before verifyToken() checks JWT expiry (Date.now()).
  await connection();
  const cookieStore = await cookies();
  const token = cookieStore.get("session")?.value;
  const session = token ? await verifyToken(token) : null;

  if (!session) {
    redirect("/login");
  }

  if (session.role !== "ORGANISER") {
    return { status: "forbidden" };
  }

  const user = await authService.findUserById(session.userId);
  if (!user || user.role !== "ORGANISER") {
    return { status: "forbidden" };
  }

  return { status: "ok", userId: user.id };
}
