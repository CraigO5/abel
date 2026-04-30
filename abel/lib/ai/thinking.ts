import { getDeepseekChatCompletion } from "./deepseek";
import { ModelMessage } from "@/types";
import { THINKING_PROMPT } from "./config";

export interface Emotion {
  valence: number;
  arousal: number;
}

export async function getFeeling(messages: ModelMessage[]) {
  const response = await getDeepseekChatCompletion(
    THINKING_PROMPT,
    messages as ModelMessage[],
  );
  if (!response) {
    throw new Error("Failed to get feeling");
  }

  console.log("Emotional response:", response);

  return JSON.parse(response) as Emotion;
}
