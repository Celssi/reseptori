'use client';

import {
  useReducer,
  useEffect,
  useCallback,
  useRef,
  Suspense,
  type ChangeEvent,
} from 'react';
import { Box, Spinner, Center } from '@chakra-ui/react';
import {
  useSearchParams,
  useRouter,
  type ReadonlyURLSearchParams,
} from 'next/navigation';
import { AnimatePresence, m } from 'motion/react';
import { useAuth } from '@/context/AuthContext';
import { Recipe, ViewMode } from '@/types';
import { usePWA } from '@/hooks/usePWA';
import { getRecipe, getAllRecipes, createRecipe } from '@/lib/firestore';
import { toaster } from '@/components/ui/toaster-instance';
import { motionTransition, useMotionSafeTransition } from '@/lib/motion';
import {
  parseRecipesFromMarkdown,
  recipesToMarkdown,
} from '@/lib/recipeMarkdown';
import LoginPage from '@/components/LoginPage';
import AppHeader from '@/components/AppHeader';
import RecipesList from '@/components/RecipesList';
import RecipeEditor from '@/components/RecipeEditor';
import RecipeViewer from '@/components/RecipeViewer';

function getViewFromSearchParams(
  searchParams: ReadonlyURLSearchParams
): ViewMode {
  const view = searchParams.get('view');
  if (view && ['list', 'editor', 'viewer'].includes(view)) {
    return view as ViewMode;
  }
  return 'list';
}

function getRecipeIdFromSearchParams(
  searchParams: ReadonlyURLSearchParams
): string | null {
  return searchParams.get('recipe');
}

async function exportRecipesToMarkdown() {
  try {
    const recipes = await getAllRecipes();
    const markdown = recipesToMarkdown(recipes);

    const blob = new Blob([markdown], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `reseptori-${new Date().toISOString().split('T')[0]}.md`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    toaster.success({
      title: 'Vienti onnistui',
      description: 'Reseptit ladattiin tiedostoon.',
    });
  } catch (error) {
    console.error('Error exporting recipes:', error);
    toaster.error({
      title: 'Vienti epäonnistui',
      description: 'Reseptien vienti epäonnistui. Yritä uudelleen.',
    });
  }
}

async function importRecipesFromMarkdown(file: File, createdBy: string) {
  const text = await file.text();
  const parsed = parseRecipesFromMarkdown(text);
  if (parsed.length === 0) {
    throw new Error('NO_RECIPES');
  }

  await Promise.all(
    parsed.map(recipe =>
      createRecipe({
        name: recipe.name,
        category: recipe.category,
        ingredients: recipe.ingredients,
        steps: recipe.steps,
        components: recipe.components,
        createdBy,
        notes: recipe.notes ?? '',
        servings: recipe.servings,
        prepMinutes: recipe.prepMinutes,
        cookMinutes: recipe.cookMinutes,
      })
    )
  );

  return parsed.length;
}

type HomeState = {
  selectedRecipe: Recipe | null;
  searchTerm: string;
  selectedCategory: string;
  availableCategories: string[];
  listRefreshTrigger: number;
};

type HomeAction =
  | { type: 'setSearchTerm'; searchTerm: string }
  | { type: 'setSelectedCategory'; selectedCategory: string }
  | { type: 'setSelectedRecipe'; recipe: Recipe | null }
  | { type: 'setAvailableCategories'; categories: string[] }
  | { type: 'refreshList' };

function homeReducer(state: HomeState, action: HomeAction): HomeState {
  switch (action.type) {
    case 'setSearchTerm':
      return { ...state, searchTerm: action.searchTerm };
    case 'setSelectedCategory':
      return { ...state, selectedCategory: action.selectedCategory };
    case 'setSelectedRecipe':
      return { ...state, selectedRecipe: action.recipe };
    case 'setAvailableCategories':
      return { ...state, availableCategories: action.categories };
    case 'refreshList':
      return { ...state, listRefreshTrigger: state.listRefreshTrigger + 1 };
    default:
      return state;
  }
}

const initialHomeState: HomeState = {
  selectedRecipe: null,
  searchTerm: '',
  selectedCategory: '',
  availableCategories: [],
  listRefreshTrigger: 0,
};

interface HomeViewRouterProps {
  viewMode: ViewMode;
  searchTerm: string;
  selectedCategory: string;
  listRefreshTrigger: number;
  selectedRecipe: Recipe | null;
  onEditRecipe: (recipe: Recipe) => void;
  onViewRecipe: (recipe: Recipe) => void;
  onSaveRecipe: (recipe?: Recipe) => void;
  onCancelEdit: () => void;
  onBackToList: () => void;
  onClearFilters: () => void;
}

function HomeViewRouter({
  viewMode,
  searchTerm,
  selectedCategory,
  listRefreshTrigger,
  selectedRecipe,
  onEditRecipe,
  onViewRecipe,
  onSaveRecipe,
  onCancelEdit,
  onBackToList,
  onClearFilters,
}: HomeViewRouterProps) {
  switch (viewMode) {
    case 'list':
      return (
        <RecipesList
          searchTerm={searchTerm}
          selectedCategory={selectedCategory}
          onEditRecipe={onEditRecipe}
          onViewRecipe={onViewRecipe}
          onClearFilters={onClearFilters}
          refreshTrigger={listRefreshTrigger}
        />
      );
    case 'editor':
      return (
        <RecipeEditor
          key={selectedRecipe?.id ?? 'new'}
          recipe={selectedRecipe}
          onSave={onSaveRecipe}
          onCancel={onCancelEdit}
        />
      );
    case 'viewer':
      return selectedRecipe ? (
        <RecipeViewer
          recipe={selectedRecipe}
          onEdit={() => onEditRecipe(selectedRecipe)}
          onBack={onBackToList}
        />
      ) : null;
    default:
      return (
        <RecipesList
          searchTerm={searchTerm}
          selectedCategory={selectedCategory}
          onEditRecipe={onEditRecipe}
          onViewRecipe={onViewRecipe}
          onClearFilters={onClearFilters}
          refreshTrigger={listRefreshTrigger}
        />
      );
  }
}

function HomeContent() {
  const { user, loading, isAllowedUser } = useAuth();
  const searchParams = useSearchParams();
  const router = useRouter();
  const viewTransition = useMotionSafeTransition(motionTransition.fast);

  const viewMode = getViewFromSearchParams(searchParams);
  const recipeIdFromUrl = getRecipeIdFromSearchParams(searchParams);

  const [state, dispatch] = useReducer(homeReducer, initialHomeState);
  const {
    selectedRecipe,
    searchTerm,
    selectedCategory,
    availableCategories,
    listRefreshTrigger,
  } = state;

  const { isInstallable, installPWA } = usePWA();
  const importInputRef = useRef<HTMLInputElement>(null);

  const handleViewChange = useCallback(
    (view: ViewMode, recipeId?: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (view === 'list') {
        params.delete('view');
        params.delete('recipe');
      } else {
        params.set('view', view);
        if (recipeId) {
          params.set('recipe', recipeId);
        } else {
          params.delete('recipe');
        }
      }
      const newUrl = params.toString() ? `/?${params.toString()}` : '/';
      router.push(newUrl);
    },
    [router, searchParams]
  );

  useEffect(() => {
    if (!user) return;

    let cancelled = false;
    const currentView = getViewFromSearchParams(searchParams);

    const loadRecipeFromUrl = async () => {
      if (
        recipeIdFromUrl &&
        (currentView === 'editor' || currentView === 'viewer')
      ) {
        try {
          const recipe = await getRecipe(recipeIdFromUrl);
          if (cancelled) return;
          if (recipe) {
            dispatch({ type: 'setSelectedRecipe', recipe });
          } else {
            handleViewChange('list');
          }
        } catch (error) {
          if (cancelled) return;
          console.error('Error loading recipe:', error);
          handleViewChange('list');
        }
      } else if (currentView === 'list') {
        dispatch({ type: 'setSelectedRecipe', recipe: null });
      }
    };

    void loadRecipeFromUrl();
    return () => {
      cancelled = true;
    };
  }, [recipeIdFromUrl, searchParams, user, handleViewChange]);

  useEffect(() => {
    let cancelled = false;

    const loadCategories = async () => {
      if (user) {
        try {
          const recipes = await getAllRecipes();
          if (cancelled) return;
          const uniqueCategories = [
            ...new Set(recipes.map(recipe => recipe.category)),
          ].sort();
          dispatch({
            type: 'setAvailableCategories',
            categories: uniqueCategories,
          });
        } catch (error) {
          if (cancelled) return;
          console.error('Error loading categories:', error);
        }
      }
    };

    void loadCategories();
    return () => {
      cancelled = true;
    };
  }, [user, listRefreshTrigger]);

  if (loading) {
    return (
      <Center h="100vh">
        <Spinner size="xl" color="orange.500" />
      </Center>
    );
  }

  if (!user || !isAllowedUser(user.email)) {
    return <LoginPage />;
  }

  const handleAddRecipe = () => {
    dispatch({ type: 'setSelectedRecipe', recipe: null });
    handleViewChange('editor');
  };

  const handleEditRecipe = (recipe: Recipe) => {
    dispatch({ type: 'setSelectedRecipe', recipe });
    handleViewChange('editor', recipe.id);
  };

  const handleViewRecipe = (recipe: Recipe) => {
    dispatch({ type: 'setSelectedRecipe', recipe });
    handleViewChange('viewer', recipe.id);
  };

  const handleSaveRecipe = (_recipe?: Recipe) => {
    dispatch({ type: 'setSelectedRecipe', recipe: null });
    dispatch({ type: 'refreshList' });
    handleViewChange('list');
  };

  const handleCancelEdit = () => {
    dispatch({ type: 'setSelectedRecipe', recipe: null });
    handleViewChange('list');
  };

  const handleBackToList = () => {
    dispatch({ type: 'setSelectedRecipe', recipe: null });
    handleViewChange('list');
  };

  const handleImportRecipes = () => {
    importInputRef.current?.click();
  };

  const handleImportFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    if (!user?.uid) {
      toaster.error({
        title: 'Tuonti epäonnistui',
        description: 'Kirjautuminen vaaditaan. Kirjaudu sisään uudelleen.',
      });
      return;
    }

    try {
      const count = await importRecipesFromMarkdown(file, user.uid);
      dispatch({ type: 'refreshList' });
      handleViewChange('list');
      toaster.success({
        title: 'Tuonti onnistui',
        description:
          count === 1 ? '1 resepti tuotiin.' : `${count} reseptiä tuotiin.`,
      });
    } catch (error) {
      console.error('Error importing recipes:', error);
      toaster.error({
        title: 'Tuonti epäonnistui',
        description:
          error instanceof Error && error.message === 'NO_RECIPES'
            ? 'Tiedostosta ei löytynyt reseptejä.'
            : 'Reseptien tuonti epäonnistui. Yritä uudelleen.',
      });
    }
  };

  return (
    <Box minH="100vh" bg="bg.subtle">
      <input
        ref={importInputRef}
        type="file"
        accept=".md,.markdown,text/markdown,text/plain"
        hidden
        onChange={event => {
          void handleImportFile(event);
        }}
      />
      <AppHeader
        onAddRecipe={handleAddRecipe}
        onSearch={term => dispatch({ type: 'setSearchTerm', searchTerm: term })}
        searchTerm={searchTerm}
        onCategoryFilter={category =>
          dispatch({ type: 'setSelectedCategory', selectedCategory: category })
        }
        selectedCategory={selectedCategory}
        availableCategories={availableCategories}
        isInstallable={isInstallable}
        onInstall={installPWA}
        showSearch={viewMode === 'list'}
        onExportRecipes={exportRecipesToMarkdown}
        onImportRecipes={handleImportRecipes}
        onBackToList={viewMode === 'list' ? undefined : handleBackToList}
      />
      <Box as="main" id="sisalto">
        <AnimatePresence mode="wait">
          <m.div
            key={viewMode}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={viewTransition}
          >
            <HomeViewRouter
              viewMode={viewMode}
              searchTerm={searchTerm}
              selectedCategory={selectedCategory}
              listRefreshTrigger={listRefreshTrigger}
              selectedRecipe={selectedRecipe}
              onEditRecipe={handleEditRecipe}
              onViewRecipe={handleViewRecipe}
              onSaveRecipe={handleSaveRecipe}
              onCancelEdit={handleCancelEdit}
              onBackToList={handleBackToList}
              onClearFilters={() => {
                dispatch({ type: 'setSearchTerm', searchTerm: '' });
                dispatch({ type: 'setSelectedCategory', selectedCategory: '' });
              }}
            />
          </m.div>
        </AnimatePresence>
      </Box>
    </Box>
  );
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <Center h="100vh">
          <Spinner size="xl" color="orange.500" />
        </Center>
      }
    >
      <HomeContent />
    </Suspense>
  );
}
