import type { Router } from "express";
import { suggestSubstitution } from "../services/geminiSubstitutionService.js";
import { suggestSubstitutionRequestSchema } from "../utils/schemas.js";

export function registerSuggestSubstitution(router: Router): void {
  router.post("/suggest-substitution", async (req, res, next) => {
    try {
      const body = suggestSubstitutionRequestSchema.parse(req.body);
      const result = await suggestSubstitution(body);
      res.status(200).json(result);
    } catch (e) {
      next(e);
    }
  });
}
