import Card from "@/components/ui/Card";

export default function EventDetailLoading() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <div className="h-10 w-32 rounded-control bg-border/70 motion-safe:animate-pulse" />

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-8">
          <Card className="p-6 sm:p-8">
            <div className="flex gap-2.5">
              <div className="h-5 w-16 rounded-pill bg-border/80 motion-safe:animate-pulse" />
              <div className="h-5 w-24 rounded-pill bg-border/80 motion-safe:animate-pulse" />
            </div>
            <div className="mt-4 h-8 w-3/4 rounded-control bg-border/80 motion-safe:animate-pulse sm:h-9" />
            <div className="mt-5 grid grid-cols-1 gap-3 border-y border-border py-4 sm:grid-cols-2">
              <div className="h-5 w-48 rounded-control bg-border/60 motion-safe:animate-pulse" />
              <div className="h-5 w-40 rounded-control bg-border/60 motion-safe:animate-pulse" />
            </div>
            <div className="mt-6 space-y-3">
              <div className="h-4 w-32 rounded-control bg-border/70 motion-safe:animate-pulse" />
              <div className="h-4 w-full rounded-control bg-border/60 motion-safe:animate-pulse" />
              <div className="h-4 w-full rounded-control bg-border/60 motion-safe:animate-pulse" />
              <div className="h-4 w-2/3 rounded-control bg-border/60 motion-safe:animate-pulse" />
            </div>
          </Card>
        </div>

        <aside className="lg:col-span-4">
          <Card className="p-6">
            <div className="h-5 w-36 rounded-control bg-border/80 motion-safe:animate-pulse" />
            <div className="mt-2 h-4 w-48 rounded-control bg-border/60 motion-safe:animate-pulse" />
            <div className="mt-4 h-11 w-full rounded-control bg-border/60 motion-safe:animate-pulse" />
            <div className="mt-5 h-11 w-full rounded-control bg-border/80 motion-safe:animate-pulse" />
          </Card>
        </aside>
      </div>
    </main>
  );
}
