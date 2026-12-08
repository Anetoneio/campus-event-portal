import { handle, ok } from "../../../../lib/http";
import { authService } from "../../../../server/services/authService";
import { setSessionHeaders } from "../../../../lib/auth/session";

export const POST = handle(async (request) => {
  const body = (await request.json().catch(() => ({}))) as unknown;
  const { user } = await authService.register(body);
  const token = await authService.signTokenFor(user);
  const secure = process.env.NODE_ENV === "production";
  return ok(
    { user: { id: user.id, name: user.name, email: user.email, role: user.role } },
    201,
    setSessionHeaders(token, secure)
  );
});
