import { NextResponse, NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  const authCookie = request.cookies.get("auth");
  if (authCookie?.value === process.env.ACCESS_PASSWORD) {
    return NextResponse.json({ authenticated: true });
  }
  return NextResponse.json({ authenticated: false }, { status: 401 });
}

export async function POST(request: Request) {
  const { password } = await request.json();

  if (!password || typeof password !== "string") {
    return NextResponse.json(
      { success: false, error: "请输入密码" },
      { status: 400 }
    );
  }

  if (password !== process.env.ACCESS_PASSWORD) {
    return NextResponse.json(
      { success: false, error: "密码错误" },
      { status: 401 }
    );
  }

  const response = NextResponse.json({ success: true });
  response.cookies.set("auth", password, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: 60 * 60 * 24 * 30, // 30 天
  });

  return response;
}
