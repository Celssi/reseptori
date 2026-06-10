'use client';

import { Text, VStack, HStack, IconButton } from '@chakra-ui/react';
import { ArrowLeft, Edit, Users } from 'lucide-react';
import { Recipe } from '@/types';
import { CategoryBadge } from '@/components/recipe/CategoryBadge';
import { RecipePanel } from '@/components/recipe/RecipePanel';

interface RecipeViewerHeaderProps {
  recipe: Recipe;
  onEdit?: () => void;
  onBack?: () => void;
}

export function RecipeViewerHeader({
  recipe,
  onEdit,
  onBack,
}: RecipeViewerHeaderProps) {
  return (
    <RecipePanel p={{ base: 3, md: 6 }}>
      <VStack align="stretch" gap={{ base: 3, md: 4 }}>
        <HStack justify="space-between" align="flex-start" gap={2}>
          <HStack gap={2} align="flex-start" flex={1} minW={0}>
            <IconButton
              onClick={onBack}
              variant="ghost"
              aria-label="Takaisin"
              size="sm"
              flexShrink={0}
              mt={0.5}
              display={{ base: 'none', md: 'inline-flex' }}
            >
              <ArrowLeft size={20} />
            </IconButton>
            <VStack align="start" gap={1.5} flex={1} minW={0}>
              <Text
                fontSize={{ base: 'xl', md: '2xl' }}
                fontWeight="bold"
                lineHeight="short"
              >
                {recipe.name}
              </Text>
              <CategoryBadge category={recipe.category} />
            </VStack>
          </HStack>
          <IconButton
            onClick={onEdit}
            variant="outline"
            aria-label="Muokkaa reseptiä"
            size="sm"
            flexShrink={0}
          >
            <Edit size={16} />
          </IconButton>
        </HStack>

        {recipe.servings ? (
          <HStack gap={2} color="gray.600" fontSize="sm" flexWrap="wrap">
            <Users size={16} aria-hidden />
            <Text>
              <Text as="span" fontWeight="semibold">
                {recipe.servings}
              </Text>{' '}
              annosta
            </Text>
          </HStack>
        ) : null}
      </VStack>
    </RecipePanel>
  );
}
