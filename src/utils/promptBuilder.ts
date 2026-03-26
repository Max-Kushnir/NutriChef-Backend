import type { MealContext } from "./schemas.js";

const JSON_RULES = `You must respond with VALID JSON ONLY. No markdown, no code fences, no commentary.
All numbers must be JSON numbers (not strings). Do not include trailing commas.`;

export function buildGenerateMealsPrompt(input: MealContext & { budget: number }): string {
  const { macros, budget, servings, diet, cuisine, craving } = input;
  return `${JSON_RULES}

Generate exactly 5 to 8 distinct meal ideas that roughly align with these targets (per serving):
- Calories: ${macros.calories}
- Protein (g): ${macros.protein}
- Carbs (g): ${macros.carbs}
- Fat (g): ${macros.fat}
Constraints:
- Approximate budget per serving: ${budget} (currency-agnostic; use a single consistent unit)
- Servings context for scaling ideas: ${servings}
- Diet: ${diet}
- Cuisine: ${cuisine}
- Craving / style: ${craving}

Macros and costs are ESTIMATES only.

Return JSON with this exact shape:
{
  "meals": [
    {
      "name": "string",
      "macros": { "calories": number, "protein": number, "carbs": number, "fat": number },
      "cost_per_serving": number,
      "description": "string"
    }
  ]
}

Do not include "id" fields; the server will assign ids.`;
}

export function buildGenerateRecipePrompt(mealName: string, context: MealContext): string {
  return `${JSON_RULES}

Create a practical recipe for: "${mealName}".
Context (targets are per-serving unless noted):
- Target macros per serving: calories ${context.macros.calories}, protein ${context.macros.protein}g, carbs ${context.macros.carbs}g, fat ${context.macros.fat}g
- Budget per serving (estimate): ${context.budget}
- Recipe servings: ${context.servings}
- Diet: ${context.diet}
- Cuisine: ${context.cuisine}
- Craving: ${context.craving}

Provide ingredient quantities for ${context.servings} servings total.
Assign an approximate cost per ingredient and a total_cost (rough grocery estimate, same unit as budget).

Return JSON with this exact shape:
{
  "meal_name": "string",
  "servings": number,
  "ingredients": [
    {
      "name": "string",
      "quantity": "string",
      "cost": number,
      "macros": { "calories": number, "protein": number, "carbs": number, "fat": number }
    }
  ],
  "total_cost": number,
  "macros": { "calories": number, "protein": number, "carbs": number, "fat": number },
  "instructions": ["string"]
}

Ingredient macros and final "macros" must both be per serving estimates. "instructions" must contain concise cooking steps.`;
}

export function buildSuggestSubstitutionPrompt(
  ingredient: string,
  mealContext: Record<string, unknown>
): string {
  return `${JSON_RULES}

Suggest 2 to 3 substitute ingredients for: "${ingredient}".
Use this meal context (JSON) to keep swaps plausible:
${JSON.stringify(mealContext)}

For each substitution, estimate how macros (per serving of the finished dish) would change if this ingredient replaced the original, and cost change (same currency unit as elsewhere; can be negative).

Return JSON with this exact shape:
{
  "substitutions": [
    {
      "name": "string",
      "quantity": "string",
      "macro_diff": { "calories": number, "protein": number, "carbs": number, "fat": number },
      "cost_diff": number
    }
  ]
}`;
}

export function buildStrictRetrySuffix(): string {
  return `CRITICAL: Your previous output was invalid. Output ONLY a single JSON object. No text before or after.`;
}
