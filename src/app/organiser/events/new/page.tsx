import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { requireOrganiserPage } from "@/lib/auth/organiserPage";
import { OrganiserForbidden } from "@/components/OrganiserStatusView";
import EventForm from "@/components/EventForm";

export const metadata: Metadata = {
  title: "New Event | Campus Event Portal",
};

async function NewEventContent() {
  const auth = await requireOrganiserPage();
  if (auth.status === "forbidden") {
    return <OrganiserForbidden />;
  }
  return <EventForm mode="create" />;
}

export default function NewEventPage() {
  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/organiser"
        className="inline-flex min-h-[40px] items-center rounded-control text-sm font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
      >
        &larr; Back to dashboard
      </Link>
      <h1 className="mt-4 text-2xl font-bold tracking-tight text-text">New Event</h1>
      <p className="mt-1 text-sm text-muted">
        New events start as a draft until you publish them.
      </p>
      <Suspense fallback={<div className="mt-6 h-64 animate-pulse rounded-card bg-border/60" />}>
        <NewEventContent />
      </Suspense>
    </main>
  );
}
