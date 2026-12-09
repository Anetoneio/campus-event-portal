import { z } from "zod";
import { requireRole } from "../../../../../lib/auth/guards";
import { AppError, ErrorCode } from "../../../../../lib/errors";
import { handle, ok } from "../../../../../lib/http";
import { updateEventSchema, type UpdateEventInput } from "../../../../../lib/validation/event";
import { authService } from "../../../../../server/services/authService";
import { eventService } from "../../../../../server/services/eventService";

const eventIdSchema = z.string().trim().min(1);

function extractEventId(request: Request): string {
  const segments = new URL(request.url).pathname.split("/").filter(Boolean);
  // Expected: ["api", "organiser", "events", "<id>"]
  const rawId = segments.length >= 4 ? segments[segments.length - 1] : "";
  const parsed = eventIdSchema.safeParse(rawId);
  if (!parsed.success) {
    throw new AppError(ErrorCode.NOT_FOUND, "Event not found.", 404);
  }
  return parsed.data;
}

export const PATCH = handle(async (request) => {
  const session = await requireRole(request, ["ORGANISER"], {
    fetchUserById: (id) => authService.findUserById(id),
  });
  const id = extractEventId(request);
  const body = await request.json();
  const parsed = updateEventSchema.parse(body);
  // Whitelist only editable fields so status/createdById cannot be mass-assigned.
  const input: UpdateEventInput = {
    title: parsed.title,
    description: parsed.description,
    category: parsed.category,
    venue: parsed.venue,
    startsAt: parsed.startsAt,
    capacity: parsed.capacity,
  };
  const event = await eventService.updateEvent(id, input, session.userId);
  return ok(event);
});
