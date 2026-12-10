import Card from "@/components/ui/Card";

export default function MyRegistrationsLoading() {
  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
      <div className="h-8 w-48 rounded-control bg-border/80 motion-safe:animate-pulse" />
      <div className="mt-2 h-4 w-64 rounded-control bg-border/60 motion-safe:animate-pulse" />
      <ul className="mt-6 space-y-4">
        {[1, 2, 3].map((i) => (
          <li key={i}>
            <Card className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex-1 space-y-2.5">
                <div className="h-5 w-20 rounded-pill bg-border/80 motion-safe:animate-pulse" />
                <div className="h-6 w-2/3 rounded-control bg-border/80 motion-safe:animate-pulse" />
                <div className="h-4 w-1/2 rounded-control bg-border/60 motion-safe:animate-pulse" />
              </div>
              <div className="h-[42px] w-full rounded-control bg-border/70 motion-safe:animate-pulse sm:w-44" />
            </Card>
          </li>
        ))}
      </ul>
    </main>
  );
}
