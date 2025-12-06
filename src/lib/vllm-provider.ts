// file: vllm-provider.ts
import { createOpenAICompatible } from "@ai-sdk/openai-compatible";

export interface VllmProviderOptions {
  baseURL: string;
  apiKey?: string;
  headers?: Record<string, string>;
}

// Tworzymy instancję providera
export function createVllmProvider(options: VllmProviderOptions) {
  return createOpenAICompatible({
    baseURL: options.baseURL,
    apiKey: options.apiKey,
    headers: options.headers,
    name: "vllm",
  });
}
