'use client';

import {
  Container,
  SimpleGrid,
  Text,
  VStack,
  HStack,
  Button,
  Spinner,
  Center,
  IconButton,
  useDisclosure,
} from '@chakra-ui/react';
import { useReducer, useEffect, useMemo } from 'react';
import { Users, Edit, Trash2 } from 'lucide-react';
import { Recipe } from '@/types';
import {
  getAllRecipes,
  deleteRecipe,
  searchRecipes,
  formatRecipeDate,
} from '@/lib/firestore';
import { useAuth } from '@/context/AuthContext';
import { toaster } from '@/components/ui/toaster-instance';
import {
  DialogRoot,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogBody,
  DialogFooter,
} from '@/components/ui/dialog';
import { CategoryBadge } from '@/components/recipe/CategoryBadge';
import { RecipePanel } from '@/components/recipe/RecipePanel';

interface RecipesListProps {
  searchTerm?: string;
  selectedCategory?: string;
  onEditRecipe?: (recipe: Recipe) => void;
  onViewRecipe?: (recipe: Recipe) => void;
  refreshTrigger?: number;
}

type RecipesListState = {
  recipes: Recipe[];
  loading: boolean;
  searchResults: Recipe[] | null;
  recipeToDelete: Recipe | null;
  deleting: boolean;
};

type RecipesListAction =
  | { type: 'setRecipes'; recipes: Recipe[] }
  | { type: 'setLoading'; loading: boolean }
  | { type: 'setSearchResults'; searchResults: Recipe[] | null }
  | { type: 'setRecipeToDelete'; recipe: Recipe | null }
  | { type: 'setDeleting'; deleting: boolean }
  | { type: 'removeRecipe'; recipeId: string };

function recipesListReducer(
  state: RecipesListState,
  action: RecipesListAction
): RecipesListState {
  switch (action.type) {
    case 'setRecipes':
      return { ...state, recipes: action.recipes };
    case 'setLoading':
      return { ...state, loading: action.loading };
    case 'setSearchResults':
      return { ...state, searchResults: action.searchResults };
    case 'setRecipeToDelete':
      return { ...state, recipeToDelete: action.recipe };
    case 'setDeleting':
      return { ...state, deleting: action.deleting };
    case 'removeRecipe':
      return {
        ...state,
        recipes: state.recipes.filter(recipe => recipe.id !== action.recipeId),
        searchResults: state.searchResults
          ? state.searchResults.filter(recipe => recipe.id !== action.recipeId)
          : null,
      };
    default:
      return state;
  }
}

const initialRecipesListState: RecipesListState = {
  recipes: [],
  loading: true,
  searchResults: null,
  recipeToDelete: null,
  deleting: false,
};

function emptyRecipesCopy(searchTerm: string, selectedCategory: string) {
  if (!searchTerm && !selectedCategory) {
    return {
      title: 'Ei reseptejä vielä',
      description: 'Lisää ensimmäinen reseptisi aloittaaksesi!',
    };
  }

  const searchPart = searchTerm ? `Hakusanalla "${searchTerm}"` : '';
  const joiner = searchTerm && selectedCategory ? ' ja ' : '';
  const categoryPart = selectedCategory
    ? `kategoriassa "${selectedCategory}"`
    : '';

  return {
    title: 'Ei hakutuloksia',
    description: `${searchPart}${joiner}${categoryPart} ei löytynyt reseptejä.`,
  };
}

function recipeListPreview(recipe: Recipe) {
  if (recipe.components && recipe.components.length > 0) {
    return recipe.components.map(component => component.name).join(', ');
  }

  const preview = recipe.ingredients.slice(0, 3).join(', ');
  return recipe.ingredients.length > 3 ? `${preview}...` : preview;
}

function filterRecipes(
  recipes: Recipe[],
  searchTerm: string,
  selectedCategory: string
): Recipe[] {
  const base = searchTerm.trim()
    ? recipes
    : selectedCategory
      ? recipes.filter(recipe => recipe.category === selectedCategory)
      : recipes;

  if (!searchTerm.trim()) {
    return base;
  }

  return selectedCategory
    ? base.filter(recipe => recipe.category === selectedCategory)
    : base;
}

export default function RecipesList({
  searchTerm = '',
  selectedCategory = '',
  onEditRecipe,
  onViewRecipe,
  refreshTrigger = 0,
}: RecipesListProps) {
  const [state, dispatch] = useReducer(
    recipesListReducer,
    initialRecipesListState
  );
  const { recipes, loading, searchResults, recipeToDelete, deleting } = state;
  const { user } = useAuth();
  const {
    open: isDeleteDialogOpen,
    onOpen: openDeleteDialogDisclosure,
    onClose: closeDeleteDialogDisclosure,
  } = useDisclosure();

  useEffect(() => {
    let cancelled = false;

    const loadRecipes = async () => {
      try {
        dispatch({ type: 'setLoading', loading: true });
        const recipes = await getAllRecipes();
        if (cancelled) return;
        dispatch({ type: 'setRecipes', recipes });
      } catch (error) {
        if (cancelled) return;
        console.error('Error loading recipes:', error);
        toaster.error({
          title: 'Virhe',
          description: 'Reseptien lataaminen epäonnistui.',
        });
      } finally {
        if (!cancelled) {
          dispatch({ type: 'setLoading', loading: false });
        }
      }
    };

    void loadRecipes();
    return () => {
      cancelled = true;
    };
  }, [refreshTrigger]);

  useEffect(() => {
    if (!searchTerm.trim()) {
      dispatch({ type: 'setSearchResults', searchResults: null });
      return;
    }

    let cancelled = false;
    searchRecipes(searchTerm).then(results => {
      if (!cancelled) {
        dispatch({ type: 'setSearchResults', searchResults: results });
      }
    });

    return () => {
      cancelled = true;
    };
  }, [searchTerm]);

  const filteredRecipes = useMemo(() => {
    const source = searchResults ?? recipes;
    return filterRecipes(source, searchTerm, selectedCategory);
  }, [recipes, searchResults, searchTerm, selectedCategory]);

  const openDeleteDialog = (recipe: Recipe) => {
    dispatch({ type: 'setRecipeToDelete', recipe });
    openDeleteDialogDisclosure();
  };

  const closeDeleteDialog = () => {
    closeDeleteDialogDisclosure();
    dispatch({ type: 'setRecipeToDelete', recipe: null });
  };

  const confirmDelete = async () => {
    if (!recipeToDelete) return;

    dispatch({ type: 'setDeleting', deleting: true });
    try {
      await deleteRecipe(recipeToDelete.id);
      dispatch({ type: 'removeRecipe', recipeId: recipeToDelete.id });
      toaster.success({
        title: 'Onnistui',
        description: 'Resepti poistettu.',
      });
      closeDeleteDialog();
    } catch (error) {
      console.error('Error deleting recipe:', error);
      toaster.error({
        title: 'Virhe',
        description: 'Reseptin poistaminen epäonnistui.',
      });
    } finally {
      dispatch({ type: 'setDeleting', deleting: false });
    }
  };

  if (loading) {
    return (
      <Center py={20}>
        <Spinner size="xl" color="orange.500" />
      </Center>
    );
  }

  if (filteredRecipes.length === 0) {
    const emptyCopy = emptyRecipesCopy(searchTerm, selectedCategory);
    return (
      <Container maxW="4xl" py={8}>
        <Center py={20}>
          <VStack gap={4}>
            <Text fontSize="6xl">🍳</Text>
            <Text fontSize="xl" fontWeight="semibold" color="gray.600">
              {emptyCopy.title}
            </Text>
            <Text color="gray.500" textAlign="center">
              {emptyCopy.description}
            </Text>
          </VStack>
        </Center>
      </Container>
    );
  }

  return (
    <>
      <Container maxW="6xl" py={8}>
        <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} gap={6}>
          {filteredRecipes.map(recipe => (
            <RecipePanel
              key={recipe.id}
              onClick={() => onViewRecipe?.(recipe)}
              p={5}
            >
              <VStack align="start" gap={3} w="full">
                <HStack justify="space-between" w="full" align="flex-start">
                  <CategoryBadge category={recipe.category} />
                  <HStack gap={1}>
                    <IconButton
                      size="xs"
                      variant="ghost"
                      aria-label="Muokkaa reseptiä"
                      onClick={e => {
                        e.stopPropagation();
                        onEditRecipe?.(recipe);
                      }}
                    >
                      <Edit size={14} />
                    </IconButton>
                    {user?.uid === recipe.createdBy && (
                      <IconButton
                        size="xs"
                        variant="ghost"
                        colorPalette="red"
                        aria-label="Poista resepti"
                        onClick={e => {
                          e.stopPropagation();
                          openDeleteDialog(recipe);
                        }}
                      >
                        <Trash2 size={14} />
                      </IconButton>
                    )}
                  </HStack>
                </HStack>

                <Text
                  fontSize="lg"
                  fontWeight="semibold"
                  lineHeight="short"
                  w="full"
                >
                  {recipe.name}
                </Text>

                <Text
                  fontSize="sm"
                  color="gray.600"
                  css={{
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                  }}
                >
                  {recipeListPreview(recipe)}
                </Text>

                <HStack
                  gap={3}
                  fontSize="xs"
                  color="gray.500"
                  flexWrap="wrap"
                  w="full"
                  pt={1}
                >
                  {recipe.servings ? (
                    <HStack gap={1}>
                      <Users size={13} aria-hidden />
                      <Text>{recipe.servings} hlö</Text>
                    </HStack>
                  ) : null}
                  {recipe.servings ? (
                    <Text color="gray.400" aria-hidden>
                      ·
                    </Text>
                  ) : null}
                  <Text>
                    Lisätty{' '}
                    {formatRecipeDate(recipe.createdAt).toLocaleDateString(
                      'fi-FI',
                      { timeZone: 'Europe/Helsinki' }
                    )}
                  </Text>
                </HStack>
              </VStack>
            </RecipePanel>
          ))}
        </SimpleGrid>
      </Container>

      <DialogRoot
        open={isDeleteDialogOpen}
        onOpenChange={e => !e.open && closeDeleteDialog()}
        size="sm"
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Poista resepti</DialogTitle>
          </DialogHeader>
          <DialogBody>
            <Text>
              Haluatko varmasti poistaa reseptin &quot;{recipeToDelete?.name}
              &quot;? Tätä toimintoa ei voi peruuttaa.
            </Text>
          </DialogBody>
          <DialogFooter>
            <Button variant="outline" onClick={closeDeleteDialog}>
              Peruuta
            </Button>
            <Button
              colorPalette="red"
              loading={deleting}
              loadingText="Poistetaan..."
              onClick={confirmDelete}
            >
              Poista
            </Button>
          </DialogFooter>
        </DialogContent>
      </DialogRoot>
    </>
  );
}
