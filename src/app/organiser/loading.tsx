import Card from "@/components/ui/Card";

export default function OrganiserLoading() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="h-8 w-56 rounded-control bg-border/80 motion-safe:animate-pulse" />
          <div className="mt-2 h-4 w-72 max-w-full rounded-control bg-border/60 motion-safe:animate-pulse" />
        </div>
        <div className="h-[42px] w-28 rounded-control bg-border/80 motion-safe:animate-pulse" />
      </div>

      <Card className="mt-6 hidden overflow-hidden sm:block">
        <div className="border-b border-border bg-bg px-5 py-3.5">
          <div className="h-4 w-full rounded-control bg-border/70 motion-safe:animate-pulse" />
        </div>
        <div className="divide-y divide-border">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="flex items-center justify-between gap-4 px-5 py-4">
              <div className="h-5 w-48 rounded-control bg-border/80 motion-safe:animate-pulse" />
              <div className="h-5 w-20 rounded-pill bg-border/70 motion-safe:animate-pulse" />
              <div className="h-4 w-36 rounded-control bg-border/60 motion-safe:animate-pulse" />
              <div className="h-6 w-28 rounded-control bg-border/70 motion-safe:animate-pulse" />
              <div className="h-9 w-36 rounded-control bg-border/70 motion-safe:animate-pulse" />
            </div>
          ))}
        </div>
      </Card>

      <ul className="mt-6 space-y-4 sm:hidden">
        {[1, 2, 3].map((i) => (
          <li key={i}>
            <Card className="space-y-3 p-4">
              <div className="flex items-center justify-between">
                <div className="h-5 w-40 rounded-control bg-border/80 motion-safe:animate-pulse" />
                <div className="h-5 w-16 rounded-pill bg-border/70 motion-safe:animate-pulse" />
              </div>
              <div className="h-4 w-44 rounded-control bg-border/60 motion-safe:animate-pulse" />
              <div className="h-6 w-32 rounded-control bg-border/70 motion-safe:animate-pulse" />
              <div className="flex gap-2">
                <div className="h-10 w-16 rounded-control bg-border/70 motion-safe:animate-pulse" />
                <div className="h-10 w-28 rounded-control bg-border/70 motion-safe:animate-pulse" />
              </div>
            </Card>
          </li>
        ))}
      </ul>
    </main>
  );
}
