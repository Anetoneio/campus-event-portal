import type { Metadata } from "next";
import { querySchema } from "../lib/validation/query";
import { eventService } from "../server/services/eventService";
import SearchBar from "../components/SearchBar";
import CategoryChips from "../components/CategoryChips";
import EventCard from "../components/EventCard";
import EmptyState from "../components/EmptyState";
import Link from "next/link";
import { connection } from "next/server";

const PAGE_SIZE = 12;

export const metadata: Metadata = {
  title: "Home",
};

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
    <div className="flex-1">
      <section className="border-b border-border bg-surface">
        <div className="mx-auto max-w-7xl px-4 py-12 text-center sm:px-6 sm:py-16 lg:px-8">
          <h1 className="text-3xl font-bold tracking-tight text-text sm:text-4xl">
            Discover Campus Events
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-base text-muted sm:text-lg">
            Browse upcoming workshops, hackathons, cultural fests, and career sessions across campus.
          </p>
          <div className="mt-8 space-y-5">
            <SearchBar q={input.q} category={categoryValue} />
            <CategoryChips q={input.q} category={categoryValue} />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {events.length === 0 ? (
          <EmptyState />
        ) : (
          <>
            <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {events.map((event) => (
                <EventCard key={event.id} {...event} />
              ))}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6 text-sm text-muted">
              <span>
                Showing {events.length} of {total} {total === 1 ? "event" : "events"}
              </span>
              <div className="flex items-center gap-3">
                {hasPrev && (
                  <Link
                    href={pageLink(input.page - 1)}
                    className="inline-flex min-h-[40px] items-center rounded-control border border-border bg-surface px-3.5 py-2 font-medium text-text hover:bg-bg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                  >
                    &larr; Prev
                  </Link>
                )}
                {hasNext && (
                  <Link
                    href={pageLink(input.page + 1)}
                    className="inline-flex min-h-[40px] items-center rounded-control border border-border bg-surface px-3.5 py-2 font-medium text-text hover:bg-bg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                  >
                    Next &rarr;
                  </Link>
                )}
              </div>
            </div>
          </>
        )}
      </section>
    </div>
  );
}

