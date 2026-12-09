import { beforeEach, describe, expect, it } from "vitest";
import { resetDb, createUser, createEvent, db } from "../helpers/db";
import { eventService } from "../../src/server/services/eventService";
import { registrationService } from "../../src/server/services/registrationService";

describe("eventService (DIR-01..04)", () => {
  beforeEach(resetDb);

  const future = () => new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  const past = () => new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  async function seedOrganiserAndEvents() {
    const org = await createUser({ role: "ORGANISER", email: "org@example.test" });
    const published = await createEvent({
      title: "Future Published",
      category: "TECH",
      startsAt: future(),
      capacity: 10,
      status: "PUBLISHED",
      createdById: org.id,
    });
    const draft = await createEvent({
      title: "Draft Event",
      category: "CAREER",
      startsAt: future(),
      capacity: 10,
      status: "DRAFT",
      createdById: org.id,
    });
    const pastEvent = await createEvent({
      title: "Past Published",
      category: "TECH",
      startsAt: past(),
      capacity: 10,
      status: "PUBLISHED",
      createdById: org.id,
    });
    return { org, published, draft, pastEvent };
  }

  it("DIR-01: lists only PUBLISHED + future events", async () => {
    const { published, draft, pastEvent } = await seedOrganiserAndEvents();
    const { events } = await eventService.listPublicEvents({
      q: "",
      category: undefined,
      page: 1,
    });
    const titles = events.map((e) => e.title);
    expect(titles).toContain(published.title);
    expect(titles).not.toContain(draft.title);
    expect(titles).not.toContain(pastEvent.title);
    expect(events.every((e) => e.startsAt >= new Date())).toBe(true);
  });

  it("DIR-02: q matches title/description case-insensitively", async () => {
    const { published } = await seedOrganiserAndEvents();
    await createEvent({
      title: "Other Event",
      category: "SPORTS",
      startsAt: future(),
      capacity: 5,
      status: "PUBLISHED",
      createdById: (await createUser({ role: "ORGANISER" })).id,
    });

    const byTitle = await eventService.listPublicEvents({ q: "FUTURE", category: undefined, page: 1 });
    expect(byTitle.events.map((e) => e.title)).toContain(published.title);

    const byDescription = await eventService.listPublicEvents({
      q: "sample",
      category: undefined,
      page: 1,
    });
    expect(byDescription.events.length).toBeGreaterThanOrEqual(1);
  });

  it("DIR-03: category filter + q combined", async () => {
    await seedOrganiserAndEvents();
    await createEvent({
      title: "Tech Talk",
      category: "TECH",
      startsAt: future(),
      capacity: 5,
      status: "PUBLISHED",
      createdById: (await createUser({ role: "ORGANISER" })).id,
    });
    await createEvent({
      title: "Cultural Night",
      category: "CULTURAL",
      startsAt: future(),
      capacity: 5,
      status: "PUBLISHED",
      createdById: (await createUser({ role: "ORGANISER" })).id,
    });

    const filtered = await eventService.listPublicEvents({
      q: "Tech",
      category: "TECH",
      page: 1,
    });
    expect(filtered.events.map((e) => e.title)).toEqual(["Tech Talk"]);
  });

  it("DIR-04: seatsLeft excludes cancelled registrations", async () => {
    const org = await createUser({ role: "ORGANISER", email: "org2@example.test" });
    const student = await createUser({ email: "s@example.test" });
    const event = await createEvent({
      title: "Seats Test",
      category: "TECH",
      startsAt: future(),
      capacity: 2,
      status: "PUBLISHED",
      createdById: org.id,
    });
    // One active + one cancelled registration: only the active one reduces seats.
    await db.registration.create({
      data: { userId: student.id, eventId: event.id, status: "REGISTERED" },
    });
    await db.registration.create({
      data: {
        userId: (await createUser({ email: "s2@example.test" })).id,
        eventId: event.id,
        status: "CANCELLED",
      },
    });

    const { events } = await eventService.listPublicEvents({
      q: "",
      category: undefined,
      page: 1,
    });
    const seats = events.find((e) => e.id === event.id)?.seatsLeft;
    expect(seats).toBe(1); // capacity 2 - 1 registered = 1 (cancelled not counted)
  });

  it("getEventById: draft visible to owner, 404 to non-owner", async () => {
    const owner = await createUser({ role: "ORGANISER", email: "owner@example.test" });
    const visitor = await createUser({ email: "visitor@example.test" });
    const draft = await createEvent({
      title: "Secret Draft",
      category: "CAREER",
      startsAt: future(),
      capacity: 5,
      status: "DRAFT",
      createdById: owner.id,
    });

    const owned = await eventService.getEventById(draft.id, owner.id);
    expect(owned.title).toBe("Secret Draft");

    await expect(eventService.getEventById(draft.id, visitor.id)).rejects.toMatchObject({
      code: "NOT_FOUND",
      status: 404,
    });
    await expect(eventService.getEventById(draft.id, undefined)).rejects.toMatchObject({
      code: "NOT_FOUND",
      status: 404,
    });
  });

  it("getEventById: published event visible to everyone", async () => {
    const { published } = await seedOrganiserAndEvents();
    const event = await eventService.getEventById(published.id, undefined);
    expect(event.title).toBe("Future Published");
    expect(typeof event.seatsLeft).toBe("number");
  });
});

describe("eventService organiser methods (CAP-04..05, ownership, publish, concurrency)", () => {
  beforeEach(resetDb);

  const future = (days = 7) => new Date(Date.now() + days * 24 * 60 * 60 * 1000);
  const past = () => new Date(Date.now() - 24 * 60 * 60 * 1000);

  it("createEvent creates a DRAFT event owned by organiser and listOrganiserEvents returns all statuses", async () => {
    const org = await createUser({ role: "ORGANISER", email: "org-create@example.test" });
    const otherOrg = await createUser({ role: "ORGANISER", email: "other-org@example.test" });

    const created = await eventService.createEvent(
      {
        title: "Organiser Draft",
        description: "A brand new draft event for testing.",
        category: "WORKSHOP",
        venue: "Room 101",
        startsAt: future(10).toISOString(),
        capacity: 25,
      },
      org.id
    );
    expect(created.status).toBe("DRAFT");
    expect(created.createdById).toBe(org.id);

    const pub = await createEvent({
      title: "Earlier Published",
      startsAt: future(2),
      capacity: 10,
      status: "PUBLISHED",
      createdById: org.id,
    });
    await createEvent({
      title: "Other Organiser Event",
      startsAt: future(3),
      capacity: 10,
      status: "PUBLISHED",
      createdById: otherOrg.id,
    });

    const student = await createUser({ email: "stud-count@example.test" });
    await registrationService.register(student.id, pub.id);

    const list = await eventService.listOrganiserEvents(org.id);
    expect(list.map((e) => e.id)).toEqual([pub.id, created.id]);
    expect(list[0].registeredCount).toBe(1);
    expect(list[0].seatsLeft).toBe(9);
    expect(list[1].registeredCount).toBe(0);
    expect(list[1].seatsLeft).toBe(25);
  });

  it("CAP-04: updateEvent rejects capacity below active registrations with CAPACITY_BELOW_REGISTRATIONS", async () => {
    const org = await createUser({ role: "ORGANISER", email: "cap04@example.test" });
    const s1 = await createUser({ email: "cap04-s1@example.test" });
    const s2 = await createUser({ email: "cap04-s2@example.test" });
    const event = await createEvent({
      capacity: 5,
      startsAt: future(),
      status: "PUBLISHED",
      createdById: org.id,
    });
    await registrationService.register(s1.id, event.id);
    await registrationService.register(s2.id, event.id);

    await expect(
      eventService.updateEvent(event.id, { capacity: 1 }, org.id)
    ).rejects.toMatchObject({
      code: "CAPACITY_BELOW_REGISTRATIONS",
      status: 409,
    });
  });

  it("CAP-05: updateEvent allows lowering capacity to exact active count and seatsLeft is 0", async () => {
    const org = await createUser({ role: "ORGANISER", email: "cap05@example.test" });
    const s1 = await createUser({ email: "cap05-s1@example.test" });
    const s2 = await createUser({ email: "cap05-s2@example.test" });
    const event = await createEvent({
      capacity: 5,
      startsAt: future(),
      status: "PUBLISHED",
      createdById: org.id,
    });
    await registrationService.register(s1.id, event.id);
    await registrationService.register(s2.id, event.id);

    const updated = await eventService.updateEvent(event.id, { capacity: 2 }, org.id);
    expect(updated.capacity).toBe(2);

    const detail = await eventService.getEventById(event.id, org.id);
    expect(detail.seatsLeft).toBe(0);
  });

  it("updateEvent throws EVENT_CLOSED on a started event", async () => {
    const org = await createUser({ role: "ORGANISER", email: "closed@example.test" });
    const started = await createEvent({
      capacity: 10,
      startsAt: past(),
      status: "PUBLISHED",
      createdById: org.id,
    });

    await expect(
      eventService.updateEvent(started.id, { title: "New Title" }, org.id)
    ).rejects.toMatchObject({
      code: "EVENT_CLOSED",
      status: 422,
    });
  });

  it("returns 403 FORBIDDEN for a second organiser on getOrganiserEvent, updateEvent, publishEvent, and listEventRegistrations", async () => {
    const orgA = await createUser({ role: "ORGANISER", email: "orgA@example.test" });
    const orgB = await createUser({ role: "ORGANISER", email: "orgB@example.test" });
    const event = await createEvent({
      capacity: 10,
      startsAt: future(),
      status: "DRAFT",
      createdById: orgA.id,
    });

    await expect(eventService.getOrganiserEvent(event.id, orgB.id)).rejects.toMatchObject({
      code: "FORBIDDEN",
      status: 403,
    });
    await expect(
      eventService.updateEvent(event.id, { title: "Hijack" }, orgB.id)
    ).rejects.toMatchObject({
      code: "FORBIDDEN",
      status: 403,
    });
    await expect(eventService.publishEvent(event.id, orgB.id)).rejects.toMatchObject({
      code: "FORBIDDEN",
      status: 403,
    });
    await expect(eventService.listEventRegistrations(event.id, orgB.id)).rejects.toMatchObject({
      code: "FORBIDDEN",
      status: 403,
    });
  });

  it("publishEvent is idempotent when already PUBLISHED and rejects past date on DRAFT", async () => {
    const org = await createUser({ role: "ORGANISER", email: "pub@example.test" });
    const draft = await createEvent({
      capacity: 10,
      startsAt: future(),
      status: "DRAFT",
      createdById: org.id,
    });

    const first = await eventService.publishEvent(draft.id, org.id);
    expect(first.status).toBe("PUBLISHED");

    const second = await eventService.publishEvent(draft.id, org.id);
    expect(second.status).toBe("PUBLISHED");
    expect(second.id).toBe(first.id);

    const pastDraft = await createEvent({
      capacity: 10,
      startsAt: past(),
      status: "DRAFT",
      createdById: org.id,
    });
    await expect(eventService.publishEvent(pastDraft.id, org.id)).rejects.toMatchObject({
      code: "VALIDATION_ERROR",
      status: 400,
      fields: { startsAt: expect.any(String) },
    });
  });

  it("listEventRegistrations excludes cancelled rows and never returns passwordHash", async () => {
    const org = await createUser({ role: "ORGANISER", email: "regs-org@example.test" });
    const activeStudent = await createUser({ name: "Active Student", email: "active@example.test" });
    const cancelledStudent = await createUser({
      name: "Cancelled Student",
      email: "cancelled@example.test",
    });
    const event = await createEvent({
      capacity: 10,
      startsAt: future(),
      status: "PUBLISHED",
      createdById: org.id,
    });

    await registrationService.register(activeStudent.id, event.id);
    await registrationService.register(cancelledStudent.id, event.id);
    await registrationService.cancel(cancelledStudent.id, event.id);

    const regs = await eventService.listEventRegistrations(event.id, org.id);
    expect(regs).toHaveLength(1);
    expect(regs[0]).toMatchObject({
      name: "Active Student",
      email: "active@example.test",
    });
    expect(regs[0].registeredAt).toBeInstanceOf(Date);
    expect("passwordHash" in regs[0]).toBe(false);
  });

  it("concurrency: register vs updateEvent(capacity 1) serializes via FOR UPDATE", async () => {
    const org = await createUser({ role: "ORGANISER", email: "conc-org@example.test" });
    const s1 = await createUser({ email: "conc-s1@example.test" });
    const s2 = await createUser({ email: "conc-s2@example.test" });
    const event = await createEvent({
      capacity: 2,
      startsAt: future(),
      status: "PUBLISHED",
      createdById: org.id,
    });
    await registrationService.register(s1.id, event.id);

    const results = await Promise.allSettled([
      registrationService.register(s2.id, event.id),
      eventService.updateEvent(event.id, { capacity: 1 }, org.id),
    ]);

    const rejected = results.filter((r): r is PromiseRejectedResult => r.status === "rejected");
    expect(rejected).toHaveLength(1);
    expect(["CAPACITY_BELOW_REGISTRATIONS", "EVENT_FULL"]).toContain(
      (rejected[0].reason as { code?: string }).code
    );

    const updatedEvent = await db.event.findUniqueOrThrow({ where: { id: event.id } });
    const activeCount = await db.registration.count({
      where: { eventId: event.id, status: "REGISTERED" },
    });
    expect(activeCount).toBeLessThanOrEqual(updatedEvent.capacity);
  });
});
