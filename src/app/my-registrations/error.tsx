"use client";

export default function MyRegistrationsError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="max-w-3xl mx-auto py-16 px-4 text-center">
      <h1 className="text-xl font-bold">Could not load your registrations</h1>
      <p className="mt-2 text-gray-600">
        Something went wrong while loading your registrations.
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-6 min-h-[44px] rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
      >
        Try again
      </button>
    </main>
  );
}
