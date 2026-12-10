import type { Metadata } from "next";
import { cache, Suspense } from "react";
import { cookies } from "next/headers";
import { Plus_Jakarta_Sans } from "next/font/google";
import Navbar, { type NavbarUser } from "@/components/Navbar";
import { verifyToken } from "@/lib/auth/session";
import { authService } from "@/server/services/authService";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-sans-google",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Campus Events",
    template: "%s | Campus Events",
  },
  description: "Discover and register for campus events",
};

const findUserById = cache(async (userId: string) => authService.findUserById(userId));

async function getSessionUser(): Promise<NavbarUser> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("session")?.value;
    if (!token) return null;
    const session = await verifyToken(token);
    if (!session) return null;
    const user = await findUserById(session.userId);
    if (!user) return null;
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    };
  } catch {
    return null;
  }
}

function NavbarSkeleton() {
  return (
    <header className="sticky top-0 z-20 border-b border-border bg-surface/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <span className="text-lg font-bold tracking-tight text-text">
          Campus Event Portal
        </span>
        <div
          aria-hidden="true"
          className="h-8 w-36 animate-pulse rounded-pill bg-border/80"
        />
      </div>
    </header>
  );
}

async function NavbarWithSession() {
  const user = await getSessionUser();
  return <Navbar user={user} />;
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${plusJakartaSans.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-bg text-text">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-surface focus:text-text focus:border focus:border-primary focus:rounded-control focus:outline-none"
        >
          Skip to content
        </a>
        <Suspense fallback={<NavbarSkeleton />}>
          <NavbarWithSession />
        </Suspense>
        <main id="main-content" tabIndex={-1} className="flex-1">
          {children}
        </main>
      </body>
    </html>
  );
}
