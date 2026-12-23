'use client';

import { Text, VStack } from '@chakra-ui/react';
import { ViewerStepRow } from '@/components/recipe/ViewerStepRow';
import { scaleIngredientLine } from '@/lib/scaleIngredientLine';

export interface IngredientBulletListProps {
  ingredients: string[];
  /**
   * Multiplier applied to the leading amount of each ingredient line. When
   * omitted or 1, ingredients are shown unchanged.
   */
  scaleFactor?: number;
  /** Indices of ingredients already checked off. */
  checkedIndices?: ReadonlySet<number>;
  onToggle?: (index: number) => void;
}

/** Builds stable React keys. Ingredient text alone is not unique (recipes
 * repeat lines like "suolaa"), so a positional suffix keeps keys stable while
 * remaining unique. */
function ingredientKey(ingredient: string, index: number): string {
  return `${ingredient}-${index}`;
}

function displayIngredient(ingredient: string, scaleFactor?: number): string {
  if (!scaleFactor || scaleFactor === 1) return ingredient;
  return scaleIngredientLine(ingredient, scaleFactor);
}

/** Renders ingredients as checkable rows. The row, its check styling and its
 * check button come from ViewerStepRow, so ingredients and steps cannot drift
 * apart visually. When no toggle is given the list stays a plain bullet list. */
export function IngredientBulletList({
  ingredients,
  scaleFactor,
  checkedIndices,
  onToggle,
}: IngredientBulletListProps) {
  if (!onToggle) {
    return (
      <VStack align="start" gap={{ base: 2, md: 2.5 }} pl={{ base: 1, md: 2 }}>
        {ingredients.map((ingredient, index) => (
          <Text
            key={ingredientKey(ingredient, index)}
            fontSize={{ base: 'md', md: 'lg' }}
            lineHeight={{ base: 1.45, md: 1.5 }}
          >
            <Text
              as="span"
              color="orange.500"
              fontWeight="bold"
              lineHeight="1.35"
              aria-hidden
            >
              {'• '}
            </Text>
            {displayIngredient(ingredient, scaleFactor)}
          </Text>
        ))}
      </VStack>
    );
  }

  return (
    <VStack
      w="full"
      align="start"
      gap={{ base: 2, md: 0.5 }}
      pl={{ base: 1, md: 0 }}
    >
      {ingredients.map((ingredient, index) => (
        <ViewerStepRow
          key={ingredientKey(ingredient, index)}
          itemKind="ingredient"
          index={index}
          body={displayIngredient(ingredient, scaleFactor)}
          isCompleted={checkedIndices?.has(index) ?? false}
          onToggleComplete={() => onToggle(index)}
          accent="orange"
          borderStyle="simple"
        />
      ))}
    </VStack>
  );
}
