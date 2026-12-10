import type { Metadata } from "next";
import Link from "next/link";
import { requireOrganiserPage } from "@/lib/auth/organiserPage";
import { formatEventDate, formatEventTime } from "@/lib/format";
import { eventService } from "@/server/services/eventService";
import { OrganiserForbidden } from "@/components/OrganiserStatusView";
import PublishButton from "@/components/PublishButton";
import Card from "@/components/ui/Card";
import StatusBadge from "@/components/ui/StatusBadge";
import { buttonClasses } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "Organiser Dashboard",
};

function CapacityBar({ registered, capacity }: { registered: number; capacity: number }) {
  const pct = capacity > 0 ? Math.min(100, Math.round((registered / capacity) * 100)) : 0;
  const isFull = registered >= capacity && capacity > 0;
  return (
    <div className="w-full max-w-[140px]">
      <div className="flex items-center justify-between text-xs font-medium text-text">
        <span>
          {registered} / {capacity}
        </span>
        <span className="text-muted">{pct}%</span>
      </div>
      <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-border">
        <div
          className={`h-full rounded-full transition-all ${isFull ? "bg-danger" : "bg-primary"}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export default async function OrganiserDashboardPage() {
  const auth = await requireOrganiserPage();
  if (auth.status === "forbidden") {
    return <OrganiserForbidden />;
  }

  const events = await eventService.listOrganiserEvents(auth.userId);

  return (
    <div className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-text">Organiser Dashboard</h1>
          <p className="mt-1 text-sm text-muted">
            Create, edit, publish, and view registrations for your events.
          </p>
        </div>
        <Link href="/organiser/events/new" className={buttonClasses("primary")}>
          New event
        </Link>
      </div>

      {events.length === 0 ? (
        <Card className="mt-8 border-dashed py-16 px-6 text-center">
          <h2 className="text-lg font-semibold text-text">No events yet.</h2>
          <p className="mt-2 text-sm text-muted">
            Create your first campus event draft to get started.
          </p>
          <Link href="/organiser/events/new" className={buttonClasses("primary", "mt-6")}>
            Create event
          </Link>
        </Card>
      ) : (
        <>
          <Card className="mt-6 hidden overflow-hidden sm:block">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border bg-bg text-xs uppercase tracking-wider text-muted">
                  <tr>
                    <th className="px-5 py-3.5 font-semibold">Title</th>
                    <th className="px-5 py-3.5 font-semibold">Status</th>
                    <th className="px-5 py-3.5 font-semibold">Date &amp; time</th>
                    <th className="px-5 py-3.5 font-semibold">Registrations</th>
                    <th className="px-5 py-3.5 font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {events.map((event) => (
                    <tr key={event.id} className="hover:bg-bg/50 transition-colors">
                      <td className="px-5 py-4 font-semibold text-text">{event.title}</td>
                      <td className="px-5 py-4">
                        <StatusBadge status={event.status} />
                      </td>
                      <td className="px-5 py-4 text-muted">
                        {formatEventDate(event.startsAt)} &bull; {formatEventTime(event.startsAt)}
                      </td>
                      <td className="px-5 py-4">
                        <CapacityBar
                          registered={event.registeredCount}
                          capacity={event.capacity}
                        />
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex flex-wrap items-center gap-2">
                          <Link
                            href={`/organiser/events/${event.id}/edit`}
                            className={buttonClasses("secondary", "min-h-[40px] px-3 py-1.5")}
                          >
                            Edit
                          </Link>
                          <Link
                            href={`/organiser/events/${event.id}/registrations`}
                            className={buttonClasses("secondary", "min-h-[40px] px-3 py-1.5")}
                          >
                            Registrations
                          </Link>
                          <Link
                            href={`/events/${event.id}`}
                            className={buttonClasses("secondary", "min-h-[40px] px-3 py-1.5")}
                          >
                            View
                          </Link>
                          {event.status === "DRAFT" && <PublishButton eventId={event.id} />}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <ul className="mt-6 space-y-4 sm:hidden">
            {events.map((event) => (
              <li key={event.id}>
                <Card className="space-y-3 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="font-semibold text-text">{event.title}</h2>
                    <StatusBadge status={event.status} />
                  </div>
                  <p className="text-sm text-muted">
                    {formatEventDate(event.startsAt)} &bull; {formatEventTime(event.startsAt)}
                  </p>
                  <CapacityBar
                    registered={event.registeredCount}
                    capacity={event.capacity}
                  />
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <Link
                      href={`/organiser/events/${event.id}/edit`}
                      className={buttonClasses("secondary", "min-h-[40px] px-3 py-1.5")}
                    >
                      Edit
                    </Link>
                    <Link
                      href={`/organiser/events/${event.id}/registrations`}
                      className={buttonClasses("secondary", "min-h-[40px] px-3 py-1.5")}
                    >
                      Registrations
                    </Link>
                    <Link
                      href={`/events/${event.id}`}
                      className={buttonClasses("secondary", "min-h-[40px] px-3 py-1.5")}
                    >
                      View
                    </Link>
                    {event.status === "DRAFT" && <PublishButton eventId={event.id} />}
                  </div>
                </Card>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
