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
    <main className="max-w-2xl mx-auto w-full py-10 px-4 sm:px-6 lg:px-8">
      <Link href="/organiser" className="text-sm font-medium text-blue-600 hover:underline">
        &larr; Back to dashboard
      </Link>
      <h1 className="mt-4 text-2xl font-bold tracking-tight">New Event</h1>
      <p className="mt-1 text-sm text-gray-600">
        New events start as a draft until you publish them.
      </p>
      <Suspense fallback={<div className="mt-6 h-64 rounded-lg bg-gray-100 animate-pulse" />}>
        <NewEventContent />
      </Suspense>
    </main>
  );
}
