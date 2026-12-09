import { beforeEach, describe, expect, it } from "vitest";
import { resetDb, createUser, createEvent, db } from "../helpers/db";
import { registrationService } from "../../src/server/services/registrationService";
import { eventService } from "../../src/server/services/eventService";

describe("registrationService (REG-01..08, CAP-01..03)", () => {
  beforeEach(resetDb);

  const future = () => new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  const past = () => new Date(Date.now() - 60 * 60 * 1000);

  it("REG-01: student registers for published upcoming event and seatsLeft decreases", async () => {
    const student = await createUser({ email: "reg01@example.test" });
    const event = await createEvent({ capacity: 5, startsAt: future(), status: "PUBLISHED" });

    const reg = await registrationService.register(student.id, event.id);
    expect(reg.status).toBe("REGISTERED");
    expect(reg.userId).toBe(student.id);
    expect(reg.eventId).toBe(event.id);

    const detail = await eventService.getEventById(event.id, student.id);
    expect(detail.seatsLeft).toBe(4);
    expect(detail.myRegistration?.id).toBe(reg.id);
  });

  it("REG-02: same student registering again gets ALREADY_REGISTERED with 1 row", async () => {
    const student = await createUser({ email: "reg02@example.test" });
    const event = await createEvent({ capacity: 5, startsAt: future(), status: "PUBLISHED" });

    await registrationService.register(student.id, event.id);

    await expect(registrationService.register(student.id, event.id)).rejects.toMatchObject({
      code: "ALREADY_REGISTERED",
      status: 409,
    });

    const count = await db.registration.count({
      where: { userId: student.id, eventId: event.id },
    });
    expect(count).toBe(1);
  });

  it("REG-03: student cancels and seatsLeft increases", async () => {
    const student = await createUser({ email: "reg03@example.test" });
    const event = await createEvent({ capacity: 5, startsAt: future(), status: "PUBLISHED" });

    await registrationService.register(student.id, event.id);
    const cancelled = await registrationService.cancel(student.id, event.id);
    expect(cancelled.status).toBe("CANCELLED");
    expect(cancelled.cancelledAt).not.toBeNull();

    const detail = await eventService.getEventById(event.id, student.id);
    expect(detail.seatsLeft).toBe(5);
    expect(detail.myRegistration).toBeNull();
  });

  it("REG-04: cancelling when not registered throws NOT_FOUND", async () => {
    const student = await createUser({ email: "reg04@example.test" });
    const event = await createEvent({ capacity: 5, startsAt: future(), status: "PUBLISHED" });

    await expect(registrationService.cancel(student.id, event.id)).rejects.toMatchObject({
      code: "NOT_FOUND",
      status: 404,
    });
  });

  it("REG-05: re-registering after cancel reuses the same row", async () => {
    const student = await createUser({ email: "reg05@example.test" });
    const event = await createEvent({ capacity: 5, startsAt: future(), status: "PUBLISHED" });

    const first = await registrationService.register(student.id, event.id);
    await registrationService.cancel(student.id, event.id);
    const second = await registrationService.register(student.id, event.id);

    expect(second.id).toBe(first.id);
    expect(second.status).toBe("REGISTERED");
    expect(second.cancelledAt).toBeNull();

    const rows = await db.registration.findMany({
      where: { userId: student.id, eventId: event.id },
    });
    expect(rows).toHaveLength(1);
  });

  it("REG-06: registering for a DRAFT event throws NOT_FOUND", async () => {
    const student = await createUser({ email: "reg06@example.test" });
    const draft = await createEvent({ capacity: 5, startsAt: future(), status: "DRAFT" });

    await expect(registrationService.register(student.id, draft.id)).rejects.toMatchObject({
      code: "NOT_FOUND",
      status: 404,
    });
  });

  it("REG-07: registering for an event that already started throws EVENT_CLOSED", async () => {
    const student = await createUser({ email: "reg07@example.test" });
    const started = await createEvent({ capacity: 5, startsAt: past(), status: "PUBLISHED" });

    await expect(registrationService.register(student.id, started.id)).rejects.toMatchObject({
      code: "EVENT_CLOSED",
      status: 422,
    });
  });

  it("REG-08: cancelling after event started throws EVENT_CLOSED", async () => {
    const student = await createUser({ email: "reg08@example.test" });
    const event = await createEvent({ capacity: 5, startsAt: future(), status: "PUBLISHED" });
    await registrationService.register(student.id, event.id);

    // Move startsAt into the past to simulate event having started.
    await db.event.update({
      where: { id: event.id },
      data: { startsAt: past() },
    });

    await expect(registrationService.cancel(student.id, event.id)).rejects.toMatchObject({
      code: "EVENT_CLOSED",
      status: 422,
    });
  });

  it("CAP-01: capacity 2 allows two students, rejects third with EVENT_FULL", async () => {
    const s1 = await createUser({ email: "cap01-1@example.test" });
    const s2 = await createUser({ email: "cap01-2@example.test" });
    const s3 = await createUser({ email: "cap01-3@example.test" });
    const event = await createEvent({ capacity: 2, startsAt: future(), status: "PUBLISHED" });

    await registrationService.register(s1.id, event.id);
    await registrationService.register(s2.id, event.id);

    await expect(registrationService.register(s3.id, event.id)).rejects.toMatchObject({
      code: "EVENT_FULL",
      status: 409,
    });
  });

  it("CAP-02: when full event has a cancellation, another student can register", async () => {
    const s1 = await createUser({ email: "cap02-1@example.test" });
    const s2 = await createUser({ email: "cap02-2@example.test" });
    const event = await createEvent({ capacity: 1, startsAt: future(), status: "PUBLISHED" });

    await registrationService.register(s1.id, event.id);
    await expect(registrationService.register(s2.id, event.id)).rejects.toMatchObject({
      code: "EVENT_FULL",
      status: 409,
    });

    await registrationService.cancel(s1.id, event.id);
    const reg2 = await registrationService.register(s2.id, event.id);
    expect(reg2.status).toBe("REGISTERED");
  });

  it("CAP-03: 10 parallel registrations for capacity 3 -> exactly 3 succeed, 7 EVENT_FULL, DB count = 3", async () => {
    const event = await createEvent({ capacity: 3, startsAt: future(), status: "PUBLISHED" });
    const students = await Promise.all(
      Array.from({ length: 10 }, (_, i) =>
        createUser({ email: `cap03-${i}@example.test` })
      )
    );

    const results = await Promise.allSettled(
      students.map((s) => registrationService.register(s.id, event.id))
    );

    const fulfilled = results.filter((r) => r.status === "fulfilled");
    const rejected = results.filter((r) => r.status === "rejected");

    expect(fulfilled).toHaveLength(3);
    expect(rejected).toHaveLength(7);
    for (const r of rejected) {
      expect(r.reason).toMatchObject({ code: "EVENT_FULL", status: 409 });
    }

    const dbCount = await db.registration.count({
      where: { eventId: event.id, status: "REGISTERED" },
    });
    expect(dbCount).toBe(3);
  }, 20000);
});
