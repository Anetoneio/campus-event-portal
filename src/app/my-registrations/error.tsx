"use client";

import ErrorState from "@/components/ui/ErrorState";

export default function MyRegistrationsError({ reset }: { reset: () => void }) {
  return (
    <ErrorState
      title="Could not load your registrations"
      description="Something went wrong while loading your registrations. Please try again."
      onRetry={reset}
      backHref="/"
      backLabel="Back to events"
    />
  );
}
