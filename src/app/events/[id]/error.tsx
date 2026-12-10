"use client";

import ErrorState from "@/components/ui/ErrorState";

export default function Error({ reset }: { reset: () => void }) {
  return (
    <ErrorState
      title="Could not load event"
      description="Something went wrong while loading this event. Please try again."
      onRetry={reset}
      backHref="/"
      backLabel="Back to events"
    />
  );
}
