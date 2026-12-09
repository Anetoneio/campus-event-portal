const DISPLAY_TIME_ZONE = "Asia/Kolkata";

const dateFormatter = new Intl.DateTimeFormat("en-IN", {
  timeZone: DISPLAY_TIME_ZONE,
  weekday: "short",
  month: "short",
  day: "numeric",
  year: "numeric",
});

const timeFormatter = new Intl.DateTimeFormat("en-IN", {
  timeZone: DISPLAY_TIME_ZONE,
  hour: "2-digit",
  minute: "2-digit",
  hour12: true,
});

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

/** Formats a Date or ISO string in Asia/Kolkata so SSR (UTC) matches user expectations. */
export function formatEventDate(date: Date | string): string {
  return dateFormatter.format(new Date(date));
}

/** Formats a Date or ISO string time in Asia/Kolkata. */
export function formatEventTime(date: Date | string): string {
  return timeFormatter.format(new Date(date));
}

/**
 * Formats a Date as "YYYY-MM-DDTHH:mm" using local date/time components
 * for <input type="datetime-local"> (never UTC slice, which shifts by +05:30).
 */
export function toDatetimeLocalValue(date: Date | string): string {
  const d = new Date(date);
  return (
    `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}` +
    `T${pad2(d.getHours())}:${pad2(d.getMinutes())}`
  );
}

/** Converts a <input type="datetime-local"> string to a UTC ISO string. */
export function datetimeLocalToIso(value: string): string {
  return new Date(value).toISOString();
}
