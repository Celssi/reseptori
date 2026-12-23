import type { Recipe, RecipeComponent } from '@/types';
import { parseOptionalMinutes } from '@/lib/recipeMinutes';

export type RecipeWriteData = Omit<Recipe, 'id' | 'createdAt' | 'updatedAt'>;

export type BuildRecipeWriteDataInput = {
  name: string;
  category: string;
  notes: string;
  servings: number | '';
  prepMinutes: number | '';
  cookMinutes: number | '';
  createdBy: string;
  isMultiComponent: boolean;
  ingredients: string[];
  steps: string[];
  components: RecipeComponent[];
};

/** Firestore rejects undefined field values; omit those keys instead. */
export function stripUndefinedFields(
  data: Record<string, unknown>
): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(data)) {
    if (value !== undefined) {
      result[key] = value;
    }
  }
  return result;
}

/**
 * Builds the Firestore write payload from editor values.
 * Notes are always a string (empty when unused). Servings is omitted when empty.
 * Never writes undefined (Firestore rejects it).
 */
export function buildRecipeWriteData(
  input: BuildRecipeWriteDataInput
): RecipeWriteData {
  const payload: Record<string, unknown> = {
    name: input.name.trim(),
    category: input.category.trim(),
    createdBy: input.createdBy,
    notes: input.notes.trim(),
    ingredients: [],
    steps: [],
  };

  if (typeof input.servings === 'number') {
    payload.servings = input.servings;
  }

  const prepMinutes = parseOptionalMinutes(input.prepMinutes);
  if (prepMinutes !== undefined) {
    payload.prepMinutes = prepMinutes;
  }

  const cookMinutes = parseOptionalMinutes(input.cookMinutes);
  if (cookMinutes !== undefined) {
    payload.cookMinutes = cookMinutes;
  }

  if (input.isMultiComponent) {
    payload.components = input.components;
    payload.ingredients = [];
    payload.steps = [];
  } else {
    payload.ingredients = input.ingredients.filter(ing => ing.trim());
    payload.steps = input.steps.filter(step => step.trim());
  }

  return stripUndefinedFields(payload) as RecipeWriteData;
}
