'use client';

import { Text, VStack, HStack } from '@chakra-ui/react';

export interface IngredientBulletListProps {
  ingredients: string[];
}

export function IngredientBulletList({
  ingredients,
}: IngredientBulletListProps) {
  return (
    <VStack align="start" gap={3} pl={4}>
      {ingredients.map((ingredient, index) => (
        <HStack key={index} align="start" gap={2}>
          <Text
            fontSize="lg"
            color="orange.500"
            fontWeight="bold"
            lineHeight="1.4"
          >
            •
          </Text>
          <Text fontSize="lg" lineHeight="1.5">
            {ingredient}
          </Text>
        </HStack>
      ))}
    </VStack>
  );
}
