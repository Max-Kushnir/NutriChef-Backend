import {
  buildGenerateRecipePrompt,
  buildStrictRetrySuffix,
} from "../utils/promptBuilder.js";
import { newIngredientId } from "../utils/ids.js";
import { parseAndValidate } from "../utils/jsonOnly.js";
import { generateRecipeRequestSchema, recipeResponseSchema } from "../utils/schemas.js";
import type { z } from "zod";
import { HttpError } from "../utils/httpErrors.js";
import { generateGeminiJsonText } from "./geminiClient.js";

type GenerateRecipeInput = z.infer<typeof generateRecipeRequestSchema>;

export type GenerateRecipeOutput = {
  meal_name: string;
  servings: number;
  ingredients: Array<{
    id: string;
    name: string;
    quantity: string;
    cost: number;
    macros: { calories: number; protein: number; carbs: number; fat: number };
  }>;
  total_cost: number;
  macros: { calories: number; protein: number; carbs: number; fat: number };
  instructions: string[];
};

export async function generateRecipe(input: GenerateRecipeInput): Promise<GenerateRecipeOutput> {
  const prompt = buildGenerateRecipePrompt(input.meal_name, input.context);
  let raw = await generateGeminiJsonText(prompt, 0.5);

  let validated = parseAndValidate(raw, recipeResponseSchema);
  if (!validated.ok) {
    raw = await generateGeminiJsonText(`${prompt}\n\n${buildStrictRetrySuffix()}`, 0);
    validated = parseAndValidate(raw, recipeResponseSchema);
  }

  if (!validated.ok) {
    throw new HttpError(500, "Model output could not be parsed as valid recipe JSON", "MODEL_OUTPUT_INVALID", {
      detail: validated.error,
    });
  }

  const r = validated.data;
  return {
    meal_name: input.meal_name,
    servings: r.servings,
    ingredients: r.ingredients.map((ingredient) => ({
      id: ingredient.id && ingredient.id.trim() ? ingredient.id.trim() : newIngredientId(),
      name: ingredient.name,
      quantity: ingredient.quantity,
      cost: ingredient.cost,
      macros: ingredient.macros,
    })),
    total_cost: r.total_cost,
    macros: r.macros,
    instructions: r.instructions ?? [],
  };
}
