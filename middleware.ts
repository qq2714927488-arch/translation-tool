import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  if (request.nextUrl.pathname.startsWith("/translate")) {
    const authCookie = request.cookies.get("auth");
    if (authCookie?.value !== process.env.ACCESS_PASSWORD) {
      return NextResponse.redirect(new URL("/", request.url));
    }
  }

  if (request.nextUrl.pathname === "/") {
    const authCookie = request.cookies.get("auth");
    if (authCookie?.value === process.env.ACCESS_PASSWORD) {
      return NextResponse.redirect(new URL("/translate", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/translate"],
};
