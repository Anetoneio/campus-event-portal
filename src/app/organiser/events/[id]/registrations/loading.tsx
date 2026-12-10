import Card from "@/components/ui/Card";

export default function EventRegistrationsLoading() {
  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
      <div className="h-10 w-36 rounded-control bg-border/70 motion-safe:animate-pulse" />
      <div className="mt-4 h-8 w-64 max-w-full rounded-control bg-border/80 motion-safe:animate-pulse" />
      <div className="mt-2 h-4 w-40 rounded-control bg-border/60 motion-safe:animate-pulse" />

      <Card className="mt-6 hidden overflow-hidden sm:block">
        <div className="border-b border-border bg-bg px-5 py-3.5">
          <div className="h-4 w-full rounded-control bg-border/70 motion-safe:animate-pulse" />
        </div>
        <div className="divide-y divide-border">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="grid grid-cols-3 gap-4 px-5 py-3.5">
              <div className="h-4 w-32 rounded-control bg-border/80 motion-safe:animate-pulse" />
              <div className="h-4 w-48 rounded-control bg-border/60 motion-safe:animate-pulse" />
              <div className="h-4 w-36 rounded-control bg-border/60 motion-safe:animate-pulse" />
            </div>
          ))}
        </div>
      </Card>

      <ul className="mt-6 space-y-3 sm:hidden">
        {[1, 2, 3].map((i) => (
          <li key={i}>
            <Card className="space-y-2 p-4">
              <div className="h-5 w-36 rounded-control bg-border/80 motion-safe:animate-pulse" />
              <div className="h-4 w-52 rounded-control bg-border/60 motion-safe:animate-pulse" />
              <div className="h-3.5 w-32 rounded-control bg-border/60 motion-safe:animate-pulse" />
            </Card>
          </li>
        ))}
      </ul>
    </main>
  );
}
