import { NextResponse } from "next/server";
import { deepseek } from "@/lib/ai/deepseek";

export async function POST(request: Request) {
  const { message } = await request.json();

  const response = await deepseek(message);

  return NextResponse.json({ message: response });
}
