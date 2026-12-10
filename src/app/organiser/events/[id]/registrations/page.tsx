import type { Metadata } from "next";
import Link from "next/link";
import { AppError } from "@/lib/errors";
import { requireOrganiserPage } from "@/lib/auth/organiserPage";
import { formatEventDate, formatEventTime } from "@/lib/format";
import { eventService } from "@/server/services/eventService";
import Card from "@/components/ui/Card";
import { buttonClasses } from "@/components/ui/Button";
import {
  OrganiserForbidden,
  OrganiserNotFound,
} from "@/components/OrganiserStatusView";

export const metadata: Metadata = {
  title: "Event Registrations | Campus Event Portal",
};

export default async function EventRegistrationsPage({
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
  let registrations;
  try {
    event = await eventService.getOrganiserEvent(id, auth.userId);
    registrations = await eventService.listEventRegistrations(id, auth.userId);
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
    <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/organiser"
        className="inline-flex min-h-[40px] items-center rounded-control text-sm font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
      >
        &larr; Back to dashboard
      </Link>
      <h1 className="mt-4 text-2xl font-bold tracking-tight text-text">{event.title}</h1>
      <p className="mt-1 text-sm text-muted">
        {registrations.length} of {event.capacity} registered
      </p>

      {registrations.length === 0 ? (
        <Card className="mt-8 border-dashed py-16 px-6 text-center">
          <h2 className="text-lg font-semibold text-text">No registrations yet</h2>
          <p className="mt-2 text-sm text-muted">
            Active student registrations for this event will appear here.
          </p>
          <Link href="/organiser" className={buttonClasses("secondary", "mt-6")}>
            Back to dashboard
          </Link>
        </Card>
      ) : (
        <>
          <Card className="mt-6 hidden overflow-hidden sm:block">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border bg-bg text-xs uppercase tracking-wider text-muted">
                  <tr>
                    <th className="px-5 py-3.5 font-semibold">Name</th>
                    <th className="px-5 py-3.5 font-semibold">Email</th>
                    <th className="px-5 py-3.5 font-semibold">Registered at</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {registrations.map((reg) => (
                    <tr key={reg.email} className="hover:bg-bg/50 transition-colors">
                      <td className="px-5 py-3.5 font-medium text-text">{reg.name}</td>
                      <td className="px-5 py-3.5 text-muted">{reg.email}</td>
                      <td className="px-5 py-3.5 text-muted">
                        {formatEventDate(reg.registeredAt)} &bull; {formatEventTime(reg.registeredAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <ul className="mt-6 space-y-3 sm:hidden">
            {registrations.map((reg) => (
              <li key={reg.email}>
                <Card className="space-y-1 p-4">
                  <p className="font-semibold text-text">{reg.name}</p>
                  <p className="break-all text-sm text-muted">{reg.email}</p>
                  <p className="text-xs text-muted">
                    {formatEventDate(reg.registeredAt)} &bull; {formatEventTime(reg.registeredAt)}
                  </p>
                </Card>
              </li>
            ))}
          </ul>
        </>
      )}
    </main>
  );
}
