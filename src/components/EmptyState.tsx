"use client";

import { usePathname, useRouter } from "next/navigation";

export default function EmptyState() {
  const pathname = usePathname();
  const router = useRouter();

  return (
    <section className="flex flex-col items-center justify-center py-20 text-center">
      <h2 className="text-lg font-semibold">No events match your filters.</h2>
      <p className="mt-2 text-gray-600">Try broadening your search or clearing the filters.</p>
      <button
        onClick={() => router.replace(pathname)}
        className="mt-6 rounded-lg border border-blue-600 bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
        Clear filters
      </button>
    </section>
  );
}
