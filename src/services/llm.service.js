import { GoogleGenAI } from "@google/genai";

export async function llmCall(prompt) {
  const ai = new GoogleGenAI({
    apiKey: process.env.LLM_SECRET_KEY,
  });

  const interaction = await ai.interactions.create({
    model: process.env.GEMINI_MODEL,
    input: prompt,
    tools: [
      {
        type: "url_context",
      },
    ],
  });

  return interaction.output_text;
}
