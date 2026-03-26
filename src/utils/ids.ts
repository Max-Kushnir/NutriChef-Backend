import { randomBytes } from "node:crypto";

function newId(prefix: string): string {
  return `${prefix}_${randomBytes(8).toString("hex")}`;
}

/** Short unique id for meal rows (stateless; uniqueness per response is enough). */
export function newMealId(): string {
  return newId("m");
}

export function newIngredientId(): string {
  return newId("ing");
}

export function newSubstitutionId(): string {
  return newId("sub");
}
