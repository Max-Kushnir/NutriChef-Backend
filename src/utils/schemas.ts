import { z } from "zod";

export const macrosSchema = z.object({
  calories: z.coerce.number().nonnegative(),
  protein: z.coerce.number().nonnegative(),
  carbs: z.coerce.number().nonnegative(),
  fat: z.coerce.number().nonnegative(),
});

export type Macros = z.infer<typeof macrosSchema>;

export const contextSchema = z.object({
  macros: macrosSchema,
  budget: z.coerce.number().nonnegative(),
  servings: z.coerce.number().int().min(1),
  diet: z.string().trim().min(1),
  cuisine: z.string().trim().min(1),
  craving: z.string().trim().min(1),
});

export type MealContext = z.infer<typeof contextSchema>;

export const generateMealsRequestSchema = z.object({
  macros: macrosSchema,
  budget: z.coerce.number().nonnegative(),
  servings: z.coerce.number().int().min(1),
  diet: z.string().trim().min(1),
  cuisine: z.string().trim().min(1),
  craving: z.string().trim().min(1),
});

export const generateRecipeRequestSchema = z.object({
  meal_name: z.string().trim().min(1),
  context: contextSchema,
});

/** Loose object for substitution context (frontend may extend). */
export const suggestSubstitutionRequestSchema = z.object({
  ingredient: z.string().trim().min(1),
  meal_context: z.record(z.string(), z.unknown()),
});

/** LLM output: meals list */
export const mealsResponseSchema = z.object({
  meals: z
    .array(
      z.object({
        id: z.string().min(1).optional(),
        name: z.string().min(1),
        macros: macrosSchema,
        cost_per_serving: z.number().nonnegative(),
        description: z.string(),
      })
    )
    .min(5)
    .max(8),
});

/** LLM output: recipe */
export const recipeResponseSchema = z.object({
  meal_name: z.string().min(1),
  servings: z.coerce.number().int().min(1),
  ingredients: z.array(
    z.object({
      id: z.string().min(1).optional(),
      name: z.string().min(1),
      quantity: z.string().min(1),
      cost: z.number().nonnegative(),
      macros: macrosSchema,
    })
  ),
  total_cost: z.number().nonnegative(),
  macros: macrosSchema,
  instructions: z.array(z.string().trim().min(1)).default([]),
});

/** LLM output: substitutions */
export const substitutionsResponseSchema = z.object({
  substitutions: z
    .array(
      z.object({
        id: z.string().min(1).optional(),
        name: z.string().min(1),
        quantity: z.string().trim().min(1),
        macro_diff: z.object({
          calories: z.number(),
          protein: z.number(),
          carbs: z.number(),
          fat: z.number(),
        }),
        cost_diff: z.number(),
      })
    )
    .min(2)
    .max(3),
});
