"use client";
import { useState } from "react";

export default function Home() {
  const [userMessage, setUserMessage] = useState("");
  const [aiResponse, setAiResponse] = useState("");

  // Sends user message to DeepSeek and returns AI response
  async function handleSendMessage(userMessage: string) {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: userMessage }),
    });

    const data = await response.json();
    const aiResponse = data.message;

    console.log("DeepSeek Response:", aiResponse);
    setAiResponse(aiResponse);

    return aiResponse;
  }

  return (
    <div>
      <h1>ABEL</h1>
      <div>
        <p>{aiResponse}</p>
      </div>
      <input
        type="text"
        placeholder="Have a chat..."
        value={userMessage}
        onChange={(e) => setUserMessage(e.target.value)}
      />
      <button onClick={() => handleSendMessage(userMessage)}>Send</button>
    </div>
  );
}
