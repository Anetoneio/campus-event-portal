"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type User = { id: string; name: string; email: string; role: string } | null;

export default function Navbar() {
  const [user, setUser] = useState<User>(null);

  useEffect(() => {
    let mounted = true;
    fetch("/api/auth/me")
      .then(async (res) => {
        const body = await res.json();
        if (mounted) setUser(body?.data ?? null);
      })
      .catch(() => {
        if (mounted) setUser(null);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const signOut = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
  };

  return (
    <nav className="sticky top-0 z-20 border-b bg-background/95 backdrop-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between p-4 lg:p-6">
        <Link href="/" className="font-semibold text-lg tracking-tight">
          Campus Event Portal
        </Link>
        <div className="hidden lg:flex items-center space-x-6">
          <Link href="/" className="text-sm font-medium hover:underline">
            Home
          </Link>
          {user ? (
            <>
              {user.role === "STUDENT" && (
                <Link href="/my-registrations" className="text-sm font-medium hover:underline">
                  My registrations
                </Link>
              )}
              <span className="text-sm text-muted-foreground">{user.email}</span>
              <button
                onClick={signOut}
                className="text-sm font-medium underline underline-offset-4 text-destructive hover:text-destructive"
              >
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="text-sm font-medium hover:underline">
                Sign in
              </Link>
              <Link href="/signup" className="text-sm font-medium hover:underline">
                Sign up
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
