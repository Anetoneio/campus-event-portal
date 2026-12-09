import type { Metadata } from "next";
import Link from "next/link";
import { requireOrganiserPage } from "@/lib/auth/organiserPage";
import { formatEventDate, formatEventTime } from "@/lib/format";
import { eventService } from "@/server/services/eventService";
import { OrganiserForbidden } from "@/components/OrganiserStatusView";
import PublishButton from "@/components/PublishButton";

export const metadata: Metadata = {
  title: "Organiser Dashboard | Campus Event Portal",
};

export default async function OrganiserDashboardPage() {
  const auth = await requireOrganiserPage();
  if (auth.status === "forbidden") {
    return <OrganiserForbidden />;
  }

  const events = await eventService.listOrganiserEvents(auth.userId);

  return (
    <main className="max-w-5xl mx-auto w-full py-10 px-4 sm:px-6 lg:px-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Organiser Dashboard</h1>
          <p className="mt-1 text-sm text-gray-600">
            Create, edit, publish, and view registrations for your events.
          </p>
        </div>
        <Link
          href="/organiser/events/new"
          className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
        >
          New event
        </Link>
      </div>

      {events.length === 0 ? (
        <section className="mt-10 rounded-lg border border-dashed border-gray-300 py-16 px-6 text-center">
          <h2 className="text-lg font-semibold">No events yet.</h2>
          <p className="mt-2 text-gray-600">
            Create your first campus event draft to get started.
          </p>
          <Link
            href="/organiser/events/new"
            className="mt-6 inline-flex min-h-[44px] items-center rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            New event
          </Link>
        </section>
      ) : (
        <>
          <div className="mt-6 hidden sm:block overflow-x-auto rounded-lg border border-gray-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase text-gray-600">
                <tr>
                  <th className="px-4 py-3 font-semibold">Title</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Date &amp; time</th>
                  <th className="px-4 py-3 font-semibold">Registrations</th>
                  <th className="px-4 py-3 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {events.map((event) => (
                  <tr key={event.id}>
                    <td className="px-4 py-3 font-medium text-gray-900">
                      {event.title}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={
                          event.status === "PUBLISHED"
                            ? "inline-block rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-800"
                            : "inline-block rounded-full bg-yellow-100 px-2.5 py-0.5 text-xs font-medium text-yellow-800"
                        }
                      >
                        {event.status === "PUBLISHED" ? "Published" : "Draft"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      {formatEventDate(event.startsAt)} • {formatEventTime(event.startsAt)}
                    </td>
                    <td className="px-4 py-3 text-gray-700">
                      {event.registeredCount} / {event.capacity}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          href={`/organiser/events/${event.id}/edit`}
                          className="inline-flex min-h-[40px] items-center rounded-lg border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
                        >
                          Edit
                        </Link>
                        <Link
                          href={`/organiser/events/${event.id}/registrations`}
                          className="inline-flex min-h-[40px] items-center rounded-lg border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
                        >
                          Registrations
                        </Link>
                        {event.status === "DRAFT" && <PublishButton eventId={event.id} />}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <ul className="mt-6 space-y-4 sm:hidden">
            {events.map((event) => (
              <li
                key={event.id}
                className="rounded-lg border border-gray-200 bg-white p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <h2 className="font-semibold text-gray-900">{event.title}</h2>
                  <span
                    className={
                      event.status === "PUBLISHED"
                        ? "shrink-0 rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-800"
                        : "shrink-0 rounded-full bg-yellow-100 px-2.5 py-0.5 text-xs font-medium text-yellow-800"
                    }
                  >
                    {event.status === "PUBLISHED" ? "Published" : "Draft"}
                  </span>
                </div>
                <p className="text-sm text-gray-600">
                  {formatEventDate(event.startsAt)} • {formatEventTime(event.startsAt)}
                </p>
                <p className="text-sm text-gray-700">
                  {event.registeredCount} / {event.capacity} registered
                </p>
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <Link
                    href={`/organiser/events/${event.id}/edit`}
                    className="inline-flex min-h-[40px] items-center rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                  >
                    Edit
                  </Link>
                  <Link
                    href={`/organiser/events/${event.id}/registrations`}
                    className="inline-flex min-h-[40px] items-center rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                  >
                    Registrations
                  </Link>
                  {event.status === "DRAFT" && <PublishButton eventId={event.id} />}
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </main>
  );
}
