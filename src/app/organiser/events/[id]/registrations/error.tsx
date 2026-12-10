"use client";

import ErrorState from "@/components/ui/ErrorState";

export default function EventRegistrationsError({ reset }: { reset: () => void }) {
  return (
    <ErrorState
      title="Could not load registrations"
      description="Something went wrong while loading the registration list. Please try again."
      onRetry={reset}
      backHref="/organiser"
      backLabel="Back to dashboard"
    />
  );
}
