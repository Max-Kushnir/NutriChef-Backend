import { buildGenerateMealsPrompt, buildStrictRetrySuffix } from "../utils/promptBuilder.js";
import { newMealId } from "../utils/ids.js";
import { parseAndValidate } from "../utils/jsonOnly.js";
import { generateMealsRequestSchema, mealsResponseSchema } from "../utils/schemas.js";
import type { z } from "zod";
import { HttpError } from "../utils/httpErrors.js";
import { generateGeminiJsonText } from "./geminiClient.js";

type GenerateMealsInput = z.infer<typeof generateMealsRequestSchema>;

export type GenerateMealsOutput = {
  meals: Array<{
    id: string;
    name: string;
    macros: { calories: number; protein: number; carbs: number; fat: number };
    cost_per_serving: number;
    description: string;
  }>;
};

export async function generateMeals(input: GenerateMealsInput): Promise<GenerateMealsOutput> {
  const prompt = buildGenerateMealsPrompt(input);
  let raw = await generateGeminiJsonText(prompt, 0.55);

  let validated = parseAndValidate(raw, mealsResponseSchema);
  if (!validated.ok) {
    raw = await generateGeminiJsonText(`${prompt}\n\n${buildStrictRetrySuffix()}`, 0);
    validated = parseAndValidate(raw, mealsResponseSchema);
  }

  if (!validated.ok) {
    throw new HttpError(500, "Model output could not be parsed as valid meals JSON", "MODEL_OUTPUT_INVALID", {
      detail: validated.error,
    });
  }

  const meals = validated.data.meals.map((m) => ({
    id: m.id && m.id.trim() ? m.id.trim() : newMealId(),
    name: m.name,
    macros: m.macros,
    cost_per_serving: m.cost_per_serving,
    description: m.description,
  }));

  return { meals };
}
