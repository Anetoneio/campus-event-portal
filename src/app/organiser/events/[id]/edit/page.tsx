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
    <main className="max-w-2xl mx-auto w-full py-10 px-4 sm:px-6 lg:px-8">
      <Link href="/organiser" className="text-sm font-medium text-blue-600 hover:underline">
        &larr; Back to dashboard
      </Link>
      <h1 className="mt-4 text-2xl font-bold tracking-tight">Edit Event</h1>
      <p className="mt-1 text-sm text-gray-600">
        Update event details. Capacity cannot be lowered below active registrations.
      </p>
      <Suspense fallback={<div className="mt-6 h-64 rounded-lg bg-gray-100 animate-pulse" />}>
        <EditEventContent params={params} />
      </Suspense>
    </main>
  );
}
