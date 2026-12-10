"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Button, { buttonClasses } from "@/components/ui/Button";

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
  const [status, setStatus] = useState<string | null>(null);

  async function handleAction(method: "POST" | "DELETE") {
    setLoading(true);
    setError(null);
    setStatus(null);
    try {
      const res = await fetch(`/api/events/${eventId}/register`, { method });
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        const msg = body?.error?.message ?? "Something went wrong. Please try again.";
        setError(msg);
        setStatus(msg);
        return;
      }
      if (method === "POST") {
        setStatus("Registered for this event.");
      } else {
        setStatus("Registration cancelled.");
      }
      // Refresh server data rather than guessing optimistic state.
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setStatus("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  if (isClosed) {
    return (
      <>
        <Button variant="secondary" disabled className="w-full">
          Registration closed
        </Button>
        <p role="status" aria-live="polite" className="absolute w-px h-px p-0 overflow-hidden whitespace-pre-wrap border-0">
          Registration is closed for this event.
        </p>
      </>
    );
  }

  if (!isSignedIn) {
    return (
      <>
        <Link href="/login" className={buttonClasses("primary", "w-full")}>
          Sign in to register
        </Link>
        <p role="status" aria-live="polite" className="absolute w-px h-px p-0 overflow-hidden whitespace-pre-wrap border-0">
          Please sign in to register for events.
        </p>
      </>
    );
  }

  if (userRole && userRole !== "STUDENT") {
    return (
      <>
        <p className="rounded-control border border-border bg-bg p-3 text-sm text-muted">
          Only student accounts can register for events.
        </p>
        <p role="status" aria-live="polite" className="absolute w-px h-px p-0 overflow-hidden whitespace-pre-wrap border-0">
          Only student accounts can register for events.
        </p>
      </>
    );
  }

  if (isRegistered) {
    return (
      <div>
        <Button
          variant="danger"
          loading={loading}
          onClick={() => handleAction("DELETE")}
          className="w-full"
        >
          {loading ? "Cancelling..." : "Cancel registration"}
        </Button>
        {error && (
          <p role="alert" className="mt-2 text-sm text-danger">
            {error}
          </p>
        )}
        {status && (
          <p role="status" aria-live="polite" className="mt-2 text-sm text-muted">
            {status}
          </p>
        )}
      </div>
    );
  }

  if (isFull) {
    return (
      <div>
        <Button variant="secondary" disabled className="w-full">
          Event full
        </Button>
        <p role="status" aria-live="polite" className="mt-2 text-sm text-muted">
          This event is full.
        </p>
      </div>
    );
  }

  return (
    <div>
      <Button
        variant="primary"
        loading={loading}
        onClick={() => handleAction("POST")}
        className="w-full"
      >
        {loading ? "Registering..." : "Register"}
      </Button>
      {error && (
        <p role="alert" className="mt-2 text-sm text-danger">
          {error}
        </p>
      )}
      {status && (
        <p role="status" aria-live="polite" className="mt-2 text-sm text-muted">
          {status}
        </p>
      )}
    </div>
  );
}
