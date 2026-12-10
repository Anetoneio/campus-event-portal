"use client";

import { useCallback, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/ui/Button";
import { inputClassName } from "@/components/ui/Field";

type SearchBarProps = {
  q: string;
  category: string;
};

const DEBOUNCE_MS = 300;

export default function SearchBar({ q, category }: SearchBarProps) {
  const router = useRouter();
  const [value, setValue] = useState(q);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const navigate = useCallback(
    (nextQ: string, nextCategory: string) => {
      if (timerRef.current) clearTimeout(timerRef.current);
      const params = new URLSearchParams();
      if (nextQ) params.set("q", nextQ);
      if (nextCategory) params.set("category", nextCategory);
      params.set("page", "1");
      router.replace(`/?${params.toString()}`, { scroll: false });
    },
    [router]
  );

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = e.target.value;
    setValue(next);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => navigate(next, category), DEBOUNCE_MS);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (timerRef.current) clearTimeout(timerRef.current);
    navigate(value, category);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto flex w-full max-w-xl flex-col gap-2.5 sm:flex-row sm:items-center"
    >
      <label htmlFor="directory-search" className="sr-only">
        Search events
      </label>
      <div className="relative flex-1">
        <svg
          className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        <input
          id="directory-search"
          type="search"
          value={value}
          onChange={handleChange}
          placeholder="Search events by title or description…"
          className={inputClassName(false, "pl-10 min-h-[44px]")}
        />
      </div>
      <Button type="submit" className="min-h-[44px] px-6">
        Search
      </Button>
    </form>
  );
}
