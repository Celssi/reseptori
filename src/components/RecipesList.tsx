'use client';

import {
  chakra,
  Container,
  Flex,
  Heading,
  SimpleGrid,
  Text,
  VStack,
  HStack,
  Button,
  Spinner,
  Center,
  useDisclosure,
} from '@chakra-ui/react';
import { useReducer, useEffect, useMemo } from 'react';
import { Clock, RotateCcw, Users } from 'lucide-react';
import type { MouseEvent } from 'react';
import { recipesCountLabel } from '@/lib/finnishPlural';
import { minutesLabel } from '@/lib/recipeMinutes';
import { Recipe } from '@/types';
import {
  getAllRecipes,
  deleteRecipe,
  searchRecipes,
  formatRecipeDate,
} from '@/lib/firestore';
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
import { RecipeCardActions } from '@/components/recipe/RecipeCardActions';
import { RecipePanel } from '@/components/recipe/RecipePanel';

interface RecipesListProps {
  searchTerm?: string;
  selectedCategory?: string;
  onEditRecipe?: (recipe: Recipe) => void;
  onViewRecipe?: (recipe: Recipe) => void;
  onClearFilters?: () => void;
  refreshTrigger?: number;
}

function recipeHref(recipe: Recipe) {
  return `/?view=viewer&recipe=${encodeURIComponent(recipe.id)}`;
}

/** Let Ctrl/Cmd/middle-click open a new tab; plain clicks bubble to the card. */
function handleRecipeLinkClick(event: MouseEvent<HTMLAnchorElement>) {
  if (
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey ||
    event.button !== 0
  ) {
    event.stopPropagation();
    return;
  }
  event.preventDefault();
}

interface RecipesListHeadingProps {
  selectedCategory: string;
  searchTerm: string;
  /** null while loading: the live region exists but stays quiet */
  count: number | null;
}

function RecipesListHeading({
  selectedCategory,
  searchTerm,
  count,
}: RecipesListHeadingProps) {
  const filtered = Boolean(searchTerm.trim() || selectedCategory);
  return (
    <Flex
      align="baseline"
      justify="space-between"
      gap={3}
      wrap="wrap"
      mb={{ base: 4, md: 6 }}
    >
      <Heading
        as="h1"
        size={{ base: 'xl', md: '2xl' }}
        color="fg"
        letterSpacing="-0.01em"
      >
        {selectedCategory || 'Kaikki reseptit'}
      </Heading>
      <Text
        role="status"
        aria-live="polite"
        aria-atomic="true"
        fontSize="sm"
        fontWeight="medium"
        color="fg.muted"
      >
        {count === null
          ? ''
          : filtered
            ? count === 0
              ? 'Ei tuloksia'
              : `${recipesCountLabel(count)} löytyi`
            : recipesCountLabel(count)}
      </Text>
    </Flex>
  );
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

function recipeTimingLabel(recipe: Recipe) {
  return [
    recipe.prepMinutes ? `Valm. ${minutesLabel(recipe.prepMinutes)}` : null,
    recipe.cookMinutes ? `Kyps. ${minutesLabel(recipe.cookMinutes)}` : null,
  ]
    .filter(Boolean)
    .join(' · ');
}

function RecipeListMeta({ recipe }: { recipe: Recipe }) {
  const timing = recipeTimingLabel(recipe);
  const hasServings = Boolean(recipe.servings);
  const hasTiming = Boolean(timing);

  return (
    <HStack
      gap={3}
      fontSize="xs"
      color="fg.muted"
      flexWrap="wrap"
      w="full"
      pt={1}
    >
      {hasServings ? (
        <HStack gap={1}>
          <Users size={13} aria-hidden />
          <Text>{recipe.servings} hlö</Text>
        </HStack>
      ) : null}
      {hasServings && hasTiming ? (
        <Text color="fg.subtle" aria-hidden>
          ·
        </Text>
      ) : null}
      {hasTiming ? (
        <HStack gap={1}>
          <Clock size={13} aria-hidden />
          <Text>{timing}</Text>
        </HStack>
      ) : null}
      {hasServings || hasTiming ? (
        <Text color="fg.subtle" aria-hidden>
          ·
        </Text>
      ) : null}
      <Text>
        Lisätty{' '}
        {formatRecipeDate(recipe.createdAt).toLocaleDateString('fi-FI', {
          timeZone: 'Europe/Helsinki',
        })}
      </Text>
    </HStack>
  );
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
  onClearFilters,
  refreshTrigger = 0,
}: RecipesListProps) {
  const [state, dispatch] = useReducer(
    recipesListReducer,
    initialRecipesListState
  );
  const { recipes, loading, searchResults, recipeToDelete, deleting } = state;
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
      <Container maxW="6xl" py={{ base: 4, md: 8 }} px={{ base: 3, md: 6 }}>
        <RecipesListHeading
          selectedCategory={selectedCategory}
          searchTerm={searchTerm}
          count={null}
        />
        <Center py={20}>
          <Spinner
            size="xl"
            color="orange.500"
            aria-label="Ladataan reseptejä"
          />
        </Center>
      </Container>
    );
  }

  const hasFilters = Boolean(searchTerm.trim() || selectedCategory);
  const emptyCopy = emptyRecipesCopy(searchTerm, selectedCategory);

  return (
    <>
      <Container maxW="6xl" py={{ base: 4, md: 8 }} px={{ base: 3, md: 6 }}>
        <RecipesListHeading
          selectedCategory={selectedCategory}
          searchTerm={searchTerm}
          count={filteredRecipes.length}
        />
        {filteredRecipes.length === 0 ? (
          <Center py={{ base: 12, md: 20 }}>
            <VStack gap={4}>
              <Text fontSize="6xl" aria-hidden>
                🍳
              </Text>
              <Text fontSize="xl" fontWeight="semibold" color="fg.muted">
                {emptyCopy.title}
              </Text>
              <Text color="fg.muted" textAlign="center">
                {emptyCopy.description}
              </Text>
              {hasFilters && onClearFilters ? (
                <Button
                  onClick={onClearFilters}
                  colorPalette="orange"
                  variant="outline"
                  size="lg"
                  minH="44px"
                >
                  <RotateCcw size={16} aria-hidden />
                  {searchTerm.trim() && selectedCategory
                    ? 'Tyhjennä haku ja suodattimet'
                    : searchTerm.trim()
                      ? 'Tyhjennä haku'
                      : 'Nollaa suodattimet'}
                </Button>
              ) : null}
            </VStack>
          </Center>
        ) : (
          <SimpleGrid
            columns={{ base: 1, md: 2, lg: 3 }}
            gap={{ base: 4, md: 6 }}
          >
            {filteredRecipes.map(recipe => (
              <RecipePanel
                key={recipe.id}
                onClick={() => onViewRecipe?.(recipe)}
                p={{ base: 4, md: 5 }}
              >
                <VStack align="start" gap={3} w="full">
                  <HStack justify="space-between" w="full" align="flex-start">
                    <CategoryBadge category={recipe.category} />
                    <RecipeCardActions
                      recipeName={recipe.name}
                      onEdit={() => onEditRecipe?.(recipe)}
                      onDelete={() => openDeleteDialog(recipe)}
                    />
                  </HStack>

                  <Heading as="h2" fontSize="lg" lineHeight="short" w="full">
                    <chakra.a
                      href={recipeHref(recipe)}
                      className="recipe-card-open"
                      onClick={handleRecipeLinkClick}
                      color="fg"
                      outline="none"
                      _hover={{ color: 'orange.fg' }}
                    >
                      {recipe.name}
                    </chakra.a>
                  </Heading>

                  <Text
                    fontSize="sm"
                    color="fg.muted"
                    css={{
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                    }}
                  >
                    {recipeListPreview(recipe)}
                  </Text>

                  <RecipeListMeta recipe={recipe} />
                </VStack>
              </RecipePanel>
            ))}
          </SimpleGrid>
        )}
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
