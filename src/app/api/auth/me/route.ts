import { handle, ok } from "../../../../lib/http";
import { requireUser } from "../../../../lib/auth/guards";
import { authService } from "../../../../server/services/authService";

export const GET = handle(async (request) => {
  let session: { userId: string } | null = null;
  try {
    session = await requireUser(request);
  } catch {
    // Optional auth: no valid session -> data is null, no error.
    return ok(null);
  }
  const user = await authService.findUserById(session.userId);
  if (!user) return ok(null);
  return ok({ id: user.id, name: user.name, email: user.email, role: user.role });
});
