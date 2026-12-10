import Link from "next/link";
import Card from "@/components/ui/Card";
import { buttonClasses } from "@/components/ui/Button";

export function OrganiserForbidden() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-16 text-center">
      <Card className="p-8 sm:p-10">
        <h1 className="text-xl font-bold text-text">Forbidden: organisers only</h1>
        <p className="mt-2 text-sm text-muted">
          You do not have permission to access this organiser page.
        </p>
        <Link href="/" className={buttonClasses("primary", "mt-6")}>
          Back to home
        </Link>
      </Card>
    </main>
  );
}

export function OrganiserNotFound() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-16 text-center">
      <Card className="p-8 sm:p-10">
        <h1 className="text-xl font-bold text-text">Event not found</h1>
        <p className="mt-2 text-sm text-muted">
          The event you are looking for does not exist.
        </p>
        <Link href="/organiser" className={buttonClasses("primary", "mt-6")}>
          Back to dashboard
        </Link>
      </Card>
    </main>
  );
}
