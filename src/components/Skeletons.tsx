import Card from "@/components/ui/Card";

export function SkeletonCard() {
  return (
    <Card className="flex h-full flex-col p-5">
      <div className="flex items-center justify-between gap-2">
        <div className="h-5 w-16 rounded-pill bg-border/80 motion-safe:animate-pulse" />
        <div className="h-5 w-20 rounded-pill bg-border/80 motion-safe:animate-pulse" />
      </div>
      <div className="mt-3 h-6 w-3/4 rounded-control bg-border/80 motion-safe:animate-pulse" />
      <div className="mt-2 space-y-2">
        <div className="h-4 w-full rounded-control bg-border/60 motion-safe:animate-pulse" />
        <div className="h-4 w-5/6 rounded-control bg-border/60 motion-safe:animate-pulse" />
      </div>
      <div className="mt-auto space-y-2 border-t border-border/70 pt-4">
        <div className="h-3.5 w-2/3 rounded-control bg-border/60 motion-safe:animate-pulse" />
        <div className="h-3.5 w-1/2 rounded-control bg-border/60 motion-safe:animate-pulse" />
      </div>
    </Card>
  );
}

export function SkeletonGrid({ count = 6 }: { count?: number } = {}) {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  );
}
