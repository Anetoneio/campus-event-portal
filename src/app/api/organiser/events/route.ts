import { NextResponse } from "next/server";
import { requireRole } from "../../../../lib/auth/guards";
import { handle, ok } from "../../../../lib/http";
import { createEventSchema } from "../../../../lib/validation/event";
import { authService } from "../../../../server/services/authService";
import { eventService } from "../../../../server/services/eventService";

export const GET = handle(async (request) => {
  const session = await requireRole(request, ["ORGANISER"], {
    fetchUserById: (id) => authService.findUserById(id),
  });
  const events = await eventService.listOrganiserEvents(session.userId);
  return NextResponse.json(
    { data: events, meta: { total: events.length } },
    { status: 200 }
  );
});

export const POST = handle(async (request) => {
  const session = await requireRole(request, ["ORGANISER"], {
    fetchUserById: (id) => authService.findUserById(id),
  });
  const body = await request.json();
  const input = createEventSchema.parse(body);
  const event = await eventService.createEvent(input, session.userId);
  return ok(event, 201);
});
