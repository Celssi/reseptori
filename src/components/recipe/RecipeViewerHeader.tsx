'use client';

import {
  Button,
  Heading,
  Text,
  VStack,
  HStack,
  IconButton,
} from '@chakra-ui/react';
import { servingsLabel } from '@/lib/finnishPlural';
import { ArrowLeft, Clock, Edit, ShoppingCart, Users } from 'lucide-react';
import { Recipe } from '@/types';
import { minutesLabel } from '@/lib/recipeMinutes';
import { CategoryBadge } from '@/components/recipe/CategoryBadge';
import { RecipePanel } from '@/components/recipe/RecipePanel';

interface RecipeViewerHeaderProps {
  recipe: Recipe;
  displayServings: number;
  onDecrease: () => void;
  onIncrease: () => void;
  onEdit?: () => void;
  onBack?: () => void;
  /** Omitted when the recipe has no ingredients to buy. */
  onAddToShoppingList?: () => void;
}

function RecipeViewerToolbar({
  onBack,
  onEdit,
}: {
  onBack?: () => void;
  onEdit?: () => void;
}) {
  return (
    <HStack justify="space-between" align="center" gap={2}>
      <Button
        onClick={onBack}
        variant="ghost"
        colorPalette="gray"
        minH="44px"
        px={2}
        ms={-2}
        color="fg.muted"
      >
        <ArrowLeft size={20} aria-hidden />
        Takaisin
      </Button>
      <IconButton
        onClick={onEdit}
        variant="outline"
        aria-label="Muokkaa reseptiä"
        title="Muokkaa reseptiä"
        minW="44px"
        minH="44px"
        flexShrink={0}
      >
        <Edit size={16} aria-hidden />
      </IconButton>
    </HStack>
  );
}

function RecipeViewerServings({
  displayServings,
  onDecrease,
  onIncrease,
}: {
  displayServings: number;
  onDecrease: () => void;
  onIncrease: () => void;
}) {
  return (
    <HStack gap={2} color="fg.muted" fontSize="sm" flexWrap="wrap">
      <Users size={16} aria-hidden />
      <IconButton
        onClick={onDecrease}
        variant="outline"
        aria-label="Vähemmän annoksia"
        title="Vähemmän annoksia"
        minW="44px"
        minH="44px"
        flexShrink={0}
        fontSize="lg"
        fontWeight="bold"
      >
        −
      </IconButton>
      <Text fontWeight="medium">{servingsLabel(displayServings)}</Text>
      <IconButton
        onClick={onIncrease}
        variant="outline"
        aria-label="Enemmän annoksia"
        title="Enemmän annoksia"
        minW="44px"
        minH="44px"
        flexShrink={0}
        fontSize="lg"
        fontWeight="bold"
      >
        +
      </IconButton>
    </HStack>
  );
}

function RecipeViewerTimes({
  prepMinutes,
  cookMinutes,
}: {
  prepMinutes?: number;
  cookMinutes?: number;
}) {
  const hasPrepMinutes = typeof prepMinutes === 'number' && prepMinutes > 0;
  const hasCookMinutes = typeof cookMinutes === 'number' && cookMinutes > 0;
  if (!hasPrepMinutes && !hasCookMinutes) {
    return null;
  }

  return (
    <HStack gap={3} color="fg.muted" fontSize="sm" flexWrap="wrap">
      <Clock size={16} aria-hidden />
      {typeof prepMinutes === 'number' && prepMinutes > 0 ? (
        <Text>Valmistus {minutesLabel(prepMinutes)}</Text>
      ) : null}
      {hasPrepMinutes && hasCookMinutes ? (
        <Text color="fg.subtle" aria-hidden>
          ·
        </Text>
      ) : null}
      {typeof cookMinutes === 'number' && cookMinutes > 0 ? (
        <Text>Kypsennys {minutesLabel(cookMinutes)}</Text>
      ) : null}
    </HStack>
  );
}

export function RecipeViewerHeader({
  recipe,
  displayServings,
  onDecrease,
  onIncrease,
  onEdit,
  onBack,
  onAddToShoppingList,
}: RecipeViewerHeaderProps) {
  const storedServings = recipe.servings ?? 0;
  const hasStoredServings =
    Number.isFinite(storedServings) && storedServings > 0;

  return (
    <RecipePanel p={{ base: 3, md: 6 }}>
      <VStack align="stretch" gap={{ base: 3, md: 4 }}>
        <RecipeViewerToolbar onBack={onBack} onEdit={onEdit} />
        <VStack align="start" gap={1.5} minW={0}>
          <Heading
            as="h1"
            fontSize={{ base: '2xl', md: '3xl' }}
            fontWeight="bold"
            lineHeight="short"
            letterSpacing="-0.01em"
            color="fg"
          >
            {recipe.name}
          </Heading>
          <CategoryBadge category={recipe.category} />
        </VStack>

        {hasStoredServings ? (
          <RecipeViewerServings
            displayServings={displayServings}
            onDecrease={onDecrease}
            onIncrease={onIncrease}
          />
        ) : null}

        <RecipeViewerTimes
          prepMinutes={recipe.prepMinutes}
          cookMinutes={recipe.cookMinutes}
        />

        {onAddToShoppingList ? (
          <Button
            onClick={onAddToShoppingList}
            variant="outline"
            colorPalette="orange"
            minH="44px"
            alignSelf={{ base: 'stretch', md: 'flex-start' }}
          >
            <ShoppingCart size={18} aria-hidden />
            Lisää kauppalistaan
          </Button>
        ) : null}
      </VStack>
    </RecipePanel>
  );
}
