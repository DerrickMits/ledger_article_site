import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifyAdminSecret, getAdminSecretFromHeaders, getAdminSecretFromCookies } from "@/lib/admin/auth";

/**
 * Middleware to protect admin routes.
 * Checks for admin secret in headers or cookies.
 */

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  // Protect all /admin/* routes
  if (pathname.startsWith("/admin/")) {
    // Allow the login page to be accessed without auth
    if (pathname === "/admin/login") {
      return NextResponse.next();
    }
    
    // Check for admin secret
    const secretFromHeader = getAdminSecretFromHeaders(request.headers);
    const secretFromCookie = getAdminSecretFromCookies(request.headers.get("cookie"));
    const secret = secretFromHeader || secretFromCookie;
    
    if (!verifyAdminSecret(secret)) {
      // Redirect to login page
      const loginUrl = new URL("/admin/login", request.url);
      loginUrl.searchParams.set("redirect", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }
  
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};