import type { Recipe, RecipeComponent } from '@/types';

export type RecipeWriteData = Omit<Recipe, 'id' | 'createdAt' | 'updatedAt'>;

export type BuildRecipeWriteDataInput = {
  name: string;
  category: string;
  notes: string;
  servings: number | '';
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
 * Optional empty fields (notes, servings) are omitted rather than set to undefined.
 */
export function buildRecipeWriteData(
  input: BuildRecipeWriteDataInput
): RecipeWriteData {
  const notes = input.notes.trim();
  const payload: Record<string, unknown> = {
    name: input.name.trim(),
    category: input.category.trim(),
    createdBy: input.createdBy,
    ingredients: [],
    steps: [],
  };

  if (notes) {
    payload.notes = notes;
  }
  if (typeof input.servings === 'number') {
    payload.servings = input.servings;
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
