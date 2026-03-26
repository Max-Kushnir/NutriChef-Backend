import { Router } from "express";
import { registerGenerateMeals } from "./generateMeals.js";
import { registerGenerateRecipe } from "./generateRecipe.js";
import { registerSuggestSubstitution } from "./suggestSubstitution.js";

const router = Router();

registerGenerateMeals(router);
registerGenerateRecipe(router);
registerSuggestSubstitution(router);

export { router as routes };
