"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";

type CategoryChipsProps = {
  q: string;
  category: string;
};

const CATEGORIES: { value: string; label: string }[] = [
  { value: "", label: "All" },
  { value: "TECH", label: "Tech" },
  { value: "CULTURAL", label: "Cultural" },
  { value: "SPORTS", label: "Sports" },
  { value: "WORKSHOP", label: "Workshop" },
  { value: "CAREER", label: "Career" },
];

export default function CategoryChips({ q, category }: CategoryChipsProps) {
  const router = useRouter();

  const select = useCallback(
    (next: string) => {
      const params = new URLSearchParams();
      if (q) params.set("q", q);
      if (next) params.set("category", next);
      params.set("page", "1");
      router.replace(`/?${params.toString()}`, { scroll: false });
    },
    [q, router]
  );

  return (
    <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter by category">
      {CATEGORIES.map((chip) => {
        const active = category === chip.value;
        return (
          <button
            key={chip.value}
            onClick={() => select(chip.value)}
            role="tab"
            aria-selected={active}
            className={`rounded-full border px-4 py-2 text-sm font-medium transition ${
              active
                ? "bg-blue-600 border-blue-600 text-white"
                : "bg-white border-gray-300 text-gray-700 hover:bg-gray-50"
            }`}
          >
            {chip.label}
          </button>
        );
      })}
    </div>
  );
}
