"use client";

import ErrorState from "@/components/ui/ErrorState";

export default function OrganiserError({ reset }: { reset: () => void }) {
  return (
    <ErrorState
      title="Could not load organiser dashboard"
      description="Something went wrong while loading your events. Please try again."
      onRetry={reset}
      backHref="/"
      backLabel="Back to home"
    />
  );
}
