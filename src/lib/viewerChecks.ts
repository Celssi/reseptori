/** Per-recipe checkmarks (steps and ingredients) live in sessionStorage under
 * `reseptori-checks:{recipeId}` so they survive a trip back to the list and a
 * reload in the same tab. A new tab starts empty. */

export interface ViewerChecks {
  ingredients: number[];
  steps: number[];
}

function toIndexList(value: unknown, count: number): number[] | undefined {
  if (!Array.isArray(value)) return undefined;

  const indices: number[] = [];
  const seen = new Set<number>();
  for (const item of value) {
    if (
      typeof item === 'number' &&
      Number.isInteger(item) &&
      item >= 0 &&
      item < count &&
      !seen.has(item)
    ) {
      seen.add(item);
      indices.push(item);
    }
  }
  return indices;
}

/** Parses stored checks for a recipe. Invalid JSON, a missing key, malformed
 * entries and indices that fall outside the current counts (the recipe changed
 * since it was stored) all degrade to empty lists or to the surviving indices
 * instead of throwing. */
export function parseChecks(
  raw: string | null,
  ingredientCount: number,
  stepCount: number
): ViewerChecks {
  const empty: ViewerChecks = { ingredients: [], steps: [] };
  if (!raw) return empty;

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return empty;
  }
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    return empty;
  }

  const record = parsed as Record<string, unknown>;
  return {
    ingredients: toIndexList(record.ingredients, ingredientCount) ?? [],
    steps: toIndexList(record.steps, stepCount) ?? [],
  };
}

export function viewerChecksStorageKey(recipeId: string): string {
  return `reseptori-checks:${recipeId}`;
}

/** Reads the checks stored for a recipe. Absent or invalid data yields empty lists. */
export function readViewerChecks(
  recipeId: string,
  ingredientCount: number,
  stepCount: number
): ViewerChecks {
  try {
    return parseChecks(
      sessionStorage.getItem(viewerChecksStorageKey(recipeId)),
      ingredientCount,
      stepCount
    );
  } catch {
    // Private mode can block sessionStorage. Checks start empty.
    return { ingredients: [], steps: [] };
  }
}

/** Persists the checks for a recipe. Storage failures are ignored. */
export function writeViewerChecks(recipeId: string, checks: ViewerChecks) {
  try {
    sessionStorage.setItem(
      viewerChecksStorageKey(recipeId),
      JSON.stringify(checks)
    );
  } catch {
    // Ignore storage failures.
  }
}
