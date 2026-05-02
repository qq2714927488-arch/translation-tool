import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "翻译工具 - 中英文互译",
  description: "基于 DeepSeek AI 的中英文翻译工具",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
