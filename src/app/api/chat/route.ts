import { createOpenAI } from "@ai-sdk/openai";
import type { UIMessage } from "ai";
import { convertToModelMessages, streamText } from "ai";

const pllum = createOpenAI({
  baseURL: "https://apim-pllum-tst-pcn.azure-api.net/vllm/v1",
  apiKey: "EMPTY",
  headers: {
    "Ocp-Apim-Subscription-Key": process.env.PLLUM_API_KEY ?? "",
  },
});

export async function POST(request: Request) {
  const { messages } = (await request.json()) as unknown as {
    messages: UIMessage[];
  };

  const result = streamText({
    model: pllum("CYFRAGOVPL/pllum-12b-nc-chat-250715"),
    messages: convertToModelMessages(messages),
  });

  return result.toTextStreamResponse();
}
