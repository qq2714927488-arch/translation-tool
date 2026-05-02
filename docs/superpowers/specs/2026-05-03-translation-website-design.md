# 中英文翻译网站 — 设计文档

## 概述

一个密码保护的 Web 翻译工具，使用 DeepSeek API 进行中英文互译。部署到 Vercel，朋友通过链接 + 密码即可使用。

## 技术栈

- **框架**: Next.js (App Router)
- **部署**: Vercel (免费)
- **AI API**: DeepSeek API (deepseek-chat model)
- **样式**: CSS Modules，跟随系统亮/暗模式

## 架构

```
浏览器 ←→ Next.js (Vercel) ←→ DeepSeek API
           ├─ middleware.ts (密码校验)
           ├─ app/api/auth/route.ts (密码验证接口)
           └─ app/api/translate/route.ts (翻译代理)
```

- DeepSeek API Key 仅存在于服务端环境变量 `DEEPSEEK_API_KEY`
- 密码存储在环境变量 `ACCESS_PASSWORD`
- 前端通过 Next.js API Routes 代理请求，不直接接触 API Key

## 页面

### 密码页 (`/`)
- 居中卡片 + 密码输入框 + 确认按钮
- 提交到 `/api/auth`，成功则设置 httpOnly cookie
- 错误提示"密码错误"
- 已登录用户自动跳转到 `/translate`

### 翻译页 (`/translate`)
- 左右双栏布局
- 左栏：输入框 + 语言选择（自动检测 / 中文 / 英文）+ 翻译按钮
- 右栏：翻译结果显示 + 复制按钮
- 未登录用户重定向到 `/`

## API

| 路由 | 方法 | 请求体 | 响应 |
|------|------|--------|------|
| `/api/auth` | POST | `{ password: string }` | `{ success: boolean }` + set cookie |
| `/api/translate` | POST | `{ text: string, source: string, target: string }` | `{ translation: string }` |

- Cookie: `auth_token`，httpOnly, sameSite=strict, path=/
- `/api/translate` 校验 cookie 后才调用 DeepSeek API
- DeepSeek API 调用参数：model=deepseek-chat, system prompt 指定翻译角色

## 翻译逻辑

- 源语言为"自动检测"时，不传 source 参数，由 DeepSeek 自行识别
- 目标语言：中文 或 英文
- System prompt: "你是一个专业的中英文翻译助手。请将用户输入的文本翻译为目标语言，只返回翻译结果，不要添加任何解释。"

## 样式

- 使用 CSS 自定义属性 + `prefers-color-scheme` 媒体查询
- 亮色：白底 + 灰色输入框 + 蓝色按钮
- 暗色：深色底 + 暗色输入框 + 柔和蓝色按钮
- 移动端自适应（两栏变上下排列）

## 环境变量

| 变量 | 说明 |
|------|------|
| `ACCESS_PASSWORD` | 网站访问密码 |
| `DEEPSEEK_API_KEY` | DeepSeek API 密钥 |

## 不做

- 不做翻译历史记录
- 不做多语言（仅中英）
- 不做用户管理 / 多密码
- 不做管理后台
