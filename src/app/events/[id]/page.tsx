import { cookies } from "next/headers";
import { verifyToken } from "@/lib/auth/session";
import { eventService } from "@/server/services/eventService";
import { AppError } from "@/lib/errors";
import RegisterButton from "@/components/RegisterButton";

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
        <section className="max-w-7xl mx-auto py-20 px-4 text-center">
          <h2 className="text-lg font-semibold">Event not found.</h2>
          <p className="mt-2 text-gray-600">
            This event is not published, does not exist, or you are not its organiser.
          </p>
        </section>
      );
    }
    throw err;
  }

  const full = event.seatsLeft <= 0;
  const closed = new Date(event.startsAt) <= new Date();

  return (
    <article className="max-w-2xl mx-auto py-10 px-4 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold tracking-tight">{event.title}</h1>
      <p className="text-xs text-blue-600 uppercase tracking-wider font-medium mt-1">
        {event.category}
      </p>
      <p className="mt-2 text-gray-600">
        {new Date(event.startsAt).toLocaleString(undefined, {
          weekday: "short",
          month: "short",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        })} • {event.venue}
      </p>
      <div className="mt-6 text-gray-700">{event.description}</div>

      <div className="mt-6 p-4 rounded-lg border border-gray-200 bg-gray-50">
        <span className={`font-semibold ${full ? "text-red-600" : "text-green-600"}`}>
          {full ? "Full" : `${event.seatsLeft} seats left`}
        </span>
      </div>

      <div className="mt-8 rounded-lg border border-gray-200 bg-white p-6">
        <h3 className="text-sm font-semibold text-gray-900 mb-3">Registration</h3>
        <RegisterButton
          eventId={event.id}
          isSignedIn={Boolean(viewerUserId)}
          userRole={viewerRole}
          isRegistered={Boolean(event.myRegistration)}
          isFull={full}
          isClosed={closed}
        />
      </div>
    </article>
  );
}
