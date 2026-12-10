"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { datetimeLocalToIso } from "@/lib/format";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import {
  Field,
  Input,
  fieldDescribedBy,
  inputClassName,
} from "@/components/ui/Field";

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
    <Card className="mt-6 p-6 sm:p-8">
      <form onSubmit={handleSubmit} className="space-y-5">
        {generalError && (
          <div
            role="alert"
            className="rounded-control border border-red-200 bg-danger-bg p-3 text-sm text-danger"
          >
            {generalError}
          </div>
        )}

        <Field id="event-title" label="Title" error={fieldErrors.title}>
          <Input
            id="event-title"
            name="title"
            type="text"
            required
            hasError={Boolean(fieldErrors.title)}
            aria-describedby={fieldDescribedBy("event-title", fieldErrors.title)}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </Field>

        <Field id="event-description" label="Description" error={fieldErrors.description}>
          <textarea
            id="event-description"
            name="description"
            rows={4}
            required
            aria-describedby={fieldDescribedBy("event-description", fieldErrors.description)}
            aria-invalid={Boolean(fieldErrors.description) || undefined}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className={inputClassName(Boolean(fieldErrors.description), "min-h-[112px] py-2.5")}
          />
        </Field>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field id="event-category" label="Category" error={fieldErrors.category}>
            <select
              id="event-category"
              name="category"
              aria-describedby={fieldDescribedBy("event-category", fieldErrors.category)}
              aria-invalid={Boolean(fieldErrors.category) || undefined}
              value={category}
              onChange={(e) => setCategory(e.target.value as EventFormValues["category"])}
              className={inputClassName(Boolean(fieldErrors.category))}
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </Field>

          <Field id="event-capacity" label="Capacity" error={fieldErrors.capacity}>
            <Input
              id="event-capacity"
              name="capacity"
              type="number"
              min={1}
              max={5000}
              required
              hasError={Boolean(fieldErrors.capacity)}
              aria-describedby={fieldDescribedBy("event-capacity", fieldErrors.capacity)}
              value={capacity}
              onChange={(e) => setCapacity(e.target.value)}
            />
          </Field>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field id="event-venue" label="Venue" error={fieldErrors.venue}>
            <Input
              id="event-venue"
              name="venue"
              type="text"
              required
              hasError={Boolean(fieldErrors.venue)}
              aria-describedby={fieldDescribedBy("event-venue", fieldErrors.venue)}
              value={venue}
              onChange={(e) => setVenue(e.target.value)}
            />
          </Field>

          <Field id="event-startsAt" label="Date and time" error={fieldErrors.startsAt}>
            <Input
              id="event-startsAt"
              name="startsAt"
              type="datetime-local"
              required
              hasError={Boolean(fieldErrors.startsAt)}
              aria-describedby={fieldDescribedBy("event-startsAt", fieldErrors.startsAt)}
              value={startsAt}
              onChange={(e) => setStartsAt(e.target.value)}
            />
          </Field>
        </div>

        <div className="pt-2">
          <Button type="submit" loading={submitting} className="min-h-[44px] px-6">
            {submitting
              ? mode === "create"
                ? "Creating..."
                : "Saving..."
              : mode === "create"
                ? "Create event"
                : "Save changes"}
          </Button>
        </div>
      </form>
    </Card>
  );
}
