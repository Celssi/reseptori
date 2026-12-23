'use client';

import { useReducer } from 'react';
import { Timestamp, deleteField } from 'firebase/firestore';
import { Recipe } from '@/types';
import { createRecipe, updateRecipe } from '@/lib/firestore';
import { auth } from '@/lib/firebase';
import { buildRecipeWriteData } from '@/lib/recipeWriteData';
import { useAuth } from '@/context/AuthContext';
import { toaster } from '@/components/ui/toaster-instance';
import {
  createEmptyComponent,
  createInitialEditorState,
  editorComponentsToRecipeComponents,
  listItemsToStrings,
  recipeEditorReducer,
  trimmedListItems,
  type RecipeEditorErrors,
  type RecipeEditorState,
} from '@/components/recipe/recipeEditorState';

export function useRecipeEditor(
  recipe: Recipe | null | undefined,
  onSave?: (recipe: Recipe) => void
) {
  const [state, dispatch] = useReducer(
    recipeEditorReducer,
    recipe,
    createInitialEditorState
  );
  const { user } = useAuth();

  const patch = (patchState: Partial<RecipeEditorState>) =>
    dispatch({ type: 'patch', patch: patchState });

  const clearFieldError = (field: keyof RecipeEditorErrors) => {
    patch({ errors: { ...state.errors, [field]: undefined } });
  };

  const addIngredient = () => {
    patch({
      ingredients: [
        ...state.ingredients,
        { id: crypto.randomUUID(), value: '' },
      ],
    });
  };

  const removeIngredient = (id: string) => {
    if (state.ingredients.length > 1) {
      patch({
        ingredients: state.ingredients.filter(item => item.id !== id),
      });
    }
  };

  const updateIngredient = (id: string, value: string) => {
    patch({
      ingredients: state.ingredients.map(item =>
        item.id === id ? { ...item, value } : item
      ),
    });
  };

  const addStep = () => {
    patch({
      steps: [...state.steps, { id: crypto.randomUUID(), value: '' }],
    });
  };

  const removeStep = (id: string) => {
    if (state.steps.length > 1) {
      patch({ steps: state.steps.filter(item => item.id !== id) });
    }
  };

  const updateStep = (id: string, value: string) => {
    patch({
      steps: state.steps.map(item =>
        item.id === id ? { ...item, value } : item
      ),
    });
  };

  const addComponent = () => {
    patch({ components: [...state.components, createEmptyComponent()] });
  };

  const removeComponent = (id: string) => {
    if (state.components.length > 1) {
      patch({
        components: state.components.filter(component => component.id !== id),
      });
    }
  };

  const updateComponentName = (id: string, value: string) => {
    patch({
      components: state.components.map(component =>
        component.id === id ? { ...component, name: value } : component
      ),
    });
  };

  const updateComponentListItem = (
    componentId: string,
    list: 'ingredients' | 'steps',
    itemId: string,
    value: string
  ) => {
    patch({
      components: state.components.map(component => {
        if (component.id !== componentId) {
          return component;
        }
        return {
          ...component,
          [list]: component[list].map(item =>
            item.id === itemId ? { ...item, value } : item
          ),
        };
      }),
    });
  };

  const addComponentListItem = (
    componentId: string,
    list: 'ingredients' | 'steps'
  ) => {
    patch({
      components: state.components.map(component => {
        if (component.id !== componentId) {
          return component;
        }
        return {
          ...component,
          [list]: [...component[list], { id: crypto.randomUUID(), value: '' }],
        };
      }),
    });
  };

  const removeComponentListItem = (
    componentId: string,
    list: 'ingredients' | 'steps',
    itemId: string
  ) => {
    patch({
      components: state.components.map(component => {
        if (component.id !== componentId) {
          return component;
        }
        if (component[list].length <= 1) {
          return component;
        }
        return {
          ...component,
          [list]: component[list].filter(item => item.id !== itemId),
        };
      }),
    });
  };

  const toggleMultiComponent = () => {
    if (!state.isMultiComponent && state.components.length === 0) {
      patch({
        isMultiComponent: true,
        components: [
          {
            id: crypto.randomUUID(),
            name: '',
            ingredients: trimmedListItems(state.ingredients),
            steps: trimmedListItems(state.steps),
          },
        ],
        ingredients: [{ id: crypto.randomUUID(), value: '' }],
        steps: [{ id: crypto.randomUUID(), value: '' }],
      });
      return;
    }

    if (state.isMultiComponent && state.components.length === 1) {
      const comp = state.components[0];
      patch({
        isMultiComponent: false,
        ingredients:
          comp.ingredients.length > 0
            ? comp.ingredients
            : [{ id: crypto.randomUUID(), value: '' }],
        steps:
          comp.steps.length > 0
            ? comp.steps
            : [{ id: crypto.randomUUID(), value: '' }],
        components: [],
      });
      return;
    }

    patch({ isMultiComponent: !state.isMultiComponent });
  };

  const validateForm = () => {
    const newErrors: RecipeEditorErrors = {};

    if (!state.name.trim()) {
      newErrors.name = 'Reseptin nimi on pakollinen';
    }

    if (!state.category.trim()) {
      newErrors.category = 'Kategoria on pakollinen';
    }

    if (state.isMultiComponent) {
      if (state.components.length === 0) {
        newErrors.components = 'Vähintään yksi komponentti on pakollinen';
      } else {
        let hasValidComponent = false;
        for (const component of state.components) {
          const filteredIngredients = listItemsToStrings(
            component.ingredients
          ).filter(ing => ing.trim());
          const filteredSteps = listItemsToStrings(component.steps).filter(
            step => step.trim()
          );
          if (
            component.name.trim() &&
            filteredIngredients.length > 0 &&
            filteredSteps.length > 0
          ) {
            hasValidComponent = true;
            break;
          }
        }
        if (!hasValidComponent) {
          newErrors.components =
            'Vähintään yksi komponentti tarvitsee nimen, ainesosia ja vaiheita';
        }
      }
    } else {
      const filteredIngredients = listItemsToStrings(state.ingredients).filter(
        ing => ing.trim()
      );
      if (filteredIngredients.length === 0) {
        newErrors.ingredients = 'Vähintään yksi ainesosa on pakollinen';
      }

      const filteredSteps = listItemsToStrings(state.steps).filter(step =>
        step.trim()
      );
      if (filteredSteps.length === 0) {
        newErrors.steps = 'Vähintään yksi valmistusohje on pakollinen';
      }
    }

    patch({ errors: newErrors });
    return Object.keys(newErrors).length === 0;
  };

  const handleScrapeRecipe = async () => {
    if (!state.scrapingUrl.trim()) {
      toaster.error({
        title: 'Virhe',
        description: 'Anna reseptin URL-osoite.',
      });
      return;
    }

    let parsedScrapeUrl: URL;
    try {
      parsedScrapeUrl = new URL(state.scrapingUrl);
    } catch {
      toaster.error({
        title: 'Virhe',
        description: 'Anna kelvollinen URL-osoite.',
      });
      return;
    }
    if (
      parsedScrapeUrl.protocol !== 'http:' &&
      parsedScrapeUrl.protocol !== 'https:'
    ) {
      toaster.error({
        title: 'Virhe',
        description: 'Käytä http- tai https-osoitetta.',
      });
      return;
    }

    patch({ scrapingLoading: true });

    try {
      const token = await auth.currentUser?.getIdToken();
      if (!token) {
        patch({ scrapingLoading: false });
        toaster.error({
          title: 'Virhe',
          description: 'Kirjautuminen vaaditaan. Kirjaudu sisään uudelleen.',
        });
        return;
      }

      const response = await fetch('/api/scrape', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ url: state.scrapingUrl }),
      });

      if (!response.ok) {
        let message = 'Reseptin lataaminen epäonnistui';
        try {
          const errorBody = (await response.json()) as { error?: string };
          if (errorBody.error) message = errorBody.error;
        } catch {
          // ignore non-JSON error bodies
        }
        throw new Error(message);
      }

      const data = await response.json();

      const scrapedRecipe = data.recipe;
      if (!scrapedRecipe || typeof scrapedRecipe !== 'object') {
        throw new Error('Reseptin lataaminen epäonnistui');
      }
      if (
        typeof scrapedRecipe.name !== 'string' ||
        !scrapedRecipe.name.trim()
      ) {
        throw new Error('Reseptin lataaminen epäonnistui');
      }

      const normalizedServings = ((): number | '' => {
        const v = scrapedRecipe.servings;
        if (v === null || v === undefined || v === '') {
          return '';
        }
        if (typeof v === 'number' && Number.isFinite(v) && v >= 1) {
          return Math.floor(v);
        }
        if (typeof v === 'string') {
          const n = parseInt(v.trim(), 10);
          if (Number.isFinite(n) && n >= 1) {
            return n;
          }
        }
        return '';
      })();

      dispatch({
        type: 'applyScraped',
        payload: {
          name: scrapedRecipe.name,
          category: scrapedRecipe.category || 'Leivonnaiset',
          notes: scrapedRecipe.notes || '',
          servings: normalizedServings,
          components: scrapedRecipe.components,
          ingredients: scrapedRecipe.ingredients,
          steps: scrapedRecipe.steps,
        },
      });

      toaster.success({
        title: 'Onnistui',
        description: 'Resepti tuotu onnistuneesti AI:n avulla!',
      });
    } catch (error) {
      console.error('Error scraping recipe:', error);
      toaster.error({
        title: 'Haku epäonnistui',
        description: 'AI-haku epäonnistui. Kokeile manuaalista tuontia.',
      });
      patch({ showManualImport: true });
    } finally {
      patch({ scrapingLoading: false });
    }
  };

  const handleSave = async () => {
    if (!validateForm()) {
      return;
    }

    if (!user?.uid) {
      console.error('Error saving recipe: missing authenticated user');
      toaster.error({
        title: 'Virhe',
        description: 'Kirjautuminen vaaditaan. Kirjaudu sisään uudelleen.',
      });
      return;
    }

    patch({ loading: true });

    try {
      const recipeData = buildRecipeWriteData({
        name: state.name,
        category: state.category,
        notes: state.notes,
        servings: state.servings,
        prepMinutes: state.prepMinutes,
        cookMinutes: state.cookMinutes,
        createdBy: recipe?.createdBy ?? user.uid,
        isMultiComponent: state.isMultiComponent,
        ingredients: listItemsToStrings(state.ingredients),
        steps: listItemsToStrings(state.steps),
        components: editorComponentsToRecipeComponents(state.components),
      });

      let savedRecipe: Recipe;

      if (recipe) {
        await updateRecipe(recipe.id, {
          ...recipeData,
          prepMinutes:
            recipeData.prepMinutes === undefined
              ? deleteField()
              : recipeData.prepMinutes,
          cookMinutes:
            recipeData.cookMinutes === undefined
              ? deleteField()
              : recipeData.cookMinutes,
        });
        savedRecipe = {
          ...recipe,
          ...recipeData,
          prepMinutes: recipeData.prepMinutes,
          cookMinutes: recipeData.cookMinutes,
        };
      } else {
        const recipeId = await createRecipe(recipeData);
        const now = Timestamp.now();
        savedRecipe = {
          id: recipeId,
          ...recipeData,
          createdAt: now,
          updatedAt: now,
        };
      }

      toaster.success({
        title: 'Onnistui',
        description: recipe ? 'Resepti päivitetty.' : 'Resepti tallennettu.',
      });

      onSave?.(savedRecipe);
    } catch (error) {
      console.error('Error saving recipe:', error);
      toaster.error({
        title: 'Virhe',
        description: 'Reseptin tallentaminen epäonnistui.',
      });
    } finally {
      patch({ loading: false });
    }
  };

  return {
    state,
    patch,
    clearFieldError,
    addIngredient,
    removeIngredient,
    updateIngredient,
    addStep,
    removeStep,
    updateStep,
    addComponent,
    removeComponent,
    updateComponentName,
    addComponentListItem,
    removeComponentListItem,
    updateComponentListItem,
    toggleMultiComponent,
    handleScrapeRecipe,
    handleSave,
  };
}
