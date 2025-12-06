import { openai } from "@ai-sdk/openai";
import type { UIMessage } from "ai";
import { convertToModelMessages, streamText } from "ai";

export async function POST(request: Request) {
  const { messages } = (await request.json()) as { messages: UIMessage[] };

  const result = streamText({
    model: openai("gpt-4.1"),
    messages: convertToModelMessages(messages),
  });

  return result.toUIMessageStreamResponse();
}
