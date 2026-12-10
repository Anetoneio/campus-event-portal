"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import Button, { buttonClasses } from "@/components/ui/Button";

export type NavbarUser = { id: string; name: string; email: string; role: string } | null;

export default function Navbar({ user }: { user: NavbarUser }) {
  const router = useRouter();
  const pathname = usePathname();
  const [openPath, setOpenPath] = useState<string | null>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  const isOpen = openPath === pathname;

  const signOut = async () => {
    setOpenPath(null);
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  };

  // Close mobile menu on Escape and return focus to the menu button.
  // isOpen is derived state (openPath === pathname), so the menu closes
  // automatically on route change without an effect. Escape handling is a
  // direct user interaction in a keydown listener.
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && openPath === pathname) {
        setOpenPath(null);
        menuButtonRef.current?.focus();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [openPath, pathname]);

  const isHome = pathname === "/";
  const isLogin = pathname === "/login";
  const isSignup = pathname === "/signup";

  return (
    <header className="sticky top-0 z-20 border-b border-border bg-surface/95 backdrop-blur-sm">
      <nav
        aria-label="Primary navigation"
        className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8"
      >
        <Link
          href="/"
          className="inline-flex min-h-[40px] items-center gap-2 rounded-control text-lg font-bold tracking-tight text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          aria-current={isHome ? "page" : undefined}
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

        <div className="flex items-center gap-2 sm:gap-3">
          {/* Desktop: always visible links and controls */}
          <div className="hidden sm:flex items-center gap-2">
            <Link
              href="/"
              aria-current={isHome ? "page" : undefined}
              className={`inline-flex min-h-[40px] items-center rounded-control px-2.5 text-sm font-medium ${isHome ? "text-primary" : "text-text"} hover:bg-bg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2`}
            >
              Events
            </Link>

          {user ? (
            <>
              {user.role === "STUDENT" && (
                <Link
                  href="/my-registrations"
                  aria-current={pathname === "/my-registrations" ? "page" : undefined}
                  className="inline-flex min-h-[40px] items-center rounded-control px-2.5 text-sm font-medium text-text hover:bg-bg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                >
                  My registrations
                </Link>
              )}
              {user.role === "ORGANISER" && (
                <Link
                  href="/organiser"
                  aria-current={pathname === "/organiser" ? "page" : undefined}
                  className="inline-flex min-h-[40px] items-center rounded-control px-2.5 text-sm font-medium text-text hover:bg-bg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                >
                  Dashboard
                </Link>
              )}
              <span className="hidden sm:inline-flex items-center gap-1.5 rounded-pill border border-border bg-bg px-3 py-1.5 text-xs font-medium text-text">
                <span className="h-2 w-2 rounded-full bg-success" aria-hidden="true" />
                {user.name}
              </span>
              <Button
                variant="secondary"
                onClick={signOut}
                className="min-h-[40px] px-3 py-1.5 text-xs sm:text-sm"
              >
                Sign out
              </Button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className={buttonClasses("secondary", "px-3.5 py-1.5")}
                aria-current={isLogin ? "page" : undefined}
              >
                Sign in
              </Link>
              <Link
                href="/signup"
                className={buttonClasses("primary", "px-3.5 py-1.5")}
                aria-current={isSignup ? "page" : undefined}
              >
                Sign up
              </Link>
            </>
          )}
          </div>

          {/* Mobile: hamburger button (hidden on sm and up) */}
          <button
            ref={menuButtonRef}
            type="button"
            aria-label={isOpen ? "Close menu" : "Open menu"}
            aria-expanded={isOpen}
            aria-controls="mobile-menu"
            className="sm:hidden min-h-[44px] min-w-[44px] flex items-center justify-center rounded-control text-text hover:bg-bg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
            onClick={() => setOpenPath(isOpen ? null : pathname)}
          >
            {isOpen ? (
              <svg
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>
        </div>

        {/* Mobile menu dropdown (hidden on sm and up) */}
        <div
          id="mobile-menu"
          className={`sm:hidden absolute left-0 right-0 mt-2 border border-border bg-surface rounded-card shadow-card flex flex-col gap-1 ${
            isOpen ? "" : "hidden"
          }`}
        >
          <Link
            href="/"
            aria-current={isHome ? "page" : undefined}
            onClick={() => setOpenPath(null)}
            className={`min-h-[44px] flex items-center px-4 text-sm font-medium ${isHome ? "text-primary" : "text-text"} hover:bg-bg`}
          >
            Events
          </Link>
          {user ? (
            <>
              {user.role === "STUDENT" && (
                <Link
                  href="/my-registrations"
                  aria-current={pathname === "/my-registrations" ? "page" : undefined}
                  onClick={() => setOpenPath(null)}
                  className="min-h-[44px] flex items-center px-4 text-sm font-medium text-text hover:bg-bg"
                >
                  My registrations
                </Link>
              )}
              {user.role === "ORGANISER" && (
                <Link
                  href="/organiser"
                  aria-current={pathname === "/organiser" ? "page" : undefined}
                  onClick={() => setOpenPath(null)}
                  className="min-h-[44px] flex items-center px-4 text-sm font-medium text-text hover:bg-bg"
                >
                  Dashboard
                </Link>
              )}
              <div className="border-t border-border/50 py-2">
                <span className="flex items-center gap-1.5 rounded-pill border border-border bg-bg px-3 py-1.5 text-xs font-medium text-text mx-4">
                  <span className="h-2 w-2 rounded-full bg-success" aria-hidden="true" />
                  {user.name}
                </span>
              </div>
              <Button
                variant="secondary"
                onClick={signOut}
                className="min-h-[44px] w-full justify-center px-4 text-sm"
              >
                Sign out
              </Button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                onClick={() => setOpenPath(null)}
                className={buttonClasses("secondary", "w-full justify-center px-4 text-sm")}
                aria-current={isLogin ? "page" : undefined}
              >
                Sign in
              </Link>
              <Link
                href="/signup"
                onClick={() => setOpenPath(null)}
                className={buttonClasses("primary", "w-full justify-center px-4 text-sm")}
                aria-current={isSignup ? "page" : undefined}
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
