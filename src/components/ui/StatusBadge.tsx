export default function StatusBadge({ status }: { status: string }) {
  const isPublished = status === "PUBLISHED";
  return (
    <span
      className={`inline-flex items-center rounded-pill border px-2.5 py-0.5 text-xs font-semibold ${
        isPublished
          ? "border-green-200 bg-success-bg text-success"
          : "border-border bg-bg text-muted"
      }`}
    >
      {isPublished ? "Published" : "Draft"}
    </span>
  );
}
