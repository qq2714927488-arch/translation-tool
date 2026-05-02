import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export default function proxy(request: NextRequest) {
  // 只保护 /translate 路径
  if (request.nextUrl.pathname.startsWith("/translate")) {
    const authCookie = request.cookies.get("auth");
    if (authCookie?.value !== process.env.ACCESS_PASSWORD) {
      const loginUrl = new URL("/", request.url);
      return NextResponse.redirect(loginUrl);
    }
  }

  // 已登录用户访问首页 → 直接跳转翻译页
  if (request.nextUrl.pathname === "/") {
    const authCookie = request.cookies.get("auth");
    if (authCookie?.value === process.env.ACCESS_PASSWORD) {
      const translateUrl = new URL("/translate", request.url);
      return NextResponse.redirect(translateUrl);
    }
  }

  // Next.js 16: 不需要 NextResponse.next()，直接 return 即可
  return;
}

export const config = {
  matcher: ["/", "/translate"],
};
