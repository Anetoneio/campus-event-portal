import Link from "next/link";

export function OrganiserForbidden() {
  return (
    <main className="max-w-3xl mx-auto py-16 px-4 text-center">
      <h1 className="text-xl font-bold">Forbidden: organisers only</h1>
      <p className="mt-2 text-gray-600">
        You do not have permission to access this organiser page.
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex min-h-[44px] items-center rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
      >
        Back to home
      </Link>
    </main>
  );
}

export function OrganiserNotFound() {
  return (
    <main className="max-w-3xl mx-auto py-16 px-4 text-center">
      <h1 className="text-xl font-bold">Event not found</h1>
      <p className="mt-2 text-gray-600">
        The event you are looking for does not exist.
      </p>
      <Link
        href="/organiser"
        className="mt-6 inline-flex min-h-[44px] items-center rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
      >
        Back to dashboard
      </Link>
    </main>
  );
}
