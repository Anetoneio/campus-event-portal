const CATEGORY_STYLES: Record<string, { label: string; classes: string }> = {
  TECH: {
    label: "Tech",
    classes: "bg-blue-50 text-blue-700 border-blue-200",
  },
  CULTURAL: {
    label: "Cultural",
    classes: "bg-red-50 text-red-700 border-red-200",
  },
  SPORTS: {
    label: "Sports",
    classes: "bg-green-50 text-green-700 border-green-200",
  },
  WORKSHOP: {
    label: "Workshop",
    classes: "bg-amber-50 text-amber-800 border-amber-200",
  },
  CAREER: {
    label: "Career",
    classes: "bg-teal-50 text-teal-800 border-teal-200",
  },
};

export default function CategoryBadge({ category }: { category: string }) {
  const style = CATEGORY_STYLES[category] ?? {
    label: category,
    classes: "bg-bg text-text border-border",
  };

  return (
    <span
      className={`inline-flex items-center rounded-pill border px-2.5 py-0.5 text-xs font-semibold tracking-wide ${style.classes}`}
    >
      {style.label}
    </span>
  );
}
