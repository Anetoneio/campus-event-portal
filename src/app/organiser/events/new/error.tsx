"use client";

import ErrorState from "@/components/ui/ErrorState";

export default function NewEventError({ reset }: { reset: () => void }) {
  return (
    <ErrorState
      title="Could not load new event form"
      description="Something went wrong while preparing the form. Please try again."
      onRetry={reset}
      backHref="/organiser"
      backLabel="Back to dashboard"
    />
  );
}
