import { NextResponse, NextRequest } from "next/server";
import { translateText } from "@/lib/deepseek";

export async function POST(request: NextRequest) {
  // 校验 cookie
  const authCookie = request.cookies.get("auth");
  if (authCookie?.value !== process.env.ACCESS_PASSWORD) {
    return NextResponse.json(
      { error: "未授权访问" },
      { status: 401 }
    );
  }

  const { text, source, target } = await request.json();

  if (!text || typeof text !== "string" || text.trim().length === 0) {
    return NextResponse.json(
      { error: "请输入要翻译的文字" },
      { status: 400 }
    );
  }

  if (!target || !["zh", "en"].includes(target)) {
    return NextResponse.json(
      { error: "目标语言无效" },
      { status: 400 }
    );
  }

  try {
    const translation = await translateText({
      text: text.trim(),
      source: source || "auto",
      target,
    });
    return NextResponse.json({ translation });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "翻译服务异常";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
