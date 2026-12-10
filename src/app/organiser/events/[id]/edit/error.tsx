"use client";

import ErrorState from "@/components/ui/ErrorState";

export default function EditEventError({ reset }: { reset: () => void }) {
  return (
    <ErrorState
      title="Could not load event editor"
      description="Something went wrong while loading this event. Please try again."
      onRetry={reset}
      backHref="/organiser"
      backLabel="Back to dashboard"
    />
  );
}
