import { describe, expect, it } from "vitest";
import type { ZodType } from "zod";
import {
  baseEventSchema,
  createEventSchema,
  updateEventSchema,
} from "../../src/lib/validation/event";

const future = () => new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

const valid = () => ({
  title: "Test Event",
  description: "A test description",
  venue: "Test Venue",
  category: "TECH",
  startsAt: future(),
  capacity: 5,
});

function failedFields(schema: ZodType, input: unknown): string[] {
  const r = schema.safeParse(input);
  return r.success ? [] : r.error.issues.map((i) => String(i.path[0]));
}

describe("event schemas (VAL-01)", () => {
  it("accepts valid input", () => {
    const out = createEventSchema.parse(valid());
    expect(out.title).toBe("Test Event");
    expect(out.capacity).toBe(5);
  });

  it("rejects an empty title with a title field error", () => {
    expect(failedFields(createEventSchema, { ...valid(), title: "" })).toContain("title");
  });

  it("rejects a past start date with a startsAt field error", () => {
    const past = new Date(Date.now() - 60_000).toISOString();
    expect(failedFields(createEventSchema, { ...valid(), startsAt: past })).toContain("startsAt");
  });

  it("rejects capacity 0", () => {
    expect(failedFields(createEventSchema, { ...valid(), capacity: 0 })).toContain("capacity");
  });

  it("rejects capacity 1.5", () => {
    expect(failedFields(createEventSchema, { ...valid(), capacity: 1.5 })).toContain("capacity");
  });

  it("rejects capacity above 5000", () => {
    expect(failedFields(createEventSchema, { ...valid(), capacity: 5001 })).toContain("capacity");
  });

  it("update accepts a partial body", () => {
    expect(updateEventSchema.parse({ title: "Updated title" }).title).toBe("Updated title");
  });

  it("update rejects a past startsAt", () => {
    const past = new Date(Date.now() - 60_000).toISOString();
    expect(failedFields(updateEventSchema, { startsAt: past })).toContain("startsAt");
  });

  it("update strips status and createdById", () => {
    const out = updateEventSchema.parse({
      title: "Updated title",
      status: "PUBLISHED",
      createdById: "someone-else",
    }) as Record<string, unknown>;
    expect(out.title).toBe("Updated title");
    expect(out).not.toHaveProperty("status");
    expect(out).not.toHaveProperty("createdById");
  });

  it("base schema is exported and has no future-date rule", () => {
    const past = new Date(Date.now() - 60_000).toISOString();
    expect(baseEventSchema.safeParse({ ...valid(), startsAt: past }).success).toBe(true);
  });
});