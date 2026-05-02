# 中英文翻译网站 实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 构建一个密码保护的中英文翻译网站，通过 Next.js API Route 代理调用 DeepSeek API，部署到 Vercel。

**Architecture:** Next.js App Router，middleware 做页面级密码校验，两个 API Route（auth + translate），密码页 + 翻译页两个页面，CSS Modules 样式跟随系统亮/暗模式。

**Tech Stack:** Next.js 14+ (App Router), TypeScript, CSS Modules, DeepSeek API (deepseek-chat)

**文件结构：**
```
trans/
├── .env.local.example          # 环境变量模板
├── .gitignore
├── package.json                # (create-next-app 生成)
├── next.config.ts
├── tsconfig.json               # (create-next-app 生成)
├── middleware.ts               # 翻译页密码保护
├── app/
│   ├── layout.tsx              # 根布局 + metadata
│   ├── globals.css             # 全局样式 + 亮暗主题变量
│   ├── page.tsx                # 密码输入页
│   ├── page.module.css
│   ├── translate/
│   │   ├── page.tsx            # 翻译页
│   │   └── page.module.css
│   └── api/
│       ├── auth/
│       │   └── route.ts        # POST 密码验证
│       └── translate/
│           └── route.ts        # POST 翻译代理
└── lib/
    └── deepseek.ts             # DeepSeek API 调用封装
```

---

### Task 1: 初始化 Next.js 项目

**Files:**
- Create: `package.json`, `tsconfig.json`, `next.config.ts` 等脚手架文件

- [ ] **Step 1: 运行 create-next-app**

```bash
cd "c:\Users\Lenovo\OneDrive\Desktop\trans"
npx create-next-app@latest . --typescript --app --no-tailwind --no-eslint --no-src-dir --import-alias "@/*"
```

说明：在当前目录初始化 Next.js 项目，TypeScript + App Router，不用 Tailwind/ESLint。

- [ ] **Step 2: 验证项目能启动**

```bash
npm run dev
```

Expected: 打开 http://localhost:3000 看到 Next.js 默认页面。

- [ ] **Step 3: 提交**

```bash
git init
echo "node_modules/\n.next/\n.env.local" >> .gitignore
git add -A
git commit -m "init: scaffold Next.js project with create-next-app"
```

---

### Task 2: 环境变量配置

**Files:**
- Create: `.env.local.example`

- [ ] **Step 1: 创建 .env.local.example 模板文件**

```bash
cat > .env.local.example << 'EOF'
# 网站访问密码（自行设置）
ACCESS_PASSWORD=your_password_here

# DeepSeek API Key（从 platform.deepseek.com 获取）
DEEPSEEK_API_KEY=sk-your_api_key_here
EOF
```

- [ ] **Step 2: 创建实际的 .env.local（用占位值）**

```bash
cat > .env.local << 'EOF'
ACCESS_PASSWORD=test123
DEEPSEEK_API_KEY=sk-placeholder
EOF
```

- [ ] **Step 3: 确认 .gitignore 包含 .env.local**

打开 `.gitignore`，确认包含：
```
.env.local
```

- [ ] **Step 4: 提交**

```bash
git add .env.local.example .gitignore
git commit -m "chore: add environment variable config"
```

---

### Task 3: DeepSeek API 客户端

**Files:**
- Create: `lib/deepseek.ts`

- [ ] **Step 1: 创建 lib/deepseek.ts**

```typescript
const DEEPSEEK_BASE = "https://api.deepseek.com/v1";
const SYSTEM_PROMPT =
  "你是一个专业的中英文翻译助手。请将用户输入的文本翻译为目标语言，只返回翻译结果，不要添加任何解释。";

export interface TranslateParams {
  text: string;
  source: string; // "auto" | "zh" | "en"
  target: string; // "zh" | "en"
}

export async function translateText(params: TranslateParams): Promise<string> {
  const { text, source, target } = params;

  let userMessage: string;
  if (target === "zh") {
    userMessage = `请将以下文本翻译成中文：\n\n${text}`;
  } else {
    userMessage = `请将以下文本翻译成英文：\n\n${text}`;
  }

  const response = await fetch(`${DEEPSEEK_BASE}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.DEEPSEEK_API_KEY}`,
    },
    body: JSON.stringify({
      model: "deepseek-chat",
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: userMessage },
      ],
      temperature: 0.3,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`DeepSeek API error: ${response.status} ${error}`);
  }

  const data = await response.json();
  return data.choices[0].message.content.trim();
}
```

- [ ] **Step 2: 提交**

```bash
git add lib/deepseek.ts
git commit -m "feat: add DeepSeek API translation client"
```

---

### Task 4: Auth API Route

**Files:**
- Create: `app/api/auth/route.ts`

- [ ] **Step 1: 创建 app/api/auth/route.ts**

```bash
mkdir -p app/api/auth
```

```typescript
import { NextResponse } from "next/server";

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
```

- [ ] **Step 2: 测试 API**

```bash
# 启动 dev server，另开终端测试
curl -X POST http://localhost:3000/api/auth \
  -H "Content-Type: application/json" \
  -d '{"password":"test123"}'
```

Expected: `{"success":true}` + Set-Cookie header

```bash
# 测试错误密码
curl -X POST http://localhost:3000/api/auth \
  -H "Content-Type: application/json" \
  -d '{"password":"wrong"}'
```

Expected: `{"success":false,"error":"密码错误"}`

- [ ] **Step 3: 提交**

```bash
git add app/api/auth/route.ts
git commit -m "feat: add password auth API route"
```

---

### Task 5: Translate API Route

**Files:**
- Create: `app/api/translate/route.ts`

- [ ] **Step 1: 创建 app/api/translate/route.ts**

```bash
mkdir -p app/api/translate
```

```typescript
import { NextResponse } from "next/server";
import { translateText } from "@/lib/deepseek";

export async function POST(request: Request) {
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
```

- [ ] **Step 2: 提交**

```bash
git add app/api/translate/route.ts
git commit -m "feat: add translation API route with DeepSeek proxy"
```

---

### Task 6: Middleware — 页面保护

**Files:**
- Create: `middleware.ts`

- [ ] **Step 1: 创建 middleware.ts**

```typescript
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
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

  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/translate"],
};
```

- [ ] **Step 2: 验证 middleware**

```bash
# 未登录访问 /translate → 重定向到 /
curl -v http://localhost:3000/translate 2>&1 | grep -i location
```

Expected: Location: http://localhost:3000/

- [ ] **Step 3: 提交**

```bash
git add middleware.ts
git commit -m "feat: add auth middleware for page protection"
```

---

### Task 7: 全局样式 (亮/暗主题)

**Files:**
- Modify: `app/globals.css`

- [ ] **Step 1: 重写 app/globals.css**

```css
:root {
  --bg: #ffffff;
  --bg-card: #f8f9fa;
  --text: #1a1a2e;
  --text-secondary: #6b7280;
  --border: #e5e7eb;
  --input-bg: #ffffff;
  --accent: #3b82f6;
  --accent-hover: #2563eb;
  --result-bg: #f0fdf4;
  --result-text: #166534;
  --error: #ef4444;
  --radius: 12px;
}

@media (prefers-color-scheme: dark) {
  :root {
    --bg: #0f0f1a;
    --bg-card: #1a1a2e;
    --text: #e4e4e7;
    --text-secondary: #a1a1aa;
    --border: #27272a;
    --input-bg: #18181b;
    --accent: #818cf8;
    --accent-hover: #6366f1;
    --result-bg: #0f2b1a;
    --result-text: #4ade80;
    --error: #f87171;
  }
}

* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto,
    "Helvetica Neue", Arial, sans-serif;
  background: var(--bg);
  color: var(--text);
  min-height: 100vh;
}

button {
  cursor: pointer;
  font-family: inherit;
}

input,
textarea,
select {
  font-family: inherit;
}
```

- [ ] **Step 2: 提交**

```bash
git add app/globals.css
git commit -m "feat: add global styles with light/dark theme"
```

---

### Task 8: Root Layout

**Files:**
- Modify: `app/layout.tsx`

- [ ] **Step 1: 重写 app/layout.tsx**

```typescript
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
```

- [ ] **Step 2: 提交**

```bash
git add app/layout.tsx
git commit -m "feat: add root layout with metadata"
```

---

### Task 9: 密码页

**Files:**
- Modify: `app/page.tsx`
- Create: `app/page.module.css`

- [ ] **Step 1: 创建密码页样式 app/page.module.css**

```css
.container {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  padding: 24px;
}

.card {
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 40px 32px;
  width: 100%;
  max-width: 380px;
  text-align: center;
}

.icon {
  font-size: 40px;
  margin-bottom: 16px;
}

.title {
  font-size: 20px;
  font-weight: 600;
  margin-bottom: 8px;
  color: var(--text);
}

.subtitle {
  font-size: 14px;
  color: var(--text-secondary);
  margin-bottom: 28px;
}

.input {
  width: 100%;
  padding: 12px 16px;
  border: 1px solid var(--border);
  border-radius: 8px;
  font-size: 16px;
  background: var(--input-bg);
  color: var(--text);
  outline: none;
  transition: border-color 0.2s;
}

.input:focus {
  border-color: var(--accent);
}

.button {
  width: 100%;
  padding: 12px;
  margin-top: 16px;
  background: var(--accent);
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 500;
  transition: background 0.2s;
}

.button:hover {
  background: var(--accent-hover);
}

.button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.error {
  color: var(--error);
  font-size: 14px;
  margin-top: 12px;
}
```

- [ ] **Step 2: 重写 app/page.tsx**

```typescript
"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import styles from "./page.module.css";

export default function Home() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!password.trim()) return;

    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      const data = await res.json();

      if (data.success) {
        router.push("/translate");
      } else {
        setError(data.error || "密码错误");
      }
    } catch {
      setError("网络错误，请重试");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className={styles.container}>
      <form className={styles.card} onSubmit={handleSubmit}>
        <div className={styles.icon}>🔐</div>
        <h1 className={styles.title}>翻译工具</h1>
        <p className={styles.subtitle}>请输入访问密码</p>
        <input
          className={styles.input}
          type="password"
          placeholder="密码"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoFocus
        />
        <button className={styles.button} type="submit" disabled={loading}>
          {loading ? "验证中..." : "进入"}
        </button>
        {error && <p className={styles.error}>{error}</p>}
      </form>
    </main>
  );
}
```

- [ ] **Step 3: 提交**

```bash
git add app/page.tsx app/page.module.css
git commit -m "feat: add password-protected login page"
```

---

### Task 10: 翻译页

**Files:**
- Create: `app/translate/page.tsx`
- Create: `app/translate/page.module.css`

- [ ] **Step 1: 创建翻译页样式 app/translate/page.module.css**

```css
.container {
  max-width: 1000px;
  margin: 0 auto;
  padding: 40px 24px;
  min-height: 100vh;
}

.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 28px;
}

.header h1 {
  font-size: 22px;
  font-weight: 600;
}

.logoutBtn {
  background: transparent;
  border: 1px solid var(--border);
  color: var(--text-secondary);
  padding: 8px 16px;
  border-radius: 8px;
  font-size: 14px;
  transition: all 0.2s;
}

.logoutBtn:hover {
  border-color: var(--error);
  color: var(--error);
}

.columns {
  display: flex;
  gap: 20px;
}

@media (max-width: 640px) {
  .columns {
    flex-direction: column;
  }
}

.pane {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.paneHeader {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}

.paneLabel {
  font-size: 14px;
  font-weight: 500;
  color: var(--text-secondary);
}

.select {
  padding: 6px 10px;
  border: 1px solid var(--border);
  border-radius: 6px;
  font-size: 13px;
  background: var(--input-bg);
  color: var(--text);
  outline: none;
}

.textarea {
  width: 100%;
  flex: 1;
  min-height: 280px;
  padding: 16px;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  font-size: 16px;
  line-height: 1.6;
  background: var(--input-bg);
  color: var(--text);
  resize: vertical;
  outline: none;
  transition: border-color 0.2s;
}

.textarea:focus {
  border-color: var(--accent);
}

.output {
  width: 100%;
  flex: 1;
  min-height: 280px;
  padding: 16px;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  font-size: 16px;
  line-height: 1.6;
  background: var(--result-bg);
  color: var(--result-text);
  white-space: pre-wrap;
  overflow-y: auto;
}

.outputPlaceholder {
  color: var(--text-secondary);
  opacity: 0.6;
}

.translateBtn {
  width: 100%;
  margin-top: 16px;
  padding: 12px;
  background: var(--accent);
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 500;
  transition: background 0.2s;
}

.translateBtn:hover {
  background: var(--accent-hover);
}

.translateBtn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.copyBtn {
  background: transparent;
  border: 1px solid var(--border);
  color: var(--text-secondary);
  padding: 4px 10px;
  border-radius: 6px;
  font-size: 12px;
  transition: all 0.2s;
}

.copyBtn:hover {
  border-color: var(--accent);
  color: var(--accent);
}

.error {
  color: var(--error);
  font-size: 14px;
  margin-top: 12px;
  text-align: center;
}
```

- [ ] **Step 2: 创建 app/translate/page.tsx**

```typescript
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./page.module.css";

export default function TranslatePage() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [target, setTarget] = useState("zh");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const router = useRouter();

  async function handleTranslate() {
    if (!input.trim()) return;

    setLoading(true);
    setError("");
    setOutput("");

    try {
      const res = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: input.trim(),
          source: "auto",
          target,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        setOutput(data.translation);
      } else {
        setError(data.error || "翻译失败");
      }
    } catch {
      setError("网络错误，请重试");
    } finally {
      setLoading(false);
    }
  }

  function handleLogout() {
    // 清除 cookie：设置为过期
    document.cookie = "auth=; path=/; max-age=0";
    router.push("/");
  }

  async function handleCopy() {
    if (!output) return;
    await navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <main className={styles.container}>
      <header className={styles.header}>
        <h1>翻译工具</h1>
        <button className={styles.logoutBtn} onClick={handleLogout}>
          退出
        </button>
      </header>

      <div className={styles.columns}>
        {/* 左栏：输入 */}
        <div className={styles.pane}>
          <div className={styles.paneHeader}>
            <span className={styles.paneLabel}>输入</span>
          </div>
          <textarea
            className={styles.textarea}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="输入要翻译的文字..."
            autoFocus
          />
          <button
            className={styles.translateBtn}
            onClick={handleTranslate}
            disabled={loading || !input.trim()}
          >
            {loading ? "翻译中..." : "翻译"}
          </button>
          {error && <p className={styles.error}>{error}</p>}
        </div>

        {/* 右栏：输出 */}
        <div className={styles.pane}>
          <div className={styles.paneHeader}>
            <span className={styles.paneLabel}>译文</span>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <select
                className={styles.select}
                value={target}
                onChange={(e) => setTarget(e.target.value)}
              >
                <option value="zh">译成 中文</option>
                <option value="en">译成 English</option>
              </select>
              <button className={styles.copyBtn} onClick={handleCopy}>
                {copied ? "已复制" : "复制"}
              </button>
            </div>
          </div>
          <div className={styles.output}>
            {output || (
              <span className={styles.outputPlaceholder}>
                翻译结果将显示在这里...
              </span>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
```

- [ ] **Step 3: 提交**

```bash
git add app/translate/page.tsx app/translate/page.module.css
git commit -m "feat: add translation page with left-right layout"
```

---

### Task 11: 集成测试 & 收尾

- [ ] **Step 1: 验证 dev server 完整流程**

启动 `npm run dev`，在浏览器中测试：

1. 打开 http://localhost:3000 → 看到密码页
2. 输入错误密码 → 提示"密码错误"
3. 输入正确密码（`test123`）→ 跳转到 /translate
4. 在左栏输入英文 → 目标选"中文" → 点翻译 → 右栏显示中文译文（注意：此时 DEEPSEEK_API_KEY 还是占位值，翻译会报错，但流程走到 API 调用即验证通过）
5. 点退出 → 回到密码页
6. 直接访问 http://localhost:3000/translate → 被重定向到密码页

- [ ] **Step 2: 提交**

```bash
git add -A
git commit -m "chore: final integration verification"
```

---

### 部署指南

1. 将代码推送到 GitHub：

```bash
gh repo create translation-tool --public --source=. --push
```

2. 在 [Vercel](https://vercel.com) 导入 GitHub 仓库
3. 在 Vercel 项目 Settings → Environment Variables 中设置：
   - `ACCESS_PASSWORD` = 你的密码
   - `DEEPSEEK_API_KEY` = sk-xxx 你的 DeepSeek API Key
4. 部署完成后 Vercel 会给你一个 `*.vercel.app` 域名
5. 把链接 + 密码发给朋友即可

> 获取 DeepSeek API Key: https://platform.deepseek.com → API Keys → 创建
