import { handle, ok } from "../../../lib/http";
import { querySchema } from "../../../lib/validation/query";
import { eventService } from "../../../server/services/eventService";

export const GET = handle(async (request) => {
  const { searchParams } = new URL(request.url);
  const input = querySchema.parse({
    q: searchParams.get("q") ?? undefined,
    category: searchParams.get("category") ?? undefined,
    page: searchParams.get("page") ?? undefined,
  });
  const { events, total } = await eventService.listPublicEvents(input);
  return ok({ events, meta: { total } });
});
