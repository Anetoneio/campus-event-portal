import Link from "next/link";
import Card from "@/components/ui/Card";
import { buttonClasses } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-20 text-center">
      <Card className="p-8 sm:p-10">
        <h1 className="text-xl font-bold text-text">Page not found</h1>
        <p className="mt-2 text-sm text-muted">
          The page you are looking for does not exist or has moved.
        </p>
        <Link href="/" className={buttonClasses("primary", "mt-6")}>
          Back to events
        </Link>
      </Card>
    </main>
  );
}
