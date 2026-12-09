import { describe, expect, it } from "vitest";
import {
  datetimeLocalToIso,
  formatEventDate,
  formatEventTime,
  toDatetimeLocalValue,
} from "../../src/lib/format";

describe("format helpers", () => {
  it("formatEventDate and formatEventTime format in Asia/Kolkata regardless of machine timezone", () => {
    // 2026-03-15T18:30:00.000Z is 2026-03-16 00:00 in Asia/Kolkata (+05:30).
    const instant = new Date("2026-03-15T18:30:00.000Z");
    const formattedDate = formatEventDate(instant);
    const formattedTime = formatEventTime(instant);

    expect(formattedDate).toContain("16");
    expect(formattedDate).toContain("Mar");
    expect(formattedDate).toContain("2026");
    expect(formattedTime.toLowerCase()).toContain("12:00");
  });

  it("toDatetimeLocalValue round-trips with datetimeLocalToIso in any machine timezone", () => {
    const original = new Date(2026, 6, 14, 9, 5, 0, 0);
    const localStr = toDatetimeLocalValue(original);

    expect(localStr).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/);
    const roundTripped = new Date(datetimeLocalToIso(localStr));

    expect(roundTripped.getFullYear()).toBe(original.getFullYear());
    expect(roundTripped.getMonth()).toBe(original.getMonth());
    expect(roundTripped.getDate()).toBe(original.getDate());
    expect(roundTripped.getHours()).toBe(original.getHours());
    expect(roundTripped.getMinutes()).toBe(original.getMinutes());
    expect(roundTripped.getTime()).toBe(original.getTime());
  });
});
