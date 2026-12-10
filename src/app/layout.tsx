import type { Metadata } from "next";
import { cache, Suspense } from "react";
import { cookies } from "next/headers";
import { Geist, Geist_Mono } from "next/font/google";
import Navbar, { type NavbarUser } from "@/components/Navbar";
import { verifyToken } from "@/lib/auth/session";
import { authService } from "@/server/services/authService";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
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

async function NavbarWithSession() {
  const user = await getSessionUser();
  return <Navbar user={user} />;
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Suspense fallback={<Navbar user={null} />}>
          <NavbarWithSession />
        </Suspense>
        {children}
      </body>
    </html>
  );
}
