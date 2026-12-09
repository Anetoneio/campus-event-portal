import { beforeEach, afterAll, describe, it } from "vitest";
import { resetDb, createUser, createEvent, db } from "../helpers/db";
import { eventService } from "../../src/server/services/eventService";

describe("visibility", () => {
  beforeEach(resetDb);
  afterAll(async () => await db.$disconnect());

  it("db can read its own writes", async () => {
    const org = await createUser({ role: "ORGANISER", email: "vis@example.test" });
    console.log("Created org:", org.id, org.email);
    const ev = await createEvent({
      title: "Visibility Test",
      category: "TECH",
      startsAt: new Date(Date.now() + 86400000),
      capacity: 10,
      status: "PUBLISHED",
      createdById: org.id,
    });
    console.log("Created event:", ev.id, ev.title);

    // Read back with testDb
    const direct = await db.event.findMany({ where: { id: ev.id } });
    console.log("Direct find:", direct.length, direct.map((e) => e.title));

    // Read back with eventService
    const listed = await eventService.listPublicEvents({ q: "", category: undefined, page: 1 });
    console.log("Service list:", listed.events.length, listed.events.map((e) => e.title));
  });
});
