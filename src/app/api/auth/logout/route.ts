import { ok } from "../../../../lib/http";
import { clearSessionHeaders } from "../../../../lib/auth/session";

export const POST = async () => {
  const secure = process.env.NODE_ENV === "production";
  return ok(null, 200, clearSessionHeaders(secure));
};
