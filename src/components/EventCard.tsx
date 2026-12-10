import Link from "next/link";
import Card from "@/components/ui/Card";
import CategoryBadge from "@/components/ui/CategoryBadge";
import SeatsBadge from "@/components/ui/SeatsBadge";

type EventCardProps = {
  id: string;
  title: string;
  description: string;
  category: string;
  venue: string;
  startsAt: Date | string;
  seatsLeft: number;
};

function formatDateTime(value: Date | string) {
  return new Date(value).toLocaleString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function EventCard({
  id,
  title,
  description,
  category,
  venue,
  startsAt,
  seatsLeft,
}: EventCardProps) {
  return (
    <Card hover className="flex h-full flex-col p-5">
      <Link
        href={`/events/${id}`}
        className="group flex flex-1 flex-col rounded-control focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
      >
        <div className="flex items-center justify-between gap-2">
          <CategoryBadge category={category} />
          <SeatsBadge seatsLeft={seatsLeft} />
        </div>

        <h2 className="mt-3 text-lg font-semibold leading-snug text-text group-hover:text-primary transition-colors">
          {title}
        </h2>

        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted">
          {description}
        </p>

        <dl className="mt-auto space-y-1.5 pt-4 text-xs text-muted border-t border-border/70">
          <div className="flex items-center gap-1.5">
            <svg
              className="h-3.5 w-3.5 shrink-0"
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
            <dt className="sr-only">Date and time</dt>
            <dd>{formatDateTime(startsAt)}</dd>
          </div>
          <div className="flex items-center gap-1.5">
            <svg
              className="h-3.5 w-3.5 shrink-0"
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
            <dt className="sr-only">Venue</dt>
            <dd className="truncate">{venue}</dd>
          </div>
        </dl>
      </Link>
    </Card>
  );
}
