import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

export function proxy(request: NextRequest) {
  const session = request.cookies.get("session")?.value
  const { pathname } = request.nextUrl

  // Define route flags
  const isLoginPage = pathname === "/login"
  const isSeedPage = pathname === "/api/seed"
  const isAuthApi = pathname.startsWith("/api/auth")
  const isNextStatic = pathname.startsWith("/_next") || pathname.includes(".")

  // Skip checks for auth APIs, database seed, next.js internals, or static files
  if (isAuthApi || isSeedPage || isNextStatic) {
    return NextResponse.next()
  }

  // If user is not logged in and not on login page, redirect to /login
  if (!session && !isLoginPage) {
    const url = request.nextUrl.clone()
    url.pathname = "/login"
    return NextResponse.redirect(url)
  }

  // If user is logged in and tries to access /login, redirect to dashboard /
  if (session && isLoginPage) {
    const url = request.nextUrl.clone()
    url.pathname = "/"
    return NextResponse.redirect(url)
  }

  return NextResponse.next()
}

export const middleware = proxy

export const config = {
  matcher: [
    /*
     * Match all request paths except static resources
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.png|.*\\.svg|.*\\.jpg).*)",
  ],
}
