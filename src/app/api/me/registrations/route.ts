import { NextResponse } from "next/server";
import { requireRole } from "../../../../lib/auth/guards";
import { handle } from "../../../../lib/http";
import { registrationService } from "../../../../server/services/registrationService";

export const GET = handle(async (request) => {
  const session = await requireRole(request, ["STUDENT"]);
  const registrations = await registrationService.listMyRegistrations(session.userId);
  return NextResponse.json(
    { data: registrations, meta: { total: registrations.length } },
    { status: 200 }
  );
});
