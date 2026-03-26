import type { Router } from "express";
import { generateRecipe } from "../services/geminiRecipeService.js";
import { generateRecipeRequestSchema } from "../utils/schemas.js";

export function registerGenerateRecipe(router: Router): void {
  router.post("/generate-recipe", async (req, res, next) => {
    try {
      const body = generateRecipeRequestSchema.parse(req.body);
      const result = await generateRecipe(body);
      res.status(200).json(result);
    } catch (e) {
      next(e);
    }
  });
}
