"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/ui/Button";

export default function PublishButton({ eventId }: { eventId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  async function handlePublish() {
    setLoading(true);
    setError(null);
    setStatus(null);
    try {
      const res = await fetch(`/api/organiser/events/${eventId}/publish`, {
        method: "POST",
      });
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        const msg =
          body?.error?.fields?.startsAt ??
          body?.error?.message ??
          "Could not publish event.";
        setError(msg);
        setStatus(msg);
        return;
      }
      setStatus("Event published.");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setStatus("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="inline-flex flex-col items-start">
      <Button
        variant="primary"
        loading={loading}
        onClick={handlePublish}
        className="min-h-[40px] px-3 py-1.5"
      >
        {loading ? "Publishing..." : "Publish"}
      </Button>
      {error && (
        <p role="alert" className="mt-1 text-xs text-danger">
          {error}
        </p>
      )}
      {status && (
        <p role="status" aria-live="polite" className="mt-1 text-xs text-muted">
          {status}
        </p>
      )}
    </div>
  );
}
