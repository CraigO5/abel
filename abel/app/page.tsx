"use client";
import { useEffect, useRef, useState } from "react";

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

export default function Home() {
  const [userMessage, setUserMessage] = useState("");
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages, isLoading]);

  const getAiResponse = async (messages: ChatMessage[]): Promise<string> => {
    setErrorMessage(null);
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      throw new Error(
        errorData?.error ?? `Request failed with status ${response.status}`,
      );
    }

    const data = await response.json();
    if (typeof data.message !== "string" || data.message.length === 0) {
      throw new Error("No assistant message returned");
    }
    return data.message;
  };

  const handleSendMessage = async () => {
    const nextMessage = userMessage.trim();
    if (!nextMessage || isLoading) return;

    const userMsg: ChatMessage = { role: "user", content: nextMessage };
    const nextMessages = [...chatMessages, userMsg];
    setChatMessages(nextMessages);
    setUserMessage("");
    setIsLoading(true);

    try {
      const aiMsgContent = await getAiResponse(nextMessages);
      setChatMessages((prev) => [
        ...prev,
        { role: "assistant", content: aiMsgContent },
      ]);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Could not get a response",
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void handleSendMessage();
    }
  };

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        height: "100dvh",
        background: "var(--bg)",
        color: "var(--text)",
        fontFamily: "var(--font-sans)",
      }}
    >
      {/* Header */}
      <header
        style={{
          borderBottom: "2px solid var(--border-strong)",
          padding: "20px 24px",
          display: "flex",
          alignItems: "baseline",
          gap: "16px",
          flexShrink: 0,
        }}
      >
        <span
          style={{
            fontSize: "28px",
            fontWeight: 900,
            letterSpacing: "0.15em",
            color: "var(--accent)",
            textTransform: "uppercase",
          }}
        >
          ABEL
        </span>
        <span
          style={{
            fontSize: "11px",
            color: "var(--text-muted)",
            letterSpacing: "0.1em",
            textTransform: "uppercase",
          }}
        >
          an AI that understands
        </span>
      </header>

      {/* Messages */}
      <main
        style={{
          flex: 1,
          overflowY: "auto",
          padding: "24px",
          display: "flex",
          flexDirection: "column",
          gap: "2px",
        }}
      >
        {chatMessages.length === 0 && (
          <div
            style={{
              margin: "auto",
              textAlign: "center",
              color: "var(--text-muted)",
              fontSize: "13px",
              letterSpacing: "0.08em",
            }}
          >
            <div
              style={{
                fontSize: "48px",
                fontWeight: 900,
                color: "var(--border-strong)",
                letterSpacing: "0.2em",
                marginBottom: "12px",
              }}
            >
              ABEL
            </div>
            <div>START TALKING.</div>
          </div>
        )}

        {chatMessages.map((message, index) => (
          <div
            key={`${message.role}-${index}`}
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "4px",
              marginBottom: "16px",
            }}
          >
            <div
              style={{
                fontSize: "10px",
                letterSpacing: "0.15em",
                fontWeight: 700,
                color:
                  message.role === "user" ? "var(--text-muted)" : "var(--accent)",
                textTransform: "uppercase",
              }}
            >
              {message.role === "user" ? "YOU" : "ABEL"}
            </div>
            <div
              style={{
                border: `1px solid ${message.role === "user" ? "var(--border)" : "var(--border-strong)"}`,
                padding: "14px 16px",
                fontSize: "14px",
                lineHeight: 1.7,
                background:
                  message.role === "user" ? "transparent" : "var(--surface)",
                whiteSpace: "pre-wrap",
                wordBreak: "break-word",
              }}
            >
              {message.content}
            </div>
          </div>
        ))}

        {isLoading && (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "4px",
              marginBottom: "16px",
            }}
          >
            <div
              style={{
                fontSize: "10px",
                letterSpacing: "0.15em",
                fontWeight: 700,
                color: "var(--accent)",
                textTransform: "uppercase",
              }}
            >
              ABEL
            </div>
            <div
              style={{
                border: "1px solid var(--border-strong)",
                padding: "14px 16px",
                background: "var(--surface)",
                fontSize: "14px",
              }}
            >
              <span className="cursor-blink">▋</span>
            </div>
          </div>
        )}

        {errorMessage && (
          <div
            style={{
              border: "1px solid #ff3b30",
              padding: "12px 16px",
              fontSize: "12px",
              color: "#ff3b30",
              letterSpacing: "0.05em",
              marginBottom: "16px",
            }}
          >
            ERR: {errorMessage}
          </div>
        )}

        <div ref={messagesEndRef} />
      </main>

      {/* Input */}
      <div
        style={{
          borderTop: "2px solid var(--border-strong)",
          padding: "16px 24px",
          display: "flex",
          gap: "12px",
          alignItems: "flex-end",
          flexShrink: 0,
          background: "var(--surface)",
        }}
      >
        <div
          style={{
            fontSize: "10px",
            letterSpacing: "0.15em",
            fontWeight: 700,
            color: "var(--text-muted)",
            textTransform: "uppercase",
            paddingBottom: "12px",
            flexShrink: 0,
          }}
        >
          YOU
        </div>
        <textarea
          ref={inputRef}
          rows={1}
          placeholder="say something..."
          value={userMessage}
          onChange={(e) => {
            setUserMessage(e.target.value);
            e.target.style.height = "auto";
            e.target.style.height = `${Math.min(e.target.scrollHeight, 140)}px`;
          }}
          onKeyDown={handleKeyDown}
          disabled={isLoading}
          style={{
            flex: 1,
            background: "transparent",
            border: "none",
            borderBottom: "1px solid var(--border-strong)",
            color: "var(--text)",
            fontFamily: "var(--font-sans)",
            fontSize: "14px",
            lineHeight: 1.7,
            padding: "4px 0 8px",
            resize: "none",
            outline: "none",
            overflowY: "hidden",
            opacity: isLoading ? 0.4 : 1,
          }}
        />
        <button
          onClick={() => void handleSendMessage()}
          disabled={isLoading || !userMessage.trim()}
          style={{
            background: isLoading || !userMessage.trim() ? "transparent" : "var(--accent)",
            color: isLoading || !userMessage.trim() ? "var(--text-muted)" : "#000",
            border: `1px solid ${isLoading || !userMessage.trim() ? "var(--border)" : "var(--accent)"}`,
            padding: "8px 20px",
            fontFamily: "var(--font-sans)",
            fontSize: "11px",
            fontWeight: 700,
            letterSpacing: "0.12em",
            textTransform: "uppercase",
            cursor: isLoading || !userMessage.trim() ? "not-allowed" : "pointer",
            flexShrink: 0,
            transition: "background 0.1s, color 0.1s",
          }}
        >
          {isLoading ? "..." : "SEND"}
        </button>
      </div>
    </div>
  );
}
