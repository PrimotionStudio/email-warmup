import { NextRequest, NextResponse } from "next/server";
import { getIronSession } from "iron-session";

export const config = {
  matcher: ["/admin/:path*"],
};

export async function proxy(request: NextRequest) {
  const response = NextResponse.next();
  const session = await getIronSession(
    { cookies: request.cookies, headers: new Map(request.headers) },
    {
      password:
        process.env.SESSION_SECRET ||
        "default-dev-secret-change-in-production-min-32-chars!",
      cookieName: "admin_session",
      cookieOptions: {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 60 * 60 * 24 * 7,
      },
    },
  );

  // Allow /admin/login without authentication
  if (request.nextUrl.pathname === "/admin/login") {
    return response;
  }

  // Check if user is authenticated
  if (!session.authenticated) {
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }

  return response;
}
