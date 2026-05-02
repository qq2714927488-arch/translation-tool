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
