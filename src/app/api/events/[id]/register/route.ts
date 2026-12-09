import { z } from "zod";
import { requireRole } from "../../../../../lib/auth/guards";
import { AppError, ErrorCode } from "../../../../../lib/errors";
import { handle, ok } from "../../../../../lib/http";
import { registrationService } from "../../../../../server/services/registrationService";

const eventIdSchema = z.string().trim().min(1);

function extractEventId(request: Request): string {
  const segments = new URL(request.url).pathname.split("/").filter(Boolean);
  // Expected: ["api", "events", "<id>", "register"]
  const rawId = segments.length >= 4 ? segments[segments.length - 2] : "";
  const parsed = eventIdSchema.safeParse(rawId);
  if (!parsed.success) {
    throw new AppError(ErrorCode.NOT_FOUND, "Event not found.", 404);
  }
  return parsed.data;
}

export const POST = handle(async (request) => {
  const session = await requireRole(request, ["STUDENT"]);
  const eventId = extractEventId(request);
  const registration = await registrationService.register(session.userId, eventId);
  return ok(registration, 201);
});

export const DELETE = handle(async (request) => {
  const session = await requireRole(request, ["STUDENT"]);
  const eventId = extractEventId(request);
  const registration = await registrationService.cancel(session.userId, eventId);
  return ok(registration);
});
