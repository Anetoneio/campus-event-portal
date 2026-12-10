"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import Button, { buttonClasses } from "@/components/ui/Button";

export type NavbarUser = { id: string; name: string; email: string; role: string } | null;

export default function Navbar({ user }: { user: NavbarUser }) {
  const router = useRouter();

  const signOut = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  };

  return (
    <header className="sticky top-0 z-20 border-b border-border bg-surface/95 backdrop-blur-sm">
      <nav
        aria-label="Primary navigation"
        className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8"
      >
        <Link
          href="/"
          className="inline-flex min-h-[40px] items-center gap-2 rounded-control text-lg font-bold tracking-tight text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
        >
          <svg
            className="h-5 w-5 text-primary shrink-0"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <rect x="3" y="4" width="18" height="18" rx="2" />
            <line x1="16" y1="2" x2="16" y2="6" />
            <line x1="8" y1="2" x2="8" y2="6" />
            <line x1="3" y1="10" x2="21" y2="10" />
          </svg>
          <span>Campus Event Portal</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <Link
            href="/"
            className="inline-flex min-h-[40px] items-center rounded-control px-2.5 text-sm font-medium text-text hover:bg-bg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            Events
          </Link>

          {user ? (
            <>
              {user.role === "STUDENT" && (
                <Link
                  href="/my-registrations"
                  className="inline-flex min-h-[40px] items-center rounded-control px-2.5 text-sm font-medium text-text hover:bg-bg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                >
                  My registrations
                </Link>
              )}
              {user.role === "ORGANISER" && (
                <Link
                  href="/organiser"
                  className="inline-flex min-h-[40px] items-center rounded-control px-2.5 text-sm font-medium text-text hover:bg-bg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                >
                  Dashboard
                </Link>
              )}
              <span className="hidden sm:inline-flex items-center gap-1.5 rounded-pill border border-border bg-bg px-3 py-1.5 text-xs font-medium text-text">
                <span className="h-2 w-2 rounded-full bg-success" aria-hidden="true" />
                {user.name}
              </span>
              <Button variant="secondary" onClick={signOut} className="px-3 py-1.5 text-xs sm:text-sm">
                Sign out
              </Button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className={buttonClasses("secondary", "px-3.5 py-1.5")}
              >
                Sign in
              </Link>
              <Link
                href="/signup"
                className={buttonClasses("primary", "px-3.5 py-1.5")}
              >
                Sign up
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
