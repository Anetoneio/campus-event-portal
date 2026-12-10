"use client";

import ErrorState from "@/components/ui/ErrorState";

export default function Error({ reset }: { reset: () => void }) {
  return (
    <ErrorState
      title="Something went wrong"
      description="We could not load campus events right now. Please try again."
      onRetry={reset}
    />
  );
}
