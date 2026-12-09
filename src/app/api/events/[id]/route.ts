import { handle, ok } from "../../../../lib/http";
import { AppError } from "../../../../lib/errors";
import { verifyToken, getTokenFromHeaders } from "../../../../lib/auth/session";
import { eventService } from "../../../../server/services/eventService";

export const GET = handle(async (request) => {
  const id = new URL(request.url).pathname.split("/").pop();
  if (!id) {
    throw new AppError("NOT_FOUND", "Event not found.", 404);
  }

  // Optional session: viewer can see their own drafts, everyone else sees published only.
  let viewerUserId: string | undefined;
  const token = getTokenFromHeaders(request.headers);
  if (token) {
    const session = await verifyToken(token);
    if (session) viewerUserId = session.userId;
  }

  const event = await eventService.getEventById(id, viewerUserId);
  return ok(event);
});
