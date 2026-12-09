import type { Metadata } from "next";
import Link from "next/link";
import { AppError } from "@/lib/errors";
import { requireOrganiserPage } from "@/lib/auth/organiserPage";
import { formatEventDate, formatEventTime } from "@/lib/format";
import { eventService } from "@/server/services/eventService";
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
    <main className="max-w-4xl mx-auto w-full py-10 px-4 sm:px-6 lg:px-8">
      <Link href="/organiser" className="text-sm font-medium text-blue-600 hover:underline">
        &larr; Back to dashboard
      </Link>
      <h1 className="mt-4 text-2xl font-bold tracking-tight">{event.title}</h1>
      <p className="mt-1 text-sm text-gray-600">
        {registrations.length} of {event.capacity} registered
      </p>

      {registrations.length === 0 ? (
        <section className="mt-10 rounded-lg border border-dashed border-gray-300 py-16 px-6 text-center">
          <h2 className="text-lg font-semibold">No registrations yet</h2>
          <p className="mt-2 text-gray-600">
            Active student registrations for this event will appear here.
          </p>
        </section>
      ) : (
        <>
          <div className="mt-6 hidden sm:block overflow-x-auto rounded-lg border border-gray-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase text-gray-600">
                <tr>
                  <th className="px-4 py-3 font-semibold">Name</th>
                  <th className="px-4 py-3 font-semibold">Email</th>
                  <th className="px-4 py-3 font-semibold">Registered at</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {registrations.map((reg) => (
                  <tr key={reg.email}>
                    <td className="px-4 py-3 font-medium text-gray-900">{reg.name}</td>
                    <td className="px-4 py-3 text-gray-600">{reg.email}</td>
                    <td className="px-4 py-3 text-gray-600">
                      {formatEventDate(reg.registeredAt)} • {formatEventTime(reg.registeredAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <ul className="mt-6 space-y-3 sm:hidden">
            {registrations.map((reg) => (
              <li
                key={reg.email}
                className="rounded-lg border border-gray-200 bg-white p-4 space-y-1"
              >
                <p className="font-semibold text-gray-900">{reg.name}</p>
                <p className="text-sm text-gray-600 break-all">{reg.email}</p>
                <p className="text-xs text-gray-500">
                  {formatEventDate(reg.registeredAt)} • {formatEventTime(reg.registeredAt)}
                </p>
              </li>
            ))}
          </ul>
        </>
      )}
    </main>
  );
}
