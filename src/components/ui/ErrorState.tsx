"use client";

import Link from "next/link";
import Card from "@/components/ui/Card";
import Button, { buttonClasses } from "@/components/ui/Button";

type ErrorStateProps = {
  title?: string;
  description?: string;
  onRetry: () => void;
  backHref?: string;
  backLabel?: string;
};

export default function ErrorState({
  title = "Something went wrong",
  description = "We could not load this page right now. Please try again.",
  onRetry,
  backHref,
  backLabel = "Back to home",
}: ErrorStateProps) {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-16 text-center">
      <Card className="p-8 sm:p-10">
        <h1 className="text-xl font-bold text-text">{title}</h1>
        <p className="mt-2 text-sm text-muted">{description}</p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Button variant="primary" onClick={onRetry}>
            Try again
          </Button>
          {backHref && (
            <Link href={backHref} className={buttonClasses("secondary")}>
              {backLabel}
            </Link>
          )}
        </div>
      </Card>
    </main>
  );
}
