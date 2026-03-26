import { GoogleGenerativeAI } from "@google/generative-ai";
import { getGeminiApiKey, loadEnv } from "../utils/env.js";
import { HttpError } from "../utils/httpErrors.js";

let cached: GoogleGenerativeAI | null = null;

export function getGenAI(): GoogleGenerativeAI {
  if (!cached) {
    let key: string;
    try {
      key = getGeminiApiKey();
    } catch {
      throw new HttpError(503, "GEMINI_API_KEY is not configured", "MISSING_API_KEY");
    }
    cached = new GoogleGenerativeAI(key);
  }
  return cached;
}

export async function generateGeminiJsonText(
  prompt: string,
  temperature: number
): Promise<string> {
  const env = loadEnv();
  const genAI = getGenAI();
  const model = genAI.getGenerativeModel({
    model: env.GEMINI_MODEL,
    generationConfig: {
      responseMimeType: "application/json",
      temperature,
    },
  });

  try {
    const result = await model.generateContent(prompt);
    const text = result.response.text();
    if (!text || !text.trim()) {
      throw new HttpError(502, "Gemini returned an empty response", "GEMINI_EMPTY");
    }
    return text;
  } catch (e) {
    if (e instanceof HttpError) throw e;
    const message = e instanceof Error ? e.message : String(e);
    throw new HttpError(502, "Gemini request failed", "GEMINI_UPSTREAM", {
      cause: message,
    });
  }
}
