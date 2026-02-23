'use client';

import {
  Box,
  Container,
  SimpleGrid,
  Text,
  VStack,
  HStack,
  Button,
  Spinner,
  Center,
  Badge,
  IconButton,
  useDisclosure,
} from '@chakra-ui/react';
import { useState, useEffect } from 'react';
import { Users, Edit, Trash2 } from 'lucide-react';
import { Recipe } from '@/types';
import {
  getAllRecipes,
  deleteRecipe,
  searchRecipes,
  formatRecipeDate,
} from '@/lib/firestore';
import { useAuth } from '@/context/AuthContext';
import { toaster } from '@/components/ui/toaster';
import {
  DialogRoot,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogBody,
  DialogFooter,
} from '@/components/ui/dialog';
import { useColorModeValue } from '@/components/ui/color-mode';
import { getCategoryColor } from '@/lib/categoryColors';

interface RecipesListProps {
  searchTerm?: string;
  selectedCategory?: string;
  onEditRecipe?: (recipe: Recipe) => void;
  onViewRecipe?: (recipe: Recipe) => void;
  refreshTrigger?: number;
}

export default function RecipesList({
  searchTerm = '',
  selectedCategory = '',
  onEditRecipe,
  onViewRecipe,
  refreshTrigger = 0,
}: RecipesListProps) {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);
  const [filteredRecipes, setFilteredRecipes] = useState<Recipe[]>([]);
  const [recipeToDelete, setRecipeToDelete] = useState<Recipe | null>(null);
  const [deleting, setDeleting] = useState(false);
  const { user } = useAuth();
  const {
    open: isDeleteDialogOpen,
    onOpen: openDeleteDialogDisclosure,
    onClose: closeDeleteDialogDisclosure,
  } = useDisclosure();
  const cardBg = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.700');

  useEffect(() => {
    loadRecipes();
  }, [refreshTrigger]);

  useEffect(() => {
    if (searchTerm.trim()) {
      searchRecipes(searchTerm).then(searchResults => {
        // Apply category filter to search results
        const filteredResults = selectedCategory
          ? searchResults.filter(recipe => recipe.category === selectedCategory)
          : searchResults;
        setFilteredRecipes(filteredResults);
      });
    } else {
      // Apply category filter to all recipes
      const filteredResults = selectedCategory
        ? recipes.filter(recipe => recipe.category === selectedCategory)
        : recipes;
      setFilteredRecipes(filteredResults);
    }
  }, [searchTerm, selectedCategory, recipes]);

  const loadRecipes = async () => {
    try {
      setLoading(true);
      const recipesData = await getAllRecipes();
      setRecipes(recipesData);
      setFilteredRecipes(recipesData);
    } catch (error) {
      console.error('Error loading recipes:', error);
      toaster.error({
        title: 'Virhe',
        description: 'Reseptien lataaminen epäonnistui.',
      });
    } finally {
      setLoading(false);
    }
  };

  const openDeleteDialog = (recipe: Recipe) => {
    setRecipeToDelete(recipe);
    openDeleteDialogDisclosure();
  };

  const closeDeleteDialog = () => {
    closeDeleteDialogDisclosure();
    setRecipeToDelete(null);
  };

  const confirmDelete = async () => {
    if (!recipeToDelete) return;

    setDeleting(true);
    try {
      await deleteRecipe(recipeToDelete.id);
      setRecipes(prev =>
        prev.filter(recipe => recipe.id !== recipeToDelete.id)
      );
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
      setDeleting(false);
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
    return (
      <Container maxW="4xl" py={8}>
        <Center py={20}>
          <VStack gap={4}>
            <Text fontSize="6xl">🍳</Text>
            <Text fontSize="xl" fontWeight="semibold" color="gray.600">
              {searchTerm || selectedCategory
                ? 'Ei hakutuloksia'
                : 'Ei reseptejä vielä'}
            </Text>
            <Text color="gray.500" textAlign="center">
              {searchTerm || selectedCategory
                ? `${searchTerm ? `Hakusanalla "${searchTerm}"` : ''}${
                    searchTerm && selectedCategory ? ' ja ' : ''
                  }${selectedCategory ? `kategoriassa "${selectedCategory}"` : ''} ei löytynyt reseptejä.`
                : 'Lisää ensimmäinen reseptisi aloittaaksesi!'}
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
            <Box
              key={recipe.id}
              bg={cardBg}
              borderColor={borderColor}
              borderWidth="1px"
              borderRadius="lg"
              overflow="hidden"
              _hover={{
                transform: 'translateY(-2px)',
                shadow: 'lg',
              }}
              transition="all 0.2s"
              cursor="pointer"
              onClick={() => onViewRecipe?.(recipe)}
              p={6}
            >
              <VStack align="start" gap={4}>
                <VStack align="start" gap={2} w="full">
                  <HStack justify="space-between" w="full">
                    <Badge
                      colorPalette={getCategoryColor(recipe.category)}
                      size="sm"
                    >
                      {recipe.category}
                    </Badge>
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

                  <Text fontSize="lg" fontWeight="semibold" lineHeight="short">
                    {recipe.name}
                  </Text>
                </VStack>

                <HStack gap={4} fontSize="sm" color="gray.600">
                  {recipe.servings && (
                    <HStack gap={1}>
                      <Users size={14} />
                      <Text>{recipe.servings} hlö</Text>
                    </HStack>
                  )}
                </HStack>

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
                  {recipe.components && recipe.components.length > 0
                    ? recipe.components.map(c => c.name).join(', ')
                    : recipe.ingredients.slice(0, 3).join(', ')}
                  {recipe.components && recipe.components.length > 0
                    ? ''
                    : recipe.ingredients.length > 3
                      ? '...'
                      : ''}
                </Text>

                <Text fontSize="xs" color="gray.500">
                  Lisätty{' '}
                  {formatRecipeDate(recipe.createdAt).toLocaleDateString(
                    'fi-FI'
                  )}
                </Text>
              </VStack>
            </Box>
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
