import type { Metadata } from "next";
import { cookies } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { verifyToken } from "@/lib/auth/session";
import { registrationService } from "@/server/services/registrationService";
import RegisterButton from "@/components/RegisterButton";
import Card from "@/components/ui/Card";
import CategoryBadge from "@/components/ui/CategoryBadge";
import { buttonClasses } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "My Registrations",
};

export default async function MyRegistrationsPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("session")?.value;
  const session = token ? await verifyToken(token) : null;

  if (!session) {
    redirect("/login");
  }

  if (session.role !== "STUDENT") {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16 text-center">
        <Card className="p-8">
          <h1 className="text-xl font-bold text-text">Student registrations only</h1>
          <p className="mt-2 text-sm text-muted">
            Only student accounts can register for events.
          </p>
          <Link href="/" className={buttonClasses("primary", "mt-6")}>
            Back to events
          </Link>
        </Card>
      </main>
    );
  }

  const registrations = await registrationService.listMyRegistrations(session.userId);

  return (
    <div className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold tracking-tight text-text">My Registrations</h1>
      <p className="mt-1 text-sm text-muted">
        Events you are currently registered for.
      </p>

      {registrations.length === 0 ? (
        <Card className="mt-8 border-dashed py-16 px-6 text-center">
          <h2 className="text-lg font-semibold text-text">No registrations yet.</h2>
          <p className="mt-2 text-sm text-muted">
            Browse upcoming campus events and reserve your seat.
          </p>
          <Link href="/" className={buttonClasses("primary", "mt-6")}>
            Browse events
          </Link>
        </Card>
      ) : (
        <ul className="mt-6 space-y-4">
          {registrations.map((reg) => {
            const closed = new Date(reg.event.startsAt) <= new Date();
            return (
              <li key={reg.id}>
                <Card className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <CategoryBadge category={reg.event.category} />
                    <Link
                      href={`/events/${reg.event.id}`}
                      className="mt-2 block text-lg font-semibold text-text hover:text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 rounded-sm"
                    >
                      {reg.event.title}
                    </Link>
                    <p className="mt-1 text-sm text-muted">
                      {new Date(reg.event.startsAt).toLocaleString(undefined, {
                        weekday: "short",
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}{" "}
                      &bull; {reg.event.venue}
                    </p>
                  </div>
                  <div className="shrink-0 sm:w-44">
                    <RegisterButton
                      eventId={reg.event.id}
                      isSignedIn={true}
                      userRole="STUDENT"
                      isRegistered={true}
                      isFull={false}
                      isClosed={closed}
                    />
                  </div>
                </Card>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
