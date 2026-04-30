// Please install OpenAI SDK first: `npm install openai`

import OpenAI from "openai";
import { ABEL_PROMPT } from "./config";

type ModelMessage = {
  role: "user" | "assistant";
  content: string;
};

const openai = new OpenAI({
  baseURL: "https://api.deepseek.com",
  apiKey: process.env.DEEPSEEK_API_KEY,
});

export async function getDeepseekCompletion(message: string) {
  const completion = await openai.chat.completions.create({
    messages: [{ role: "user", content: message }],
    model: "deepseek-v4-flash",
  });
  const content = completion.choices[0]?.message?.content;

  if (!content) {
    throw new Error("DeepSeek returned an empty completion");
  }

  return content;
}

export async function getDeepseekChatCompletion(messages: ModelMessage[]) {
  const completion = await openai.chat.completions.create({
    messages: [
      { role: "system", content: ABEL_PROMPT },
      ...messages,
    ] as ModelMessage[],
    model: "deepseek-v4-flash",
  });
  const content = completion.choices[0]?.message?.content;

  if (!content) {
    throw new Error("DeepSeek returned an empty chat completion");
  }

  return content;
}
