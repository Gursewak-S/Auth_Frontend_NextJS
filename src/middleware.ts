import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { PROTECTED_ROUTES, AUTH_ROUTES } from "@/constants/commonConstant";

/**
 * Next.js Middleware for route protection
 * This runs on the server before the page is rendered
 */
export function middleware(request: NextRequest) {
  // Get the pathname of the request (e.g. /, /dashboard, /login)
  const { pathname } = request.nextUrl;

  // Define protected routes that require authentication
  const protectedRoutes = PROTECTED_ROUTES;

  // Define auth routes that should redirect to dashboard if already authenticated
  const authRoutes = AUTH_ROUTES;

  // Check if the current route is protected
  const isProtectedRoute = protectedRoutes.some((route) => pathname.startsWith(route));

  // Check if the current route is an auth route
  const isAuthRoute = authRoutes.some((route) => pathname.startsWith(route));

  // Get the token from cookies (this would be set by your auth system)
  // For now, we'll rely on client-side checking since we're using localStorage
  // In a production app, you'd want to use httpOnly cookies for better security

  // For protected routes, we'll let the client-side handle the redirect
  // since we're using localStorage for token storage
  if (isProtectedRoute) {
    // In a real app with httpOnly cookies, you'd check the token here
    // and redirect to login if not authenticated
    return NextResponse.next();
  }

  // For auth routes, we'll also let client-side handle the redirect
  if (isAuthRoute) {
    return NextResponse.next();
  }

  // For all other routes, continue normally
  return NextResponse.next();
}

// Configure which routes the middleware should run on
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    "/((?!api|_next/static|_next/image|favicon.ico).*)",
  ],
};
