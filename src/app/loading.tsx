import { SkeletonGrid } from "@/components/Skeletons";

export default function Loading() {
  return (
    <main className="flex-1">
      <section className="border-b border-border bg-surface">
        <div className="mx-auto max-w-7xl px-4 py-12 text-center sm:px-6 sm:py-16 lg:px-8">
          <div className="mx-auto h-9 w-72 max-w-full rounded-control bg-border/80 motion-safe:animate-pulse sm:h-10 sm:w-96" />
          <div className="mx-auto mt-3 h-5 w-80 max-w-full rounded-control bg-border/60 motion-safe:animate-pulse sm:w-[32rem]" />
          <div className="mx-auto mt-8 flex max-w-xl flex-col gap-2.5 sm:flex-row">
            <div className="h-[44px] flex-1 rounded-control bg-border/70 motion-safe:animate-pulse" />
            <div className="h-[44px] w-full rounded-control bg-border/80 motion-safe:animate-pulse sm:w-28" />
          </div>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="h-10 w-20 rounded-pill bg-border/70 motion-safe:animate-pulse"
              />
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <SkeletonGrid count={6} />
      </section>
    </main>
  );
}
