import { NextResponse } from "next/server";
import { z } from "zod";
import { requireRole } from "../../../../../../lib/auth/guards";
import { AppError, ErrorCode } from "../../../../../../lib/errors";
import { handle } from "../../../../../../lib/http";
import { authService } from "../../../../../../server/services/authService";
import { eventService } from "../../../../../../server/services/eventService";

const eventIdSchema = z.string().trim().min(1);

function extractEventId(request: Request): string {
  const segments = new URL(request.url).pathname.split("/").filter(Boolean);
  // Expected: ["api", "organiser", "events", "<id>", "registrations"]
  const rawId = segments.length >= 5 ? segments[segments.length - 2] : "";
  const parsed = eventIdSchema.safeParse(rawId);
  if (!parsed.success) {
    throw new AppError(ErrorCode.NOT_FOUND, "Event not found.", 404);
  }
  return parsed.data;
}

export const GET = handle(async (request) => {
  const session = await requireRole(request, ["ORGANISER"], {
    fetchUserById: (id) => authService.findUserById(id),
  });
  const id = extractEventId(request);
  const registrations = await eventService.listEventRegistrations(id, session.userId);
  return NextResponse.json(
    { data: registrations, meta: { total: registrations.length } },
    { status: 200 }
  );
});
