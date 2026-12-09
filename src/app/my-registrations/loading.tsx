export default function MyRegistrationsLoading() {
  return (
    <main className="max-w-4xl mx-auto w-full py-10 px-4 sm:px-6 lg:px-8">
      <div className="h-8 w-48 rounded bg-gray-200 animate-pulse" />
      <div className="mt-2 h-4 w-64 rounded bg-gray-200 animate-pulse" />
      <div className="mt-6 space-y-4">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-24 rounded-lg border border-gray-200 bg-gray-100 animate-pulse"
          />
        ))}
      </div>
    </main>
  );
}
