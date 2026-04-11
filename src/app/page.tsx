'use client';

import { useState, useEffect, useCallback, Suspense } from 'react';
import { Box, Spinner, Center } from '@chakra-ui/react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { Recipe, ViewMode } from '@/types';
import { usePWA } from '@/hooks/usePWA';
import { getRecipe, getAllRecipes } from '@/lib/firestore';
import { toaster } from '@/components/ui/toaster';
import LoginPage from '@/components/LoginPage';
import AppHeader from '@/components/AppHeader';
import RecipesList from '@/components/RecipesList';
import RecipeEditor from '@/components/RecipeEditor';
import RecipeViewer from '@/components/RecipeViewer';
import { AnimatePresence, motion } from 'motion/react';

function HomeContent() {
  const { user, loading, isAllowedUser } = useAuth();
  const searchParams = useSearchParams();
  const router = useRouter();

  const getViewFromUrl = (): ViewMode => {
    const view = searchParams.get('view');
    if (view && ['list', 'editor', 'viewer'].includes(view)) {
      return view as ViewMode;
    }
    return 'list';
  };

  const getRecipeIdFromUrl = (): string | null => {
    return searchParams.get('recipe');
  };

  const [viewMode, setViewMode] = useState<ViewMode>(getViewFromUrl);
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [availableCategories, setAvailableCategories] = useState<string[]>([]);
  const [listRefreshTrigger, setListRefreshTrigger] = useState(0);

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
    [router, searchParams]
  );

  useEffect(() => {
    setViewMode(getViewFromUrl());
  }, [searchParams]);

  useEffect(() => {
    const loadRecipeFromUrl = async () => {
      const recipeId = getRecipeIdFromUrl();
      const currentView = getViewFromUrl();

      if (recipeId && (currentView === 'editor' || currentView === 'viewer')) {
        try {
          const recipe = await getRecipe(recipeId);
          if (recipe) {
            setSelectedRecipe(recipe);
          } else {
            handleViewChange('list');
          }
        } catch (error) {
          console.error('Error loading recipe:', error);
          handleViewChange('list');
        }
      } else if (currentView === 'list') {
        setSelectedRecipe(null);
      }
    };

    if (user) {
      loadRecipeFromUrl();
    }
  }, [searchParams, user, handleViewChange]);

  // Load available categories from existing recipes
  useEffect(() => {
    const loadCategories = async () => {
      if (user) {
        try {
          const recipes = await getAllRecipes();
          const uniqueCategories = [
            ...new Set(recipes.map(recipe => recipe.category)),
          ].sort();
          setAvailableCategories(uniqueCategories);
        } catch (error) {
          console.error('Error loading categories:', error);
        }
      }
    };

    loadCategories();
  }, [user]);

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
    setSelectedRecipe(null);
    handleViewChange('editor');
  };

  const handleEditRecipe = (recipe: Recipe) => {
    setSelectedRecipe(recipe);
    handleViewChange('editor', recipe.id);
  };

  const handleViewRecipe = (recipe: Recipe) => {
    setSelectedRecipe(recipe);
    handleViewChange('viewer', recipe.id);
  };

  const handleSaveRecipe = (_recipe?: Recipe) => {
    setSelectedRecipe(null);
    setListRefreshTrigger(prev => prev + 1);
    handleViewChange('list');
  };

  const handleCancelEdit = () => {
    setSelectedRecipe(null);
    handleViewChange('list');
  };

  const handleBackToList = () => {
    setSelectedRecipe(null);
    handleViewChange('list');
  };

  const handleExportRecipes = async () => {
    try {
      const recipes = await getAllRecipes();

      let markdown = '# Reseptori - Kaikki reseptit\n\n';
      markdown += `Viety: ${new Date().toLocaleDateString('fi-FI')}\n\n`;
      markdown += `Yhteensä ${recipes.length} reseptiä\n\n---\n\n`;

      // Group recipes by category
      const recipesByCategory: { [key: string]: Recipe[] } = {};
      recipes.forEach(recipe => {
        if (!recipesByCategory[recipe.category]) {
          recipesByCategory[recipe.category] = [];
        }
        recipesByCategory[recipe.category].push(recipe);
      });

      // Sort categories alphabetically
      const sortedCategories = Object.keys(recipesByCategory).sort();

      // Generate markdown for each category
      sortedCategories.forEach(category => {
        markdown += `## ${category}\n\n`;

        recipesByCategory[category].forEach(recipe => {
          markdown += `### ${recipe.name}\n\n`;

          if (recipe.servings) {
            markdown += `**Annokset:** ${recipe.servings} henkilöä\n\n`;
          }

          if (recipe.components && recipe.components.length > 0) {
            markdown += `**Osat:**\n\n`;
            recipe.components.forEach(component => {
              markdown += `#### ${component.name}\n\n`;
              markdown += `**Ainekset:**\n\n`;
              (component.ingredients ?? []).forEach(ingredient => {
                markdown += `- ${ingredient}\n`;
              });
              markdown += '\n';
              markdown += `**Valmistus:**\n\n`;
              (component.steps ?? []).forEach((step, index) => {
                markdown += `${index + 1}. ${step}\n`;
              });
              markdown += '\n';
            });
          } else {
            if ((recipe.ingredients ?? []).length > 0) {
              markdown += `**Ainekset:**\n\n`;
              recipe.ingredients.forEach(ingredient => {
                markdown += `- ${ingredient}\n`;
              });
              markdown += '\n';
            }
            if ((recipe.steps ?? []).length > 0) {
              markdown += `**Valmistus:**\n\n`;
              recipe.steps.forEach((step, index) => {
                markdown += `${index + 1}. ${step}\n`;
              });
              markdown += '\n';
            }
          }

          if (recipe.notes) {
            markdown += `**Muistiinpanot:**\n\n${recipe.notes}\n\n`;
          }

          markdown += '---\n\n';
        });
      });

      // Create and download the file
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
  };

  const renderView = () => {
    switch (viewMode) {
      case 'list':
        return (
          <RecipesList
            searchTerm={searchTerm}
            selectedCategory={selectedCategory}
            onEditRecipe={handleEditRecipe}
            onViewRecipe={handleViewRecipe}
            refreshTrigger={listRefreshTrigger}
          />
        );
      case 'editor':
        return (
          <RecipeEditor
            recipe={selectedRecipe}
            onSave={handleSaveRecipe}
            onCancel={handleCancelEdit}
          />
        );
      case 'viewer':
        return selectedRecipe ? (
          <RecipeViewer
            recipe={selectedRecipe}
            onEdit={() => handleEditRecipe(selectedRecipe)}
            onBack={handleBackToList}
          />
        ) : null;
      default:
        return (
          <RecipesList
            searchTerm={searchTerm}
            selectedCategory={selectedCategory}
            onEditRecipe={handleEditRecipe}
            onViewRecipe={handleViewRecipe}
            refreshTrigger={listRefreshTrigger}
          />
        );
    }
  };

  return (
    <Box minH="100vh" bg="gray.50">
      <AppHeader
        onAddRecipe={handleAddRecipe}
        onSearch={setSearchTerm}
        searchTerm={searchTerm}
        onCategoryFilter={setSelectedCategory}
        selectedCategory={selectedCategory}
        availableCategories={availableCategories}
        isInstallable={isInstallable}
        onInstall={installPWA}
        showSearch={viewMode === 'list'}
        onExportRecipes={handleExportRecipes}
      />
      <AnimatePresence mode="wait">
        <motion.div
          key={viewMode}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2 }}
        >
          {renderView()}
        </motion.div>
      </AnimatePresence>
    </Box>
  );
}

export default function Home() {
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
