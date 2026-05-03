"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import styles from "./page.module.css";

export default function TranslatePage() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [target, setTarget] = useState("zh");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [checking, setChecking] = useState(true);
  const router = useRouter();

  useEffect(() => {
    fetch("/api/auth")
      .then((res) => {
        if (!res.ok) router.push("/");
      })
      .catch(() => router.push("/"))
      .finally(() => setChecking(false));
  }, [router]);

  if (checking) return null;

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
