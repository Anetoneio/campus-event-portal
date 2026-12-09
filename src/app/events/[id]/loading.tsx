export default function Loading() {
  return (
    <div className="max-w-2xl mx-auto py-10 px-4 sm:px-6 lg:px-8">
      <div className="h-4 bg-gray-200 rounded w-1/3 animate-pulse mb-2"></div>
      <div className="h-4 bg-gray-200 rounded w-1/6 animate-pulse mb-4"></div>
      <div className="h-4 bg-gray-200 rounded w-full animate-pulse mb-3"></div>
      <div className="h-32 bg-gray-100 rounded animate-pulse"></div>
      <div className="h-12 bg-gray-200 rounded w-1/3 animate-pulse mt-6"></div>
    </div>
  );
}
