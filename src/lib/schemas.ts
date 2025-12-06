import { z } from "zod";

export const chatbotAnalysisSchema = z.object({
  shouldAccept: z.boolean(),
  analysis: z.string(),
});
