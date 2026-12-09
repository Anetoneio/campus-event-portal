"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

type RegisterButtonProps = {
  eventId: string;
  isSignedIn: boolean;
  userRole?: string;
  isRegistered: boolean;
  isFull: boolean;
  isClosed: boolean;
};

export default function RegisterButton({
  eventId,
  isSignedIn,
  userRole,
  isRegistered,
  isFull,
  isClosed,
}: RegisterButtonProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleAction(method: "POST" | "DELETE") {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/events/${eventId}/register`, { method });
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        setError(body?.error?.message ?? "Something went wrong. Please try again.");
      }
      // Refresh server data rather than guessing optimistic state.
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  if (isClosed) {
    return (
      <button
        type="button"
        disabled
        className="min-h-[44px] rounded-lg bg-gray-200 px-5 py-2.5 text-sm font-medium text-gray-500 cursor-not-allowed"
      >
        Registration closed
      </button>
    );
  }

  if (!isSignedIn) {
    return (
      <Link
        href="/login"
        className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
        Sign in to register
      </Link>
    );
  }

  if (userRole && userRole !== "STUDENT") {
    return (
      <p className="text-sm text-gray-600">
        Only student accounts can register for events.
      </p>
    );
  }

  if (isRegistered) {
    return (
      <div>
        <button
          type="button"
          disabled={loading}
          onClick={() => handleAction("DELETE")}
          className="min-h-[44px] rounded-lg border border-red-600 bg-white px-5 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-red-500"
        >
          {loading ? "Cancelling..." : "Cancel registration"}
        </button>
        {error && (
          <p role="alert" className="mt-2 text-sm text-red-600">
            {error}
          </p>
        )}
      </div>
    );
  }

  if (isFull) {
    return (
      <div>
        <button
          type="button"
          disabled
          className="min-h-[44px] rounded-lg bg-gray-200 px-5 py-2.5 text-sm font-medium text-gray-500 cursor-not-allowed"
        >
          Event full
        </button>
        {error && (
          <p role="alert" className="mt-2 text-sm text-red-600">
            {error}
          </p>
        )}
      </div>
    );
  }

  return (
    <div>
      <button
        type="button"
        disabled={loading}
        onClick={() => handleAction("POST")}
        className="min-h-[44px] rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
        {loading ? "Registering..." : "Register"}
      </button>
      {error && (
        <p role="alert" className="mt-2 text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
