import type { CSSProperties } from 'react';
import { Recipe, RecipeComponent } from '@/types';

export type EditorListItem = { id: string; value: string };

export type EditorComponent = {
  id: string;
  name: string;
  ingredients: EditorListItem[];
  steps: EditorListItem[];
};

export type RecipeEditorErrors = {
  name?: string;
  category?: string;
  ingredients?: string;
  steps?: string;
  components?: string;
};

export type RecipeEditorState = {
  name: string;
  category: string;
  ingredients: EditorListItem[];
  steps: EditorListItem[];
  components: EditorComponent[];
  isMultiComponent: boolean;
  notes: string;
  servings: number | '';
  prepMinutes: number | '';
  cookMinutes: number | '';
  loading: boolean;
  scrapingUrl: string;
  scrapingLoading: boolean;
  showManualImport: boolean;
  errors: RecipeEditorErrors;
};

export type RecipeEditorAction =
  | { type: 'patch'; patch: Partial<RecipeEditorState> }
  | { type: 'setError'; field: keyof RecipeEditorErrors; message?: string }
  | { type: 'clearErrors' }
  | { type: 'applyScraped'; payload: ScrapedRecipePayload };

export type ScrapedRecipePayload = {
  name: string;
  category: string;
  notes: string;
  servings: number | '';
  prepMinutes?: number | '';
  cookMinutes?: number | '';
  components?: RecipeComponent[];
  ingredients?: string[];
  steps?: string[];
};

function createId() {
  return crypto.randomUUID();
}

function toListItems(values: string[]): EditorListItem[] {
  const items = values.length > 0 ? values : [''];
  return items.map(value => ({ id: createId(), value }));
}

function toEditorComponents(components: RecipeComponent[]): EditorComponent[] {
  return components.map(component => ({
    id: createId(),
    name: component.name,
    ingredients: toListItems(component.ingredients),
    steps: toListItems(component.steps),
  }));
}

export function createEmptyComponent(): EditorComponent {
  return {
    id: createId(),
    name: '',
    ingredients: toListItems(['']),
    steps: toListItems(['']),
  };
}

export function createInitialEditorState(
  recipe?: Recipe | null
): RecipeEditorState {
  const empty: RecipeEditorState = {
    name: '',
    category: '',
    ingredients: toListItems(['']),
    steps: toListItems(['']),
    components: [],
    isMultiComponent: false,
    notes: '',
    servings: '',
    prepMinutes: '',
    cookMinutes: '',
    loading: false,
    scrapingUrl: '',
    scrapingLoading: false,
    showManualImport: false,
    errors: {},
  };

  if (!recipe) {
    return empty;
  }

  const hasComponents = Boolean(
    recipe.components && recipe.components.length > 0
  );

  return {
    ...empty,
    name: recipe.name,
    category: recipe.category,
    ingredients: toListItems(
      recipe.ingredients.length > 0 ? recipe.ingredients : ['']
    ),
    steps: toListItems(recipe.steps.length > 0 ? recipe.steps : ['']),
    notes: recipe.notes || '',
    servings: recipe.servings ?? '',
    prepMinutes: recipe.prepMinutes ?? '',
    cookMinutes: recipe.cookMinutes ?? '',
    components: hasComponents ? toEditorComponents(recipe.components!) : [],
    isMultiComponent: hasComponents,
  };
}

export function recipeEditorReducer(
  state: RecipeEditorState,
  action: RecipeEditorAction
): RecipeEditorState {
  switch (action.type) {
    case 'patch':
      return { ...state, ...action.patch };
    case 'setError':
      return {
        ...state,
        errors: {
          ...state.errors,
          [action.field]: action.message,
        },
      };
    case 'clearErrors':
      return { ...state, errors: {} };
    case 'applyScraped': {
      const scraped = action.payload;
      const hasComponents = Boolean(
        scraped.components && scraped.components.length > 0
      );
      return {
        ...state,
        name: scraped.name,
        category: scraped.category,
        notes: scraped.notes,
        servings: scraped.servings,
        prepMinutes: scraped.prepMinutes ?? state.prepMinutes,
        cookMinutes: scraped.cookMinutes ?? state.cookMinutes,
        scrapingUrl: '',
        showManualImport: false,
        components: hasComponents
          ? toEditorComponents(scraped.components!)
          : [],
        isMultiComponent: hasComponents,
        ingredients: hasComponents
          ? toListItems([''])
          : toListItems(
              (scraped.ingredients?.length ?? 0) > 0
                ? scraped.ingredients!
                : ['']
            ),
        steps: hasComponents
          ? toListItems([''])
          : toListItems(
              (scraped.steps?.length ?? 0) > 0 ? scraped.steps! : ['']
            ),
      };
    }
    default:
      return state;
  }
}

export function listItemsToStrings(items: EditorListItem[]): string[] {
  return items.map(item => item.value);
}

export function editorComponentsToRecipeComponents(
  components: EditorComponent[]
): RecipeComponent[] {
  const result: RecipeComponent[] = [];
  for (const component of components) {
    if (!component.name.trim()) {
      continue;
    }
    const ingredients = listItemsToStrings(component.ingredients).filter(
      value => value.trim()
    );
    const steps = listItemsToStrings(component.steps).filter(value =>
      value.trim()
    );
    if (ingredients.length > 0 && steps.length > 0) {
      result.push({
        name: component.name.trim(),
        ingredients,
        steps,
      });
    }
  }
  return result;
}

export function trimmedListItems(items: EditorListItem[]): EditorListItem[] {
  const result: EditorListItem[] = [];
  for (const item of items) {
    if (item.value.trim()) {
      result.push({ id: createId(), value: item.value });
    }
  }
  return result;
}

export function categorySelectStyle(isDark: boolean): CSSProperties {
  return {
    width: '100%',
    height: '44px',
    padding: '0 48px 0 12px',
    border: `1px solid ${isDark ? '#4B5563' : '#D1D5DB'}`,
    borderRadius: '0.375rem',
    fontSize: '1rem',
    background: isDark ? '#2d343e' : '#fffdf9',
    color: isDark ? '#e5e7eb' : '#374151',
    cursor: 'pointer',
    appearance: 'none',
    backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='${
      isDark ? '%239ca3af' : '%236b7280'
    }' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='m6 8 4 4 4-4'/%3e%3c/svg%3e")`,
    backgroundPosition: 'right 12px center',
    backgroundRepeat: 'no-repeat',
    backgroundSize: '16px',
  };
}

export function focusCategorySelect(element: HTMLSelectElement) {
  element.style.borderColor = '#C2410C';
  element.style.boxShadow = '0 0 0 1px #C2410C';
}

export function blurCategorySelect(
  element: HTMLSelectElement,
  isDark: boolean
) {
  element.style.borderColor = isDark ? '#4B5563' : '#D1D5DB';
  element.style.boxShadow = 'none';
}
