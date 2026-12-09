import { cookies } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { verifyToken } from "@/lib/auth/session";
import { registrationService } from "@/server/services/registrationService";
import RegisterButton from "@/components/RegisterButton";

export default async function MyRegistrationsPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("session")?.value;
  const session = token ? await verifyToken(token) : null;

  if (!session) {
    redirect("/login");
  }

  if (session.role !== "STUDENT") {
    return (
      <main className="max-w-3xl mx-auto py-16 px-4 text-center">
        <h1 className="text-xl font-bold">Student registrations only</h1>
        <p className="mt-2 text-gray-600">
          Only student accounts can register for events.
        </p>
        <Link
          href="/"
          className="mt-6 inline-block rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
        >
          Back to events
        </Link>
      </main>
    );
  }

  const registrations = await registrationService.listMyRegistrations(session.userId);

  return (
    <main className="max-w-4xl mx-auto w-full py-10 px-4 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold tracking-tight">My Registrations</h1>
      <p className="mt-1 text-sm text-gray-600">
        Events you are currently registered for.
      </p>

      {registrations.length === 0 ? (
        <section className="mt-10 rounded-lg border border-dashed border-gray-300 py-16 px-6 text-center">
          <h2 className="text-lg font-semibold">No registrations yet.</h2>
          <p className="mt-2 text-gray-600">
            Browse upcoming campus events and reserve your seat.
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex min-h-[44px] items-center rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Browse events
          </Link>
        </section>
      ) : (
        <ul className="mt-6 space-y-4">
          {registrations.map((reg) => {
            const closed = new Date(reg.event.startsAt) <= new Date();
            return (
              <li
                key={reg.id}
                className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-lg border border-gray-200 bg-white p-5"
              >
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-blue-600">
                    {reg.event.category}
                  </p>
                  <Link
                    href={`/events/${reg.event.id}`}
                    className="mt-1 block text-lg font-semibold hover:underline"
                  >
                    {reg.event.title}
                  </Link>
                  <p className="mt-1 text-sm text-gray-600">
                    {new Date(reg.event.startsAt).toLocaleString(undefined, {
                      weekday: "short",
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}{" "}
                    • {reg.event.venue}
                  </p>
                </div>
                <div className="shrink-0">
                  <RegisterButton
                    eventId={reg.event.id}
                    isSignedIn={true}
                    userRole="STUDENT"
                    isRegistered={true}
                    isFull={false}
                    isClosed={closed}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}
