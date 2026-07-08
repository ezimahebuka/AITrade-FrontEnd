import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifyJwt } from "@/utils/jwt";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Skip static files and API routes
  if (
    pathname.startsWith("/api") ||
    pathname.startsWith("/_next") ||
    pathname.includes(".")
  ) {
    return NextResponse.next();
  }

  // Protect dashboard routes
  if (pathname.startsWith("/dashboard")) {
    const token = request.cookies.get("qe-token")?.value;
    if (!token) {
      const url = request.nextUrl.clone();
      url.pathname = "/auth/login";
      return NextResponse.redirect(url);
    }

    // Validate token; if invalid, clear cookie and redirect to login
    try {
      const payload = verifyJwt(token);
      if (!payload?.id) {
        throw new Error("Invalid token payload");
      }
      // token is valid; allow through
    } catch (err) {
      const url = request.nextUrl.clone();
      url.pathname = "/auth/login";
      const res = NextResponse.redirect(url);
      // clear cookie
      try {
        res.cookies.set("qe-token", "", {
          httpOnly: true,
          path: "/",
          maxAge: 0,
          sameSite: "strict",
          secure: process.env.NODE_ENV === "production",
        });
      } catch (e) {
        // ignore cookie set errors in unsupported runtimes
      }
      return res;
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*"],
};
