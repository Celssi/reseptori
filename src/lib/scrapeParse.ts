export interface RecipeComponent {
  name: string;
  ingredients: string[];
  steps: string[];
}

export interface ExtractedContent {
  name: string;
  ingredients: string[];
  steps: string[];
  components?: RecipeComponent[];
  category?: string;
  servings?: number;
  notes?: string;
}

export const RECIPE_JSON_SCHEMA = {
  type: 'object',
  properties: {
    name: { type: 'string' },
    ingredients: { type: 'array', items: { type: 'string' } },
    steps: { type: 'array', items: { type: 'string' } },
    components: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          ingredients: { type: 'array', items: { type: 'string' } },
          steps: { type: 'array', items: { type: 'string' } },
        },
        required: ['name', 'ingredients', 'steps'],
      },
    },
    category: { type: 'string' },
    servings: { type: 'number' },
    notes: { type: 'string' },
    error: { type: 'string' },
  },
  required: ['name'],
} as const;

function normalizeStringArray(value: unknown): string[] {
  if (Array.isArray(value)) {
    const result: string[] = [];
    for (const item of value) {
      const normalized = typeof item === 'string' ? item : String(item);
      if (normalized.trim().length > 0) {
        result.push(normalized);
      }
    }
    return result;
  }
  if (typeof value === 'string' && value.trim()) {
    return [value.trim()];
  }
  return [];
}

function normalizeRecipeComponent(raw: unknown): RecipeComponent | null {
  if (!raw || typeof raw !== 'object') {
    return null;
  }
  const o = raw as Record<string, unknown>;
  const name = typeof o.name === 'string' ? o.name.trim() : '';
  if (!name) {
    return null;
  }
  return {
    name,
    ingredients: normalizeStringArray(o.ingredients),
    steps: normalizeStringArray(o.steps),
  };
}

export function normalizeExtractedContent(
  data: unknown
): ExtractedContent | null {
  if (!data || typeof data !== 'object') {
    return null;
  }
  const o = data as Record<string, unknown>;
  if (o.error) {
    return null;
  }
  const name = typeof o.name === 'string' ? o.name.trim() : '';
  if (!name) {
    return null;
  }

  const ingredients = normalizeStringArray(o.ingredients);
  const steps = normalizeStringArray(o.steps);

  let components: RecipeComponent[] | undefined;
  if (o.components !== undefined) {
    if (!Array.isArray(o.components)) {
      return null;
    }
    const comps = o.components
      .map(normalizeRecipeComponent)
      .filter((c): c is RecipeComponent => c !== null);
    if (o.components.length > 0 && comps.length === 0) {
      return null;
    }
    if (comps.length > 0) {
      components = comps;
    }
  }

  const out: ExtractedContent = { name, ingredients, steps };
  if (components) {
    out.components = components;
  }
  if (typeof o.category === 'string' && o.category.trim()) {
    out.category = o.category.trim();
  }
  if (typeof o.notes === 'string') {
    out.notes = o.notes;
  }
  if (typeof o.servings === 'number' && Number.isFinite(o.servings)) {
    out.servings = o.servings;
  } else if (typeof o.servings === 'string') {
    const n = Number(o.servings);
    if (Number.isFinite(n)) {
      out.servings = n;
    }
  }
  return out;
}

function stripFence(text: string): string {
  return text
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/u, '');
}

/** Parses recipe JSON. Prefers the whole payload over a greedy brace match. */
export function parseAIResponse(responseText: string): ExtractedContent | null {
  const cleaned = stripFence(responseText);
  const candidates = [cleaned];
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start >= 0 && end > start) {
    candidates.push(cleaned.slice(start, end + 1));
  }
  for (const candidate of candidates) {
    try {
      const parsed: unknown = JSON.parse(candidate);
      const normalized = normalizeExtractedContent(parsed);
      if (normalized) return normalized;
    } catch {
      // try next candidate
    }
  }
  return null;
}
