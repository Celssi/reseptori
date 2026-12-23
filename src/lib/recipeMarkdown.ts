import type { Recipe, RecipeComponent } from '@/types';
import { personsLabel } from '@/lib/finnishPlural';
import { parseOptionalMinutes } from '@/lib/recipeMinutes';

export type MarkdownRecipe = Pick<
  Recipe,
  | 'name'
  | 'category'
  | 'ingredients'
  | 'steps'
  | 'components'
  | 'servings'
  | 'prepMinutes'
  | 'cookMinutes'
  | 'notes'
>;

export type ParsedRecipe = {
  name: string;
  category: string;
  ingredients: string[];
  steps: string[];
  components?: RecipeComponent[];
  servings?: number;
  prepMinutes?: number;
  cookMinutes?: number;
  notes?: string;
};

type ParseMode = 'meta' | 'ingredients' | 'steps' | 'notes';

type DraftRecipe = {
  name: string;
  category: string;
  ingredients: string[];
  steps: string[];
  components: RecipeComponent[];
  servings?: number;
  prepMinutes?: number;
  cookMinutes?: number;
  notes: string[];
  currentComponent: RecipeComponent | null;
  mode: ParseMode;
};

const META_LINE =
  /^\*\*(Annokset|Valmistusaika|Kypsennysaika):\*\*\s*(.+)\s*$/i;
const NUMBERED_STEP = /^\d+\.\s+(.*)$/;

function emptyDraft(name: string, category: string): DraftRecipe {
  return {
    name,
    category,
    ingredients: [],
    steps: [],
    components: [],
    notes: [],
    currentComponent: null,
    mode: 'meta',
  };
}

function currentLists(draft: DraftRecipe): {
  ingredients: string[];
  steps: string[];
} {
  if (draft.currentComponent) {
    return draft.currentComponent;
  }
  return draft;
}

function finishComponent(draft: DraftRecipe) {
  if (!draft.currentComponent) return;
  if (draft.currentComponent.name.trim()) {
    draft.components.push({
      name: draft.currentComponent.name.trim(),
      ingredients: draft.currentComponent.ingredients,
      steps: draft.currentComponent.steps,
    });
  }
  draft.currentComponent = null;
}

function finishRecipe(draft: DraftRecipe | null): ParsedRecipe | null {
  if (!draft) return null;
  finishComponent(draft);
  const name = draft.name.trim();
  if (!name) return null;

  const notes = draft.notes.join('\n').trim();
  const parsed: ParsedRecipe = {
    name,
    category: draft.category.trim(),
    ingredients: draft.ingredients,
    steps: draft.steps,
  };

  if (draft.components.length > 0) {
    parsed.components = draft.components;
    parsed.ingredients = [];
    parsed.steps = [];
  }
  if (draft.servings !== undefined) {
    parsed.servings = draft.servings;
  }
  if (draft.prepMinutes !== undefined) {
    parsed.prepMinutes = draft.prepMinutes;
  }
  if (draft.cookMinutes !== undefined) {
    parsed.cookMinutes = draft.cookMinutes;
  }
  if (notes) {
    parsed.notes = notes;
  }
  return parsed;
}

function applyMeta(draft: DraftRecipe, label: string, value: string) {
  const key = label.toLowerCase();
  if (key === 'annokset') {
    const servings = parseOptionalMinutes(value);
    if (servings !== undefined) {
      draft.servings = servings;
    }
    return;
  }
  if (key === 'valmistusaika') {
    const minutes = parseOptionalMinutes(value);
    if (minutes !== undefined) {
      draft.prepMinutes = minutes;
    }
    return;
  }
  if (key === 'kypsennysaika') {
    const minutes = parseOptionalMinutes(value);
    if (minutes !== undefined) {
      draft.cookMinutes = minutes;
    }
  }
}

function appendRecipeMarkdown(
  markdown: string,
  recipe: MarkdownRecipe
): string {
  let next = markdown;
  next += `### ${recipe.name}\n\n`;

  if (recipe.servings) {
    next += `**Annokset:** ${personsLabel(recipe.servings)}\n\n`;
  }
  if (typeof recipe.prepMinutes === 'number' && recipe.prepMinutes > 0) {
    next += `**Valmistusaika:** ${recipe.prepMinutes} min\n\n`;
  }
  if (typeof recipe.cookMinutes === 'number' && recipe.cookMinutes > 0) {
    next += `**Kypsennysaika:** ${recipe.cookMinutes} min\n\n`;
  }

  if (recipe.components && recipe.components.length > 0) {
    next += `**Osat:**\n\n`;
    recipe.components.forEach(component => {
      next += `#### ${component.name}\n\n`;
      next += `**Ainekset:**\n\n`;
      (component.ingredients ?? []).forEach(ingredient => {
        next += `- ${ingredient}\n`;
      });
      next += '\n';
      next += `**Valmistus:**\n\n`;
      (component.steps ?? []).forEach((step, index) => {
        next += `${index + 1}. ${step}\n`;
      });
      next += '\n';
    });
  } else {
    if ((recipe.ingredients ?? []).length > 0) {
      next += `**Ainekset:**\n\n`;
      recipe.ingredients.forEach(ingredient => {
        next += `- ${ingredient}\n`;
      });
      next += '\n';
    }
    if ((recipe.steps ?? []).length > 0) {
      next += `**Valmistus:**\n\n`;
      recipe.steps.forEach((step, index) => {
        next += `${index + 1}. ${step}\n`;
      });
      next += '\n';
    }
  }

  if (recipe.notes) {
    next += `**Muistiinpanot:**\n\n${recipe.notes}\n\n`;
  }

  next += '---\n\n';
  return next;
}

/** Builds the same markdown file that Vie reseptit downloads. */
export function recipesToMarkdown(
  recipes: MarkdownRecipe[],
  exportedAt: Date = new Date()
): string {
  let markdown = '# Reseptori - Kaikki reseptit\n\n';
  markdown += `Viety: ${exportedAt.toLocaleDateString('fi-FI')}\n\n`;
  markdown += `Yhteensä ${recipes.length} reseptiä\n\n---\n\n`;

  const recipesByCategory: { [key: string]: MarkdownRecipe[] } = {};
  recipes.forEach(recipe => {
    if (!recipesByCategory[recipe.category]) {
      recipesByCategory[recipe.category] = [];
    }
    recipesByCategory[recipe.category].push(recipe);
  });

  const sortedCategories = Object.keys(recipesByCategory).sort();

  sortedCategories.forEach(category => {
    markdown += `## ${category}\n\n`;
    const categoryRecipes = recipesByCategory[category] ?? [];
    categoryRecipes.forEach(recipe => {
      markdown = appendRecipeMarkdown(markdown, recipe);
    });
  });

  return markdown;
}

/**
 * Parses the Reseptori export format, or a documented subset:
 * `###` recipe headings, optional `##` categories, ingredient lists,
 * numbered steps, `####` components, and the bold metadata labels.
 */
export function parseRecipesFromMarkdown(source: string): ParsedRecipe[] {
  const lines = source.replace(/\r\n/g, '\n').split('\n');
  const recipes: ParsedRecipe[] = [];
  let category = '';
  let draft: DraftRecipe | null = null;

  const pushDraft = () => {
    const parsed = finishRecipe(draft);
    if (parsed) {
      recipes.push(parsed);
    }
    draft = null;
  };

  for (const rawLine of lines) {
    const line = rawLine.trimEnd();
    const trimmed = line.trim();

    if (trimmed === '---') {
      pushDraft();
      continue;
    }

    if (trimmed.startsWith('### ') && !trimmed.startsWith('#### ')) {
      pushDraft();
      draft = emptyDraft(trimmed.slice(4).trim(), category);
      continue;
    }

    if (trimmed.startsWith('## ') && !trimmed.startsWith('### ')) {
      pushDraft();
      category = trimmed.slice(3).trim();
      continue;
    }

    if (!draft) {
      continue;
    }

    if (trimmed.startsWith('#### ')) {
      finishComponent(draft);
      draft.currentComponent = {
        name: trimmed.slice(5).trim(),
        ingredients: [],
        steps: [],
      };
      draft.mode = 'meta';
      continue;
    }

    if (/^\*\*Osat:\*\*$/i.test(trimmed)) {
      draft.mode = 'meta';
      continue;
    }

    if (/^\*\*Ainekset:\*\*$/i.test(trimmed)) {
      draft.mode = 'ingredients';
      continue;
    }

    if (/^\*\*Valmistus:\*\*$/i.test(trimmed)) {
      draft.mode = 'steps';
      continue;
    }

    if (/^\*\*Muistiinpanot:\*\*$/i.test(trimmed)) {
      draft.mode = 'notes';
      continue;
    }

    const meta = trimmed.match(META_LINE);
    if (meta) {
      applyMeta(draft, meta[1], meta[2]);
      draft.mode = 'meta';
      continue;
    }

    if (!trimmed) {
      if (draft.mode === 'notes') {
        draft.notes.push('');
      }
      continue;
    }

    if (draft.mode === 'ingredients' && trimmed.startsWith('- ')) {
      currentLists(draft).ingredients.push(trimmed.slice(2).trim());
      continue;
    }

    if (draft.mode === 'steps') {
      const numbered = trimmed.match(NUMBERED_STEP);
      if (numbered) {
        currentLists(draft).steps.push(numbered[1].trim());
        continue;
      }
    }

    if (draft.mode === 'notes') {
      draft.notes.push(line.trim() === trimmed ? trimmed : line);
    }
  }

  pushDraft();
  return recipes;
}
