import { querySchema } from "../lib/validation/query";
import { eventService } from "../server/services/eventService";
import SearchBar from "../components/SearchBar";
import CategoryChips from "../components/CategoryChips";
import EventCard from "../components/EventCard";
import EmptyState from "../components/EmptyState";
import Link from "next/link";
import { connection } from "next/server";

const PAGE_SIZE = 12;

export default async function DirectoryPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;

  // Adjustment per phase prompt: safeParse + fall back to defaults for invalid
  // values (e.g. ?page=abc -> page 1). The API route still parse()'s -> 400.
  const parsed = querySchema.safeParse({
    q: params.q,
    category: params.category,
    page: params.page,
  });
  const input = parsed.success
    ? parsed.data
    : { q: "", category: undefined, page: 1 };

  // Opt into request-time rendering so listPublicEvents() evaluates new Date() per request (BR-1).
  await connection();
  const { events, total } = await eventService.listPublicEvents(input);
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const hasPrev = input.page > 1;
  const hasNext = input.page < totalPages;
  const categoryValue = input.category ?? "";

  function pageLink(page: number) {
    const p = new URLSearchParams();
    if (input.q) p.set("q", input.q);
    if (input.category) p.set("category", input.category);
    p.set("page", String(page));
    return `/?${p.toString()}`;
  }

  return (
    <section className="max-w-7xl mx-auto py-10 px-4 sm:px-6 lg:px-8">
      <h1 className="mb-2 text-2xl font-bold tracking-tight">Campus events</h1>
      <p className="mb-8 text-gray-600">
        Upcoming, published events. Search by title or description and filter by category.
      </p>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
        <aside className="lg:col-span-4 space-y-4">
          <SearchBar q={input.q} category={categoryValue} />
          <CategoryChips q={input.q} category={categoryValue} />
        </aside>

        <div className="lg:col-span-8">
          {events.length === 0 ? (
            <EmptyState />
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                {events.map((event) => (
                  <EventCard key={event.id} {...event} />
                ))}
              </div>
              <div className="flex items-center justify-between text-sm text-gray-600">
                <span>Showing {events.length} of {total} events</span>
                <div className="flex gap-2">
                  {hasPrev && (
                    <Link href={pageLink(input.page - 1)} className="underline hover:text-blue-600">
                      ← Prev
                    </Link>
                  )}
                  {hasNext && (
                    <Link href={pageLink(input.page + 1)} className="underline hover:text-blue-600">
                      Next →
                    </Link>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

