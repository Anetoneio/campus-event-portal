import { z } from "zod";
import { requireRole } from "../../../../../../lib/auth/guards";
import { AppError, ErrorCode } from "../../../../../../lib/errors";
import { handle, ok } from "../../../../../../lib/http";
import { authService } from "../../../../../../server/services/authService";
import { eventService } from "../../../../../../server/services/eventService";

const eventIdSchema = z.string().trim().min(1);

function extractEventId(request: Request): string {
  const segments = new URL(request.url).pathname.split("/").filter(Boolean);
  // Expected: ["api", "organiser", "events", "<id>", "publish"]
  const rawId = segments.length >= 5 ? segments[segments.length - 2] : "";
  const parsed = eventIdSchema.safeParse(rawId);
  if (!parsed.success) {
    throw new AppError(ErrorCode.NOT_FOUND, "Event not found.", 404);
  }
  return parsed.data;
}

export const POST = handle(async (request) => {
  const session = await requireRole(request, ["ORGANISER"], {
    fetchUserById: (id) => authService.findUserById(id),
  });
  const id = extractEventId(request);
  const event = await eventService.publishEvent(id, session.userId);
  return ok(event, 200);
});
