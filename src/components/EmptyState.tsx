import Link from "next/link";
import Card from "@/components/ui/Card";
import { buttonClasses } from "@/components/ui/Button";

export default function EmptyState() {
  return (
    <Card className="border-dashed px-6 py-16 text-center">
      <h2 className="text-lg font-semibold text-text">No events match</h2>
      <p className="mt-2 text-sm text-muted">
        Try broadening your search or clearing the category filter.
      </p>
      <Link href="/" className={buttonClasses("primary", "mt-6")}>
        Clear filters
      </Link>
    </Card>
  );
}
