import { beforeEach, describe, expect, it } from "vitest";
import { resetDb, createUser, createEvent, db } from "../helpers/db";
import { eventService } from "../../src/server/services/eventService";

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
