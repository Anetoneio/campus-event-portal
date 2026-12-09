export function SkeletonCard() {
  return (
    <article className="rounded-lg border border-gray-200 bg-white p-5">
      <div className="h-4 bg-gray-200 rounded w-3/4 animate-pulse"></div>
      <div className="mt-3 h-4 bg-gray-200 rounded w-1/2 animate-pulse"></div>
      <div className="mt-3 h-4 bg-gray-200 rounded w-1/3 animate-pulse"></div>
      <div className="mt-4 h-16 bg-gray-100 rounded animate-pulse"></div>
    </article>
  );
}

export function SkeletonGrid({ count = 6 }: { count?: number } = {}) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  );
}
