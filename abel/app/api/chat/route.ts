import { NextResponse } from "next/server";
import { getDeepseekChatCompletion } from "@/lib/ai/deepseek";
import { ABEL_PROMPT } from "@/lib/ai/config";

type ModelMessage = {
  role: "user" | "assistant";
  content: string;
};

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const messages = body?.messages;

    if (!Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json(
        { error: "messages must be a non-empty array" },
        { status: 400 },
      );
    }

    const modelMessages: ModelMessage[] = messages
      .filter((message: unknown): message is ModelMessage =>
        Boolean(
          message &&
          typeof message === "object" &&
          "role" in message &&
          "content" in message &&
          ((message as { role: unknown }).role === "user" ||
            (message as { role: unknown }).role === "assistant") &&
          typeof (message as { content: unknown }).content === "string",
        ),
      )
      .map((message) => ({
        role: message.role,
        content: message.content,
      }));

    if (modelMessages.length === 0) {
      return NextResponse.json(
        { error: "no valid user/assistant messages provided" },
        { status: 400 },
      );
    }

    const response = await getDeepseekChatCompletion(
      ABEL_PROMPT,
      modelMessages,
    );
    return NextResponse.json({ message: response });
  } catch (error) {
    console.error("Chat route failed:", error);
    return NextResponse.json(
      { error: "failed to generate response" },
      { status: 500 },
    );
  }
}
