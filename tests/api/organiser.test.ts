import { beforeEach, describe, expect, it } from "vitest";
import { resetDb, createUser, createEvent, db } from "../helpers/db";
import { signToken } from "../../src/lib/auth/session";
import { GET as organiserEventsGet, POST as organiserEventsPost } from "../../src/app/api/organiser/events/route";
import { PATCH as organiserEventPatch } from "../../src/app/api/organiser/events/[id]/route";
import { POST as organiserEventPublish } from "../../src/app/api/organiser/events/[id]/publish/route";
import { GET as organiserEventRegistrations } from "../../src/app/api/organiser/events/[id]/registrations/route";
import { GET as publicEventGet } from "../../src/app/api/events/[id]/route";
import { registrationService } from "../../src/server/services/registrationService";

function makeRequest(
  url: string,
  method: string,
  options: { token?: string; body?: unknown; rawBody?: string } = {}
) {
  const headers: Record<string, string> = {};
  if (options.token) headers.cookie = `session=${options.token}`;
  if (options.body !== undefined || options.rawBody !== undefined) {
    headers["content-type"] = "application/json";
  }
  return new Request(url, {
    method,
    headers,
    body:
      options.rawBody !== undefined
        ? options.rawBody
        : options.body !== undefined
          ? JSON.stringify(options.body)
          : undefined,
  });
}

describe("organiser API routes (ACC-02, ACC-04, ACC-05, VAL-01)", () => {
  beforeEach(resetDb);

  const future = () => new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  const past = () => new Date(Date.now() - 24 * 60 * 60 * 1000);

  it("returns 401 UNAUTHENTICATED for anonymous requests on all organiser endpoints", async () => {
    const event = await createEvent({ startsAt: future(), status: "DRAFT" });

    const responses = await Promise.all([
      organiserEventsGet(makeRequest("http://localhost/api/organiser/events", "GET")),
      organiserEventsPost(makeRequest("http://localhost/api/organiser/events", "POST", { body: {} })),
      organiserEventPatch(makeRequest(`http://localhost/api/organiser/events/${event.id}`, "PATCH", { body: {} })),
      organiserEventPublish(makeRequest(`http://localhost/api/organiser/events/${event.id}/publish`, "POST")),
      organiserEventRegistrations(makeRequest(`http://localhost/api/organiser/events/${event.id}/registrations`, "GET")),
    ]);

    for (const res of responses) {
      expect(res.status).toBe(401);
      expect((await res.json()).error.code).toBe("UNAUTHENTICATED");
    }
  });

  it("ACC-02: returns 403 FORBIDDEN for student on all organiser endpoints", async () => {
    const student = await createUser({ role: "STUDENT", email: "acc02-student@example.test" });
    const event = await createEvent({ startsAt: future(), status: "DRAFT" });
    const token = await signToken({ sub: student.id, role: "STUDENT" });

    const responses = await Promise.all([
      organiserEventsGet(makeRequest("http://localhost/api/organiser/events", "GET", { token })),
      organiserEventsPost(makeRequest("http://localhost/api/organiser/events", "POST", { token, body: {} })),
      organiserEventPatch(makeRequest(`http://localhost/api/organiser/events/${event.id}`, "PATCH", { token, body: {} })),
      organiserEventPublish(makeRequest(`http://localhost/api/organiser/events/${event.id}/publish`, "POST", { token })),
      organiserEventRegistrations(makeRequest(`http://localhost/api/organiser/events/${event.id}/registrations`, "GET", { token })),
    ]);

    for (const res of responses) {
      expect(res.status).toBe(403);
      expect((await res.json()).error.code).toBe("FORBIDDEN");
    }
  });

  it("ACC-04: organiser B gets 403 FORBIDDEN on organiser A's event for PATCH, publish, and registrations", async () => {
    const orgA = await createUser({ role: "ORGANISER", email: "acc04-a@example.test" });
    const orgB = await createUser({ role: "ORGANISER", email: "acc04-b@example.test" });
    const event = await createEvent({
      startsAt: future(),
      status: "DRAFT",
      createdById: orgA.id,
    });
    const tokenB = await signToken({ sub: orgB.id, role: "ORGANISER" });

    const patchRes = await organiserEventPatch(
      makeRequest(`http://localhost/api/organiser/events/${event.id}`, "PATCH", {
        token: tokenB,
        body: { title: "Hijacked Title" },
      })
    );
    expect(patchRes.status).toBe(403);
    expect((await patchRes.json()).error.code).toBe("FORBIDDEN");

    const pubRes = await organiserEventPublish(
      makeRequest(`http://localhost/api/organiser/events/${event.id}/publish`, "POST", {
        token: tokenB,
      })
    );
    expect(pubRes.status).toBe(403);
    expect((await pubRes.json()).error.code).toBe("FORBIDDEN");

    const regsRes = await organiserEventRegistrations(
      makeRequest(`http://localhost/api/organiser/events/${event.id}/registrations`, "GET", {
        token: tokenB,
      })
    );
    expect(regsRes.status).toBe(403);
    expect((await regsRes.json()).error.code).toBe("FORBIDDEN");
  });

  it("ACC-05: anonymous GET /api/events/:id on a draft event returns 404", async () => {
    const draft = await createEvent({ startsAt: future(), status: "DRAFT" });
    const res = await publicEventGet(
      makeRequest(`http://localhost/api/events/${draft.id}`, "GET")
    );
    expect(res.status).toBe(404);
    expect((await res.json()).error.code).toBe("NOT_FOUND");
  });

  it("VAL-01: POST /api/organiser/events with invalid body returns 400 with error.fields, and malformed JSON returns 400 VALIDATION_ERROR", async () => {
    const org = await createUser({ role: "ORGANISER", email: "val01@example.test" });
    const token = await signToken({ sub: org.id, role: "ORGANISER" });

    const invalidRes = await organiserEventsPost(
      makeRequest("http://localhost/api/organiser/events", "POST", {
        token,
        body: {
          title: "",
          description: "short",
          venue: "A",
          category: "TECH",
          startsAt: past().toISOString(),
          capacity: 0,
        },
      })
    );
    expect(invalidRes.status).toBe(400);
    const invalidJson = await invalidRes.json();
    expect(invalidJson.error.code).toBe("VALIDATION_ERROR");
    expect(invalidJson.error.fields).toBeDefined();
    expect(invalidJson.error.fields.title).toBeTruthy();

    const malformedRes = await organiserEventsPost(
      makeRequest("http://localhost/api/organiser/events", "POST", {
        token,
        rawBody: "{not valid json",
      })
    );
    expect(malformedRes.status).toBe(400);
    const malformedJson = await malformedRes.json();
    expect(malformedJson.error.code).toBe("VALIDATION_ERROR");
  });

  it("POST creates DRAFT (201), GET lists organiser events, PATCH ignores status/createdById, publish is 200 idempotent and validates past date, GET registrations returns active attendees", async () => {
    const org = await createUser({ role: "ORGANISER", email: "flow-org@example.test" });
    const otherOrg = await createUser({ role: "ORGANISER", email: "flow-other@example.test" });
    const student = await createUser({ name: "Reg Student", email: "flow-stud@example.test" });
    const token = await signToken({ sub: org.id, role: "ORGANISER" });

    const createRes = await organiserEventsPost(
      makeRequest("http://localhost/api/organiser/events", "POST", {
        token,
        body: {
          title: "API Created Event",
          description: "Full description for API created event.",
          venue: "Auditorium",
          category: "TECH",
          startsAt: future().toISOString(),
          capacity: 20,
        },
      })
    );
    expect(createRes.status).toBe(201);
    const created = (await createRes.json()).data;
    expect(created.status).toBe("DRAFT");

    const listRes = await organiserEventsGet(
      makeRequest("http://localhost/api/organiser/events", "GET", { token })
    );
    expect(listRes.status).toBe(200);
    const listBody = await listRes.json();
    expect(listBody.meta.total).toBe(1);
    expect(listBody.data[0].id).toBe(created.id);

    const patchRes = await organiserEventPatch(
      makeRequest(`http://localhost/api/organiser/events/${created.id}`, "PATCH", {
        token,
        body: {
          title: "Updated Event Title",
          status: "PUBLISHED",
          createdById: otherOrg.id,
        },
      })
    );
    expect(patchRes.status).toBe(200);
    const patched = (await patchRes.json()).data;
    expect(patched.title).toBe("Updated Event Title");
    expect(patched.status).toBe("DRAFT");
    expect(patched.createdById).toBe(org.id);

    const pubRes1 = await organiserEventPublish(
      makeRequest(`http://localhost/api/organiser/events/${created.id}/publish`, "POST", { token })
    );
    expect(pubRes1.status).toBe(200);
    expect((await pubRes1.json()).data.status).toBe("PUBLISHED");

    // Publishing an already published event still returns 200.
    const pubRes2 = await organiserEventPublish(
      makeRequest(`http://localhost/api/organiser/events/${created.id}/publish`, "POST", { token })
    );
    expect(pubRes2.status).toBe(200);
    expect((await pubRes2.json()).data.status).toBe("PUBLISHED");

    await registrationService.register(student.id, created.id);
    const regsRes = await organiserEventRegistrations(
      makeRequest(`http://localhost/api/organiser/events/${created.id}/registrations`, "GET", { token })
    );
    expect(regsRes.status).toBe(200);
    const regsBody = await regsRes.json();
    expect(regsBody.meta.total).toBe(1);
    expect(regsBody.data[0]).toMatchObject({
      name: "Reg Student",
      email: "flow-stud@example.test",
    });

    // Publish past-date draft gives 400 with fields.startsAt.
    const pastDraft = await db.event.create({
      data: {
        title: "Past Draft",
        description: "A draft in the past.",
        category: "TECH",
        venue: "Room 2",
        startsAt: past(),
        capacity: 10,
        status: "DRAFT",
        createdById: org.id,
      },
    });
    const pastPubRes = await organiserEventPublish(
      makeRequest(`http://localhost/api/organiser/events/${pastDraft.id}/publish`, "POST", { token })
    );
    expect(pastPubRes.status).toBe(400);
    const pastPubJson = await pastPubRes.json();
    expect(pastPubJson.error.code).toBe("VALIDATION_ERROR");
    expect(pastPubJson.error.fields.startsAt).toBeTruthy();
  });
});
