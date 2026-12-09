import { beforeEach, describe, expect, it } from "vitest";
import { resetDb, createUser, createEvent } from "../helpers/db";
import { signToken } from "../../src/lib/auth/session";
import { POST as registerPost, DELETE as registerDelete } from "../../src/app/api/events/[id]/register/route";
import { GET as myRegistrationsGet } from "../../src/app/api/me/registrations/route";
import { registrationService } from "../../src/server/services/registrationService";

function makeRequest(url: string, method: string, token?: string) {
  return new Request(url, {
    method,
    headers: token ? { cookie: `session=${token}` } : {},
  });
}

describe("registration API & access control (ACC-01, ACC-03, ACC-07)", () => {
  beforeEach(resetDb);

  const future = () => new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  it("ACC-01: anonymous POST/DELETE /api/events/:id/register and GET /api/me/registrations return 401", async () => {
    const event = await createEvent({ startsAt: future(), status: "PUBLISHED" });

    const postRes = await registerPost(
      makeRequest(`http://localhost/api/events/${event.id}/register`, "POST")
    );
    expect(postRes.status).toBe(401);
    expect((await postRes.json()).error.code).toBe("UNAUTHENTICATED");

    const delRes = await registerDelete(
      makeRequest(`http://localhost/api/events/${event.id}/register`, "DELETE")
    );
    expect(delRes.status).toBe(401);

    const meRes = await myRegistrationsGet(
      makeRequest("http://localhost/api/me/registrations", "GET")
    );
    expect(meRes.status).toBe(401);
  });

  it("ACC-03: organiser calling register/cancel endpoints gets 403", async () => {
    const organiser = await createUser({ role: "ORGANISER", email: "org-acc03@example.test" });
    const event = await createEvent({
      startsAt: future(),
      status: "PUBLISHED",
      createdById: organiser.id,
    });
    const token = await signToken({ sub: organiser.id, role: "ORGANISER" });

    const postRes = await registerPost(
      makeRequest(`http://localhost/api/events/${event.id}/register`, "POST", token)
    );
    expect(postRes.status).toBe(403);
    expect((await postRes.json()).error.code).toBe("FORBIDDEN");

    const delRes = await registerDelete(
      makeRequest(`http://localhost/api/events/${event.id}/register`, "DELETE", token)
    );
    expect(delRes.status).toBe(403);
  });

  it("ACC-07: student GET /api/me/registrations returns only own active registrations", async () => {
    const s1 = await createUser({ email: "acc07-1@example.test" });
    const s2 = await createUser({ email: "acc07-2@example.test" });
    const e1 = await createEvent({ title: "S1 Event", startsAt: future(), status: "PUBLISHED" });
    const e2 = await createEvent({ title: "S2 Event", startsAt: future(), status: "PUBLISHED" });
    const e3 = await createEvent({ title: "Cancelled Event", startsAt: future(), status: "PUBLISHED" });

    await registrationService.register(s1.id, e1.id);
    await registrationService.register(s2.id, e2.id);
    await registrationService.register(s1.id, e3.id);
    await registrationService.cancel(s1.id, e3.id);

    const token = await signToken({ sub: s1.id, role: "STUDENT" });
    const res = await myRegistrationsGet(
      makeRequest("http://localhost/api/me/registrations", "GET", token)
    );
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.meta.total).toBe(1);
    expect(body.data).toHaveLength(1);
    expect(body.data[0].event.id).toBe(e1.id);
  });

  it("student can register (201) and cancel (200) via API route handlers", async () => {
    const student = await createUser({ email: "flow@example.test" });
    const event = await createEvent({ startsAt: future(), status: "PUBLISHED" });
    const token = await signToken({ sub: student.id, role: "STUDENT" });

    const postRes = await registerPost(
      makeRequest(`http://localhost/api/events/${event.id}/register`, "POST", token)
    );
    expect(postRes.status).toBe(201);
    expect((await postRes.json()).data.status).toBe("REGISTERED");

    const delRes = await registerDelete(
      makeRequest(`http://localhost/api/events/${event.id}/register`, "DELETE", token)
    );
    expect(delRes.status).toBe(200);
    expect((await delRes.json()).data.status).toBe("CANCELLED");
  });
});
