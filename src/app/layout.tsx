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
  title: "Campus Event Portal",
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
        <Suspense fallback={<NavbarSkeleton />}>
          <NavbarWithSession />
        </Suspense>
        {children}
      </body>
    </html>
  );
}
