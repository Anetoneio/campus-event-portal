"use client";

import { useCallback, useRef, useState } from "react";
import { useRouter } from "next/navigation";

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
    <form onSubmit={handleSubmit} className="flex max-w-xl w-full flex-col gap-2 sm:flex-row sm:items-center">
      <label htmlFor="directory-search" className="sr-only">
        Search events
      </label>
      <input
        id="directory-search"
        value={value}
        onChange={handleChange}
        placeholder="Search title or description…"
        className="w-full flex-1 rounded-lg border border-gray-300 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 sm:w-auto"
      />
      <button
        type="submit"
        className="rounded-lg bg-blue-600 px-5 py-3 text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
        Search
      </button>
    </form>
  );
}
