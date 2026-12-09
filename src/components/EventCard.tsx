import Link from "next/link";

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
  const full = seatsLeft <= 0;
  return (
    <article className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm flex flex-col h-full">
      <Link href={`/events/${id}`} className="block">
        <h3 className="font-semibold">{title}</h3>
        <p className="text-xs text-blue-600 uppercase tracking-wider font-medium">{category}</p>
        <p className="mt-1 text-sm text-gray-600">
          {formatDateTime(startsAt)} • {venue}
        </p>
        <p className="mt-3 line-clamp-2 text-gray-700">{description}</p>
      </Link>
      <footer className="mt-auto pt-4 flex items-center justify-between">
        <span
          className={`text-sm font-semibold ${full ? "text-red-600" : "text-green-600"}`}
        >
          {full ? "Full" : `${seatsLeft} seats left`}
        </span>
      </footer>
    </article>
  );
}
