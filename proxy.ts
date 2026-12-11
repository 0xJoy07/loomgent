import { NextResponse, type NextRequest } from "next/server";

import { getCurrentUser } from "@/modules/auth/lib/current-user";
import { JWT_COOKIE_NAME } from "@/modules/auth/lib/jwt";

export async function proxy(request: NextRequest) {
  // Let server actions handle their own authentication and redirects.
  if (request.method !== "GET" && request.method !== "HEAD") {
    return NextResponse.next();
  }

  const user = await getCurrentUser(request.headers, request.cookies.get(JWT_COOKIE_NAME)?.value);

  const isSignInPage = request.nextUrl.pathname === "/sign-in";
  const isHomePage = request.nextUrl.pathname === "/";

  if (user && (isSignInPage || isHomePage)) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  if (!user && !isSignInPage) {
    return NextResponse.redirect(new URL("/sign-in", request.url));
  }

  return NextResponse.next();
}

// API routes (including GitHub callbacks) and static assets are excluded.
export const config = {
  matcher: ["/", "/sign-in", "/dashboard/:path*"],
};
