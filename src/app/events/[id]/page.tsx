import Link from "next/link";
import { cookies } from "next/headers";
import { verifyToken } from "@/lib/auth/session";
import { eventService } from "@/server/services/eventService";
import { AppError } from "@/lib/errors";
import RegisterButton from "@/components/RegisterButton";
import Card from "@/components/ui/Card";
import CategoryBadge from "@/components/ui/CategoryBadge";
import SeatsBadge from "@/components/ui/SeatsBadge";

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  // Optional session: owners can see their own drafts; everyone else sees published only.
  const cookieStore = await cookies();
  const token = cookieStore.get("session")?.value;
  let viewerUserId: string | undefined;
  let viewerRole: string | undefined;
  if (token) {
    const session = await verifyToken(token);
    if (session) {
      viewerUserId = session.userId;
      viewerRole = session.role;
    }
  }

  let event: Awaited<ReturnType<typeof eventService.getEventById>>;
  try {
    event = await eventService.getEventById(id, viewerUserId);
  } catch (err) {
    if (err instanceof AppError && err.status === 404) {
      return (
        <main className="mx-auto max-w-3xl px-4 py-20 text-center">
          <Card className="p-8">
            <h1 className="text-xl font-bold text-text">Event not found</h1>
            <p className="mt-2 text-sm text-muted">
              This event is not published, does not exist, or you are not its organiser.
            </p>
            <Link
              href="/"
              className="mt-6 inline-flex min-h-[42px] items-center rounded-control bg-primary px-5 py-2 text-sm font-semibold text-white hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
            >
              Back to events
            </Link>
          </Card>
        </main>
      );
    }
    throw err;
  }

  const full = event.seatsLeft <= 0;
  const closed = new Date(event.startsAt) <= new Date();
  const formattedDate = new Date(event.startsAt).toLocaleString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <Link
        href="/"
        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-control text-sm font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
      >
        &larr; Back to events
      </Link>

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        <article className="lg:col-span-8">
          <Card className="p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-2.5">
              <CategoryBadge category={event.category} />
              <SeatsBadge seatsLeft={event.seatsLeft} />
            </div>

            <h1 className="mt-4 text-2xl font-bold tracking-tight text-text sm:text-3xl">
              {event.title}
            </h1>

            <dl className="mt-5 grid grid-cols-1 gap-3 border-y border-border py-4 text-sm text-muted sm:grid-cols-2">
              <div className="flex items-center gap-2.5">
                <svg
                  className="h-4 w-4 shrink-0 text-primary"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
                <div>
                  <dt className="sr-only">Date and time</dt>
                  <dd className="font-medium text-text">{formattedDate}</dd>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <svg
                  className="h-4 w-4 shrink-0 text-primary"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                  <circle cx="12" cy="10" r="3" />
                </svg>
                <div>
                  <dt className="sr-only">Venue</dt>
                  <dd className="font-medium text-text">{event.venue}</dd>
                </div>
              </div>
            </dl>

            <div className="mt-6">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-muted">
                About this event
              </h2>
              <p className="mt-3 whitespace-pre-line text-base leading-relaxed text-text">
                {event.description}
              </p>
            </div>
          </Card>
        </article>

        <aside className="lg:col-span-4 lg:sticky lg:top-24">
          <Card className="p-6">
            <h2 className="text-base font-semibold text-text">Reserve your seat</h2>
            <p className="mt-1 text-sm text-muted">
              {closed
                ? "This event has already started."
                : full
                  ? "All seats are currently taken."
                  : `${event.seatsLeft} of ${event.capacity} seats remaining.`}
            </p>

            <div className="mt-4 flex items-center justify-between rounded-control border border-border bg-bg px-3.5 py-2.5 text-sm">
              <span className="text-muted">Availability</span>
              <SeatsBadge seatsLeft={event.seatsLeft} />
            </div>

            <div className="mt-5">
              <RegisterButton
                eventId={event.id}
                isSignedIn={Boolean(viewerUserId)}
                userRole={viewerRole}
                isRegistered={Boolean(event.myRegistration)}
                isFull={full}
                isClosed={closed}
              />
            </div>
          </Card>
        </aside>
      </div>
    </main>
  );
}
