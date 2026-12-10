import Link from "next/link";
import Card from "@/components/ui/Card";
import { buttonClasses } from "@/components/ui/Button";

export default function EventNotFound() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-20 text-center">
      <Card className="p-8 sm:p-10">
        <h1 className="text-xl font-bold text-text">Event not found</h1>
        <p className="mt-2 text-sm text-muted">
          This event is not published, does not exist, or you are not its organiser.
        </p>
        <Link href="/" className={buttonClasses("primary", "mt-6")}>
          Back to events
        </Link>
      </Card>
    </main>
  );
}
