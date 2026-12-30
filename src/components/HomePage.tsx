'use client';

import { useReducer, useEffect, useCallback, Suspense } from 'react';
import { Box, Spinner, Center } from '@chakra-ui/react';
import { useSearchParams, useRouter, type ReadonlyURLSearchParams } from 'next/navigation';
import { AnimatePresence, m } from 'motion/react';
import { useAuth } from '@/context/AuthContext';
import { Recipe, ViewMode } from '@/types';
import { usePWA } from '@/hooks/usePWA';
import { getRecipe, getAllRecipes } from '@/lib/firestore';
import { motionTransition, useMotionSafeTransition } from '@/lib/motion';
import LoginPage from '@/components/LoginPage';
import AppHeader from '@/components/AppHeader';
import RecipesList from '@/components/RecipesList';
import RecipeEditor from '@/components/RecipeEditor';
import RecipeViewer from '@/components/RecipeViewer';
import ProfilePage from '@/components/ProfilePage';

function isViewMode(value: string | null): value is ViewMode {
  return value === 'list' || value === 'editor' || value === 'viewer' || value === 'profile';
}

function getViewFromSearchParams(searchParams: ReadonlyURLSearchParams): ViewMode {
  const view = searchParams.get('view');
  if (isViewMode(view)) {
    return view;
  }
  return 'list';
}

function getRecipeIdFromSearchParams(searchParams: ReadonlyURLSearchParams): string | null {
  return searchParams.get('recipe');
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
  onImported: () => void;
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
  onImported,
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
        <RecipeViewer recipe={selectedRecipe} onEdit={() => onEditRecipe(selectedRecipe)} onBack={onBackToList} />
      ) : null;
    case 'profile':
      return <ProfilePage onImported={onImported} />;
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
  const { selectedRecipe, searchTerm, selectedCategory, availableCategories, listRefreshTrigger } = state;

  const { isInstallable, installPWA } = usePWA();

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
    [router, searchParams],
  );

  useEffect(() => {
    if (!user) return;

    let cancelled = false;
    const currentView = getViewFromSearchParams(searchParams);

    const loadRecipeFromUrl = async () => {
      if (recipeIdFromUrl && (currentView === 'editor' || currentView === 'viewer')) {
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
      } else if (currentView === 'list' || currentView === 'profile') {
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
          const uniqueCategories = [...new Set(recipes.map((recipe) => recipe.category))].sort();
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
      <Center h='100vh'>
        <Spinner size='xl' color='orange.500' />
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

  const handleOpenProfile = () => {
    dispatch({ type: 'setSelectedRecipe', recipe: null });
    handleViewChange('profile');
  };

  const handleImported = () => {
    dispatch({ type: 'refreshList' });
    handleViewChange('list');
  };

  return (
    <Box minH='100vh' bg='bg.subtle'>
      <AppHeader
        onAddRecipe={handleAddRecipe}
        onSearch={(term) => dispatch({ type: 'setSearchTerm', searchTerm: term })}
        searchTerm={searchTerm}
        onCategoryFilter={(category) => dispatch({ type: 'setSelectedCategory', selectedCategory: category })}
        selectedCategory={selectedCategory}
        availableCategories={availableCategories}
        isInstallable={isInstallable}
        onInstall={installPWA}
        showSearch={viewMode === 'list'}
        onOpenProfile={handleOpenProfile}
        isProfileOpen={viewMode === 'profile'}
        onBackToList={viewMode === 'list' ? undefined : handleBackToList}
      />
      <Box as='main' id='sisalto'>
        <AnimatePresence mode='wait'>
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
              onImported={handleImported}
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
        <Center h='100vh'>
          <Spinner size='xl' color='orange.500' />
        </Center>
      }
    >
      <HomeContent />
    </Suspense>
  );
}
