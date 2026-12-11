'use client';

import { Text, VStack, HStack } from '@chakra-ui/react';
import { scaleIngredientLine } from '@/lib/scaleIngredientLine';

export interface IngredientBulletListProps {
  ingredients: string[];
  /**
   * Multiplier applied to the leading amount of each ingredient line. When
   * omitted or 1, ingredients are shown unchanged.
   */
  scaleFactor?: number;
}

export function IngredientBulletList({
  ingredients,
  scaleFactor,
}: IngredientBulletListProps) {
  return (
    <VStack align="start" gap={{ base: 2, md: 2.5 }} pl={{ base: 1, md: 2 }}>
      {ingredients.map(ingredient => {
        const displayedIngredient =
          scaleFactor && scaleFactor !== 1
            ? scaleIngredientLine(ingredient, scaleFactor)
            : ingredient;
        return (
          <HStack key={ingredient} align="start" gap={{ base: 1.5, md: 2 }}>
            <Text
              fontSize={{ base: 'md', md: 'lg' }}
              color="orange.500"
              fontWeight="bold"
              lineHeight="1.35"
              flexShrink={0}
              w="0.65em"
              textAlign="center"
            >
              •
            </Text>
            <Text
              fontSize={{ base: 'md', md: 'lg' }}
              lineHeight={{ base: 1.45, md: 1.5 }}
            >
              {displayedIngredient}
            </Text>
          </HStack>
        );
      })}
    </VStack>
  );
}
