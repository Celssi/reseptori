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
import { ArrowLeft, Edit, Users } from 'lucide-react';
import { Recipe } from '@/types';
import { CategoryBadge } from '@/components/recipe/CategoryBadge';
import { RecipePanel } from '@/components/recipe/RecipePanel';

interface RecipeViewerHeaderProps {
  recipe: Recipe;
  displayServings: number;
  onDecrease: () => void;
  onIncrease: () => void;
  onEdit?: () => void;
  onBack?: () => void;
}

export function RecipeViewerHeader({
  recipe,
  displayServings,
  onDecrease,
  onIncrease,
  onEdit,
  onBack,
}: RecipeViewerHeaderProps) {
  const storedServings = recipe.servings ?? 0;
  const hasStoredServings =
    Number.isFinite(storedServings) && storedServings > 0;

  return (
    <RecipePanel p={{ base: 3, md: 6 }}>
      <VStack align="stretch" gap={{ base: 3, md: 4 }}>
        <HStack justify="space-between" align="center" gap={2}>
          <Button
            onClick={onBack}
            variant="ghost"
            colorPalette="gray"
            minH="44px"
            px={2}
            ms={-2}
            color="gray.700"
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
        <VStack align="start" gap={1.5} minW={0}>
          <Heading
            as="h1"
            fontSize={{ base: '2xl', md: '3xl' }}
            fontWeight="bold"
            lineHeight="short"
            letterSpacing="-0.01em"
            color="gray.900"
          >
            {recipe.name}
          </Heading>
          <CategoryBadge category={recipe.category} />
        </VStack>

        {hasStoredServings ? (
          <HStack gap={2} color="gray.600" fontSize="sm" flexWrap="wrap">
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
        ) : null}
      </VStack>
    </RecipePanel>
  );
}
