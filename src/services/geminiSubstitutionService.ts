import {
  buildSuggestSubstitutionPrompt,
  buildStrictRetrySuffix,
} from "../utils/promptBuilder.js";
import { newSubstitutionId } from "../utils/ids.js";
import { parseAndValidate } from "../utils/jsonOnly.js";
import { substitutionsResponseSchema } from "../utils/schemas.js";
import { HttpError } from "../utils/httpErrors.js";
import { generateGeminiJsonText } from "./geminiClient.js";

export type SuggestSubstitutionOutput = {
  ingredient: string;
  substitutions: Array<{
    id: string;
    name: string;
    quantity: string;
    macro_diff: { calories: number; protein: number; carbs: number; fat: number };
    cost_diff: number;
  }>;
};

export async function suggestSubstitution(input: {
  ingredient: string;
  meal_context: Record<string, unknown>;
}): Promise<SuggestSubstitutionOutput> {
  const prompt = buildSuggestSubstitutionPrompt(input.ingredient, input.meal_context);
  let raw = await generateGeminiJsonText(prompt, 0.45);

  let validated = parseAndValidate(raw, substitutionsResponseSchema);
  if (!validated.ok) {
    raw = await generateGeminiJsonText(`${prompt}\n\n${buildStrictRetrySuffix()}`, 0);
    validated = parseAndValidate(raw, substitutionsResponseSchema);
  }

  if (!validated.ok) {
    throw new HttpError(
      500,
      "Model output could not be parsed as valid substitutions JSON",
      "MODEL_OUTPUT_INVALID",
      { detail: validated.error }
    );
  }

  return {
    ingredient: input.ingredient,
    substitutions: validated.data.substitutions.map((substitution) => ({
      id:
        substitution.id && substitution.id.trim()
          ? substitution.id.trim()
          : newSubstitutionId(),
      name: substitution.name,
      quantity: substitution.quantity,
      macro_diff: substitution.macro_diff,
      cost_diff: substitution.cost_diff,
    })),
  };
}
