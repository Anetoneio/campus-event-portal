import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AppError } from "@/lib/errors";
import { requireOrganiserPage } from "@/lib/auth/organiserPage";
import { toDatetimeLocalValue } from "@/lib/format";
import { eventService } from "@/server/services/eventService";
import {
  OrganiserForbidden,
  OrganiserNotFound,
} from "@/components/OrganiserStatusView";
import EventForm from "@/components/EventForm";

export const metadata: Metadata = {
  title: "Edit Event | Campus Event Portal",
};

async function EditEventContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const auth = await requireOrganiserPage();
  if (auth.status === "forbidden") {
    return <OrganiserForbidden />;
  }

  const { id } = await params;

  let event;
  try {
    event = await eventService.getOrganiserEvent(id, auth.userId);
  } catch (err) {
    if (err instanceof AppError && err.status === 403) {
      return <OrganiserForbidden />;
    }
    if (err instanceof AppError && err.status === 404) {
      return <OrganiserNotFound />;
    }
    throw err;
  }

  return (
    <EventForm
      mode="edit"
      eventId={event.id}
      initialValues={{
        title: event.title,
        description: event.description,
        category: event.category,
        venue: event.venue,
        startsAt: toDatetimeLocalValue(event.startsAt),
        capacity: event.capacity,
      }}
    />
  );
}

export default function EditEventPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/organiser"
        className="inline-flex min-h-[40px] items-center rounded-control text-sm font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
      >
        &larr; Back to dashboard
      </Link>
      <h1 className="mt-4 text-2xl font-bold tracking-tight text-text">Edit Event</h1>
      <p className="mt-1 text-sm text-muted">
        Update event details. Capacity cannot be lowered below active registrations.
      </p>
      <Suspense fallback={<div className="mt-6 h-64 animate-pulse rounded-card bg-border/60" />}>
        <EditEventContent params={params} />
      </Suspense>
    </main>
  );
}
