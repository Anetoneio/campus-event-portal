import type { Metadata } from "next";
import Link from "next/link";
import { requireOrganiserPage } from "@/lib/auth/organiserPage";
import { OrganiserForbidden } from "@/components/OrganiserStatusView";
import EventForm from "@/components/EventForm";

export const metadata: Metadata = {
  title: "New Event | Campus Event Portal",
};

export default async function NewEventPage() {
  const auth = await requireOrganiserPage();
  if (auth.status === "forbidden") {
    return <OrganiserForbidden />;
  }

  return (
    <main className="max-w-2xl mx-auto w-full py-10 px-4 sm:px-6 lg:px-8">
      <Link href="/organiser" className="text-sm font-medium text-blue-600 hover:underline">
        &larr; Back to dashboard
      </Link>
      <h1 className="mt-4 text-2xl font-bold tracking-tight">New Event</h1>
      <p className="mt-1 text-sm text-gray-600">
        New events start as a draft until you publish them.
      </p>
      <EventForm mode="create" />
    </main>
  );
}
