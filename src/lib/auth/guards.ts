import { AppError } from "../errors";
import { getTokenFromHeaders, verifyToken } from "./session";

export type UserRole = "STUDENT" | "ORGANISER";
export type Session = { userId: string; role: UserRole };

type RequireRoleOptions = {
  /**
   * Reloads the user from the database. Used for organiser actions so privileges
   * cannot be held on a stale token (04-API.md, "Auth details").
   */
  fetchUserById?: (userId: string) => Promise<{ role: UserRole } | null>;
};

function appError(code: string, message: string, status: number): AppError {
  return new AppError(code, message, status);
}

/**
 * Reads the session cookie and verifies the JWT. Throws 401 UNAUTHENTICATED
 * when there is no cookie or it is invalid/expired.
 */
export async function requireUser(request: Request): Promise<Session> {
  const token = getTokenFromHeaders(request.headers);
  if (!token) throw appError("UNAUTHENTICATED", "Sign in first.", 401);
  const session = await verifyToken(token);
  if (!session) throw appError("UNAUTHENTICATED", "Session expired or invalid. Sign in again.", 401);
  return session;
}

/**
 * Verifies the user is signed in and holds one of the allowed roles.
 * For organiser sessions the role is re-checked against the DB when
 * fetchUserById is provided; throws 403 FORBIDDEN otherwise.
 */
export async function requireRole(
  request: Request,
  allowed: UserRole[],
  options: RequireRoleOptions = {}
): Promise<Session> {
  const session = await requireUser(request);
  if (!allowed.includes(session.role)) {
    throw appError("FORBIDDEN", "You are not allowed to do that.", 403);
  }
  if (session.role === "ORGANISER" && options.fetchUserById) {
    const user = await options.fetchUserById(session.userId);
    if (!user || user.role !== "ORGANISER") {
      throw appError("FORBIDDEN", "Organiser access could not be verified.", 403);
    }
  }
  return session;
}
