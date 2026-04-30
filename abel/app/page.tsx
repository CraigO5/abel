"use client";
import { useEffect, useRef, useState } from "react";
import Orb from "./components/Orb";

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

const MAX_W = 600;

export default function Home() {
  const [userMessage, setUserMessage] = useState("");
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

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
      throw new Error("No response returned");
    }
    return data.message;
  };

  const handleSendMessage = async () => {
    const next = userMessage.trim();
    if (!next || isLoading) return;

    const userMsg: ChatMessage = { role: "user", content: next };
    const nextMessages = [...chatMessages, userMsg];
    setChatMessages(nextMessages);
    setUserMessage("");
    if (textareaRef.current) textareaRef.current.style.height = "auto";
    setIsLoading(true);

    try {
      const content = await getAiResponse(nextMessages);
      setChatMessages((prev) => [...prev, { role: "assistant", content }]);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Something went wrong",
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

  const canSend = userMessage.trim().length > 0 && !isLoading;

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
          borderBottom: "1px solid var(--border)",
          padding: "14px 24px",
          display: "flex",
          alignItems: "center",
          gap: "10px",
          flexShrink: 0,
        }}
      >
        <Orb size={26} />
        <span
          style={{
            fontSize: "15px",
            fontWeight: 600,
            letterSpacing: "-0.01em",
            color: "var(--text)",
          }}
        >
          Abel
        </span>
      </header>

      {/* Messages */}
      <main
        style={{
          flex: 1,
          overflowY: "auto",
          padding: "32px 24px",
          display: "flex",
          flexDirection: "column",
          gap: "20px",
          maxWidth: MAX_W,
          width: "100%",
          margin: "0 auto",
          alignSelf: "center",
          boxSizing: "border-box",
        }}
      >
        {chatMessages.length === 0 && (
          <div
            style={{
              margin: "auto",
              textAlign: "center",
              paddingBottom: "60px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "20px",
            }}
          >
            <Orb size={88} />
            <div>
              <p
                style={{
                  fontSize: "15px",
                  fontWeight: 500,
                  color: "var(--text)",
                  margin: "0 0 5px",
                }}
              >
                Hey, I&apos;m Abel.
              </p>
              <p
                style={{
                  fontSize: "13px",
                  color: "var(--text-secondary)",
                  margin: 0,
                  lineHeight: 1.6,
                }}
              >
                What&apos;s on your mind?
              </p>
            </div>
          </div>
        )}

        {chatMessages.map((message, index) => (
          <div
            key={`${message.role}-${index}`}
            className="msg-enter"
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: message.role === "user" ? "flex-end" : "flex-start",
              gap: "3px",
            }}
          >
            <div
              style={{
                fontSize: "11px",
                color: "var(--text-muted)",
                fontWeight: 500,
                letterSpacing: "0.02em",
                paddingLeft: message.role === "user" ? 0 : "2px",
                paddingRight: message.role === "user" ? "2px" : 0,
              }}
            >
              {message.role === "user" ? "you" : "abel"}
            </div>
            <div
              style={{
                maxWidth: "82%",
                padding: "10px 14px",
                borderRadius:
                  message.role === "user"
                    ? "14px 14px 3px 14px"
                    : "14px 14px 14px 3px",
                background:
                  message.role === "user"
                    ? "rgba(148,182,255,0.1)"
                    : "var(--surface)",
                border: `1px solid ${
                  message.role === "user"
                    ? "rgba(148,182,255,0.16)"
                    : "var(--border)"
                }`,
                fontSize: "14px",
                lineHeight: 1.65,
                color: "var(--text)",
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
            className="msg-enter"
            style={{ display: "flex", flexDirection: "column", gap: "3px" }}
          >
            <div
              style={{
                fontSize: "11px",
                color: "var(--text-muted)",
                fontWeight: 500,
                paddingLeft: "2px",
              }}
            >
              abel
            </div>
            <div
              style={{
                padding: "13px 16px",
                borderRadius: "14px 14px 14px 3px",
                background: "var(--surface)",
                border: "1px solid var(--border)",
                display: "flex",
                gap: "5px",
                alignItems: "center",
              }}
            >
              <span className="dot" />
              <span className="dot" />
              <span className="dot" />
            </div>
          </div>
        )}

        {errorMessage && (
          <div
            style={{
              fontSize: "13px",
              color: "#f87171",
              padding: "10px 14px",
              borderRadius: "8px",
              background: "rgba(248,113,113,0.07)",
              border: "1px solid rgba(248,113,113,0.15)",
            }}
          >
            {errorMessage}
          </div>
        )}

        <div ref={messagesEndRef} />
      </main>

      {/* Input */}
      <div
        style={{
          borderTop: "1px solid var(--border)",
          padding: "12px 24px 16px",
          display: "flex",
          gap: "10px",
          alignItems: "flex-end",
          flexShrink: 0,
          maxWidth: MAX_W,
          width: "100%",
          margin: "0 auto",
          boxSizing: "border-box",
          alignSelf: "center",
        }}
      >
        <div
          style={{
            flex: 1,
            display: "flex",
            alignItems: "flex-end",
            background: "var(--surface)",
            border: "1px solid var(--border-input)",
            borderRadius: "14px",
            padding: "10px 14px",
          }}
        >
          <textarea
            ref={textareaRef}
            rows={1}
            placeholder="Message Abel..."
            value={userMessage}
            onChange={(e) => {
              setUserMessage(e.target.value);
              e.target.style.height = "auto";
              e.target.style.height = `${Math.min(e.target.scrollHeight, 120)}px`;
            }}
            onKeyDown={handleKeyDown}
            disabled={isLoading}
            style={{
              flex: 1,
              background: "transparent",
              border: "none",
              color: "var(--text)",
              fontFamily: "var(--font-sans)",
              fontSize: "14px",
              lineHeight: 1.6,
              resize: "none",
              outline: "none",
              overflowY: "hidden",
              padding: 0,
              opacity: isLoading ? 0.5 : 1,
            }}
          />
        </div>
        <button
          onClick={() => void handleSendMessage()}
          disabled={!canSend}
          aria-label="Send"
          style={{
            width: 38,
            height: 38,
            borderRadius: "50%",
            border: "none",
            background: canSend ? "var(--accent)" : "var(--surface)",
            color: canSend ? "#0f1117" : "var(--text-muted)",
            cursor: canSend ? "pointer" : "not-allowed",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
            transition: "background 0.15s, color 0.15s",
            marginBottom: "1px",
          }}
        >
          <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
            <path
              d="M7.5 1.5L7.5 13.5M7.5 1.5L3 6M7.5 1.5L12 6"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>
    </div>
  );
}
