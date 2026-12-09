"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { datetimeLocalToIso } from "@/lib/format";

const CATEGORIES = ["TECH", "CULTURAL", "SPORTS", "WORKSHOP", "CAREER"] as const;

export type EventFormValues = {
  title: string;
  description: string;
  category: (typeof CATEGORIES)[number];
  venue: string;
  startsAt: string;
  capacity: number;
};

type EventFormProps = {
  mode: "create" | "edit";
  eventId?: string;
  initialValues?: EventFormValues;
};

const DEFAULT_VALUES: EventFormValues = {
  title: "",
  description: "",
  category: "TECH",
  venue: "",
  startsAt: "",
  capacity: 30,
};

export default function EventForm({ mode, eventId, initialValues }: EventFormProps) {
  const router = useRouter();
  const initial = initialValues ?? DEFAULT_VALUES;

  const [title, setTitle] = useState(initial.title);
  const [description, setDescription] = useState(initial.description);
  const [category, setCategory] = useState<EventFormValues["category"]>(initial.category);
  const [venue, setVenue] = useState(initial.venue);
  const [startsAt, setStartsAt] = useState(initial.startsAt);
  const [capacity, setCapacity] = useState(String(initial.capacity));

  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [generalError, setGeneralError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setFieldErrors({});
    setGeneralError(null);

    try {
      const isoStartsAt = startsAt ? datetimeLocalToIso(startsAt) : "";
      const payload = {
        title,
        description,
        category,
        venue,
        startsAt: isoStartsAt,
        capacity: Number(capacity),
      };

      const url =
        mode === "create"
          ? "/api/organiser/events"
          : `/api/organiser/events/${eventId}`;
      const method = mode === "create" ? "POST" : "PATCH";

      const res = await fetch(url, {
        method,
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => null);
        if (body?.error?.fields) {
          setFieldErrors(body.error.fields);
        } else {
          setGeneralError(body?.error?.message ?? "Could not save event. Please try again.");
        }
        return;
      }

      router.push("/organiser");
      router.refresh();
    } catch {
      setGeneralError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 space-y-5">
      {generalError && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          {generalError}
        </div>
      )}

      <div>
        <label htmlFor="event-title" className="block text-sm font-medium text-gray-900">
          Title
        </label>
        <input
          id="event-title"
          name="title"
          type="text"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="mt-1 block w-full min-h-[44px] rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        {fieldErrors.title && (
          <p className="mt-1 text-sm text-red-600">{fieldErrors.title}</p>
        )}
      </div>

      <div>
        <label htmlFor="event-description" className="block text-sm font-medium text-gray-900">
          Description
        </label>
        <textarea
          id="event-description"
          name="description"
          rows={4}
          required
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        {fieldErrors.description && (
          <p className="mt-1 text-sm text-red-600">{fieldErrors.description}</p>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="event-category" className="block text-sm font-medium text-gray-900">
            Category
          </label>
          <select
            id="event-category"
            name="category"
            value={category}
            onChange={(e) => setCategory(e.target.value as EventFormValues["category"])}
            className="mt-1 block w-full min-h-[44px] rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          {fieldErrors.category && (
            <p className="mt-1 text-sm text-red-600">{fieldErrors.category}</p>
          )}
        </div>

        <div>
          <label htmlFor="event-capacity" className="block text-sm font-medium text-gray-900">
            Capacity
          </label>
          <input
            id="event-capacity"
            name="capacity"
            type="number"
            min={1}
            max={5000}
            required
            value={capacity}
            onChange={(e) => setCapacity(e.target.value)}
            className="mt-1 block w-full min-h-[44px] rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          {fieldErrors.capacity && (
            <p className="mt-1 text-sm text-red-600">{fieldErrors.capacity}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="event-venue" className="block text-sm font-medium text-gray-900">
            Venue
          </label>
          <input
            id="event-venue"
            name="venue"
            type="text"
            required
            value={venue}
            onChange={(e) => setVenue(e.target.value)}
            className="mt-1 block w-full min-h-[44px] rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          {fieldErrors.venue && (
            <p className="mt-1 text-sm text-red-600">{fieldErrors.venue}</p>
          )}
        </div>

        <div>
          <label htmlFor="event-startsAt" className="block text-sm font-medium text-gray-900">
            Date and time
          </label>
          <input
            id="event-startsAt"
            name="startsAt"
            type="datetime-local"
            required
            value={startsAt}
            onChange={(e) => setStartsAt(e.target.value)}
            className="mt-1 block w-full min-h-[44px] rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          {fieldErrors.startsAt && (
            <p className="mt-1 text-sm text-red-600">{fieldErrors.startsAt}</p>
          )}
        </div>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="min-h-[44px] rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
        {submitting
          ? mode === "create"
            ? "Creating..."
            : "Saving..."
          : mode === "create"
            ? "Create event"
            : "Save changes"}
      </button>
    </form>
  );
}
