'use client';

import { Text, VStack, HStack } from '@chakra-ui/react';

export interface IngredientBulletListProps {
  ingredients: string[];
}

export function IngredientBulletList({
  ingredients,
}: IngredientBulletListProps) {
  return (
    <VStack align="start" gap={{ base: 2, md: 2.5 }} pl={{ base: 1, md: 2 }}>
      {ingredients.map((ingredient, index) => (
        <HStack key={index} align="start" gap={{ base: 1.5, md: 2 }}>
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
            {ingredient}
          </Text>
        </HStack>
      ))}
    </VStack>
  );
}
