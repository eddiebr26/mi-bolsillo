import { GoogleGenAI } from "@google/genai";

import { DEFAULT_GEMINI_MODEL } from "./constants";

export type CallGeminiOptions = {
  prompt: string;
  temperature?: number;
  responseMimeType?: "text/plain" | "application/json";
};

export async function callGemini({
  prompt,
  temperature = 0.4,
  responseMimeType = "application/json",
}: CallGeminiOptions): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error(
      "GEMINI_API_KEY no está configurada en .env.local."
    );
  }

  const ai = new GoogleGenAI({
    apiKey,
  });

  const response = await ai.models.generateContent({
    model: DEFAULT_GEMINI_MODEL,
    contents: prompt,
    config: {
      temperature,
      responseMimeType,
    },
  });

  const text = response.text?.trim();

  if (!text) {
    throw new Error(
      "Gemini no devolvió una respuesta."
    );
  }

  return text;
}