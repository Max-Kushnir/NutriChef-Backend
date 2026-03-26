import type { Router } from "express";
import { generateMeals } from "../services/geminiMealsService.js";
import { generateMealsRequestSchema } from "../utils/schemas.js";

export function registerGenerateMeals(router: Router): void {
  router.post("/generate-meals", async (req, res, next) => {
    try {
      const body = generateMealsRequestSchema.parse(req.body);
      const result = await generateMeals(body);
      res.status(200).json(result);
    } catch (e) {
      next(e);
    }
  });
}
