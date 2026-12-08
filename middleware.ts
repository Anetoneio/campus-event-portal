import { NextResponse } from "next/server";
import { getTokenFromHeaders, verifyToken } from "./src/lib/auth/session";

export const config = {
  matcher: ["/organiser", "/organiser/:path*", "/my-registrations", "/my-registrations/:path*"],
};

export async function middleware(request: Request) {
  const token = getTokenFromHeaders(request.headers);
  if (!token) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  const session = await verifyToken(token);
  if (!session) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  return NextResponse.next();
}
