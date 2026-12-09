"use client";

export default function Error({ reset }: { reset: () => void }) {
  // Friendly message only; no stack trace is leaked to the client (see 04-API.md / .clinerules rule 7).
  return (
    <div className="max-w-7xl mx-auto py-20 px-4 text-center">
      <h2 className="text-lg font-semibold">Something went wrong</h2>
      <p className="mt-2 text-gray-600">Please try again.</p>
      <button
        onClick={() => reset()}
        className="mt-6 rounded-lg border border-blue-600 bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
        Try again
      </button>
    </div>
  );
}
