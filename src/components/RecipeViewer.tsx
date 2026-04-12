'use client';

import { useState } from 'react';
import {
  Box,
  Container,
  Text,
  VStack,
  HStack,
  IconButton,
} from '@chakra-ui/react';
import { ArrowLeft, Edit, Users, ChevronDown, ChevronUp } from 'lucide-react';
import { Recipe } from '@/types';
import { CategoryBadge } from '@/components/recipe/CategoryBadge';
import { RecipePanel } from '@/components/recipe/RecipePanel';
import { CollapsiblePanel } from '@/components/recipe/CollapsiblePanel';
import { IngredientBulletList } from '@/components/recipe/IngredientBulletList';
import { ViewerStepRow } from '@/components/recipe/ViewerStepRow';
import { useColorModeValue } from '@/components/ui/color-mode';

interface RecipeViewerProps {
  recipe: Recipe;
  onEdit?: () => void;
  onBack?: () => void;
}

export default function RecipeViewer({
  recipe,
  onEdit,
  onBack,
}: RecipeViewerProps) {
  const [isIngredientsCollapsed, setIsIngredientsCollapsed] = useState(false);
  const [isInstructionsCollapsed, setIsInstructionsCollapsed] = useState(false);
  const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set());
  const [completedComponentSteps, setCompletedComponentSteps] = useState<
    Map<string, Set<number>>
  >(new Map());
  const [collapsedComponents, setCollapsedComponents] = useState<
    Map<string, boolean>
  >(new Map());

  const toggleStepCompletion = (stepIndex: number) => {
    setCompletedSteps(prev => {
      const newSet = new Set(prev);
      if (newSet.has(stepIndex)) {
        newSet.delete(stepIndex);
      } else {
        newSet.add(stepIndex);
      }
      return newSet;
    });
  };

  const toggleComponentStepCompletion = (
    componentIndex: number,
    stepIndex: number
  ) => {
    const key = `${componentIndex}`;
    setCompletedComponentSteps(prev => {
      const newMap = new Map(prev);
      const componentSteps = newMap.get(key) || new Set();
      const newSet = new Set(componentSteps);

      if (newSet.has(stepIndex)) {
        newSet.delete(stepIndex);
      } else {
        newSet.add(stepIndex);
      }

      newMap.set(key, newSet);

      const component = recipe.components?.[componentIndex];
      if (component && newSet.size === component.steps.length) {
        setCollapsedComponents(prevCollapsed => {
          const newCollapsed = new Map(prevCollapsed);
          newCollapsed.set(key, true);
          return newCollapsed;
        });
      }

      return newMap;
    });
  };

  const toggleComponentCollapse = (componentIndex: number) => {
    const key = `${componentIndex}`;
    setCollapsedComponents(prev => {
      const newMap = new Map(prev);
      newMap.set(key, !newMap.get(key));
      return newMap;
    });
  };

  const sectionSeparatorColor = useColorModeValue('gray.200', 'gray.700');

  return (
    <Container maxW="4xl" py={{ base: 3, md: 8 }} px={{ base: 4, md: 6 }}>
      <VStack gap={{ base: 3, md: 6 }} align="stretch">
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

        {recipe.components && recipe.components.length > 0 ? (
          <VStack gap={{ base: 3, md: 4 }} align="stretch">
            {recipe.components.map((component, componentIndex) => (
              <RecipePanel key={componentIndex} p={{ base: 3, md: 5 }}>
                <CollapsiblePanel
                  isCollapsed={
                    collapsedComponents.get(`${componentIndex}`) ?? false
                  }
                  maxExpanded={1000}
                  header={
                    <HStack
                      justify="space-between"
                      align="center"
                      gap={2}
                      mb={{ base: 2, md: 3 }}
                    >
                      <HStack gap={2} align="center" flex={1} minW={0}>
                        <Box
                          w={{ base: 7, md: 8 }}
                          h={{ base: 7, md: 8 }}
                          bg="orange.100"
                          color="orange.700"
                          borderRadius="full"
                          display="flex"
                          alignItems="center"
                          justifyContent="center"
                          fontSize="sm"
                          fontWeight="bold"
                          flexShrink={0}
                        >
                          {componentIndex + 1}
                        </Box>
                        <Text
                          fontSize={{ base: 'lg', md: 'xl' }}
                          fontWeight="semibold"
                          lineHeight="short"
                          flex={1}
                          minW={0}
                        >
                          {component.name}
                        </Text>
                      </HStack>
                      <IconButton
                        onClick={() => toggleComponentCollapse(componentIndex)}
                        variant="ghost"
                        aria-label={
                          collapsedComponents.get(`${componentIndex}`)
                            ? 'Näytä komponentti'
                            : 'Piilota komponentti'
                        }
                        size="sm"
                        flexShrink={0}
                      >
                        {collapsedComponents.get(`${componentIndex}`) ? (
                          <ChevronDown size={20} />
                        ) : (
                          <ChevronUp size={20} />
                        )}
                      </IconButton>
                    </HStack>
                  }
                >
                  <VStack align="start" gap={{ base: 2, md: 3 }}>
                    <Text
                      fontSize={{ base: 'sm', md: 'md' }}
                      fontWeight="semibold"
                      color="gray.700"
                    >
                      Ainesosat:
                    </Text>
                    <IngredientBulletList ingredients={component.ingredients} />
                  </VStack>
                </CollapsiblePanel>
              </RecipePanel>
            ))}
          </VStack>
        ) : (
          <RecipePanel p={{ base: 3, md: 5 }}>
            <CollapsiblePanel
              isCollapsed={isIngredientsCollapsed}
              maxExpanded={1000}
              header={
                <HStack
                  justify="space-between"
                  align="center"
                  mb={{ base: 2, md: 3 }}
                >
                  <Text fontSize="xl" fontWeight="semibold">
                    Ainesosat
                  </Text>
                  <IconButton
                    onClick={() =>
                      setIsIngredientsCollapsed(!isIngredientsCollapsed)
                    }
                    variant="ghost"
                    aria-label={
                      isIngredientsCollapsed
                        ? 'Näytä ainesosat'
                        : 'Piilota ainesosat'
                    }
                    size="sm"
                  >
                    {isIngredientsCollapsed ? (
                      <ChevronDown size={20} />
                    ) : (
                      <ChevronUp size={20} />
                    )}
                  </IconButton>
                </HStack>
              }
            >
              <IngredientBulletList ingredients={recipe.ingredients} />
            </CollapsiblePanel>
          </RecipePanel>
        )}

        {recipe.components && recipe.components.length > 0 ? (
          <Box
            role="separator"
            borderTopWidth="1px"
            borderColor={sectionSeparatorColor}
            my={{ base: 2, md: 3 }}
            aria-hidden
          />
        ) : null}

        {recipe.components && recipe.components.length > 0 ? (
          <VStack gap={{ base: 3, md: 4 }} align="stretch">
            {recipe.components.map((component, componentIndex) => (
              <RecipePanel key={componentIndex} p={{ base: 3, md: 5 }}>
                <CollapsiblePanel
                  isCollapsed={
                    collapsedComponents.get(`${componentIndex}`) ?? false
                  }
                  maxExpanded={2000}
                  header={
                    <HStack
                      justify="space-between"
                      align="center"
                      gap={2}
                      mb={{ base: 2, md: 3 }}
                    >
                      <HStack gap={2} align="center" flex={1} minW={0}>
                        <Box
                          w={{ base: 7, md: 8 }}
                          h={{ base: 7, md: 8 }}
                          bg="orange.100"
                          color="orange.700"
                          borderRadius="full"
                          display="flex"
                          alignItems="center"
                          justifyContent="center"
                          fontSize="sm"
                          fontWeight="bold"
                          flexShrink={0}
                        >
                          {componentIndex + 1}
                        </Box>
                        <Text
                          fontSize={{ base: 'lg', md: 'xl' }}
                          fontWeight="semibold"
                          lineHeight="short"
                          flex={1}
                          minW={0}
                        >
                          {component.name}
                        </Text>
                      </HStack>
                      <IconButton
                        onClick={() => toggleComponentCollapse(componentIndex)}
                        variant="ghost"
                        aria-label={
                          collapsedComponents.get(`${componentIndex}`)
                            ? 'Näytä valmistusohjeet'
                            : 'Piilota valmistusohjeet'
                        }
                        size="sm"
                        flexShrink={0}
                      >
                        {collapsedComponents.get(`${componentIndex}`) ? (
                          <ChevronDown size={20} />
                        ) : (
                          <ChevronUp size={20} />
                        )}
                      </IconButton>
                    </HStack>
                  }
                >
                  <VStack align="start" gap={{ base: 3, md: 3 }}>
                    {component.steps.map((step, stepIndex) => {
                      const isCompleted =
                        completedComponentSteps
                          .get(`${componentIndex}`)
                          ?.has(stepIndex) || false;
                      return (
                        <ViewerStepRow
                          key={stepIndex}
                          stepIndex={stepIndex}
                          body={step}
                          isCompleted={isCompleted}
                          onToggleComplete={() =>
                            toggleComponentStepCompletion(
                              componentIndex,
                              stepIndex
                            )
                          }
                          accent="blue"
                          borderStyle="nested"
                        />
                      );
                    })}
                  </VStack>
                </CollapsiblePanel>
              </RecipePanel>
            ))}
          </VStack>
        ) : (
          <RecipePanel p={{ base: 3, md: 5 }}>
            <CollapsiblePanel
              isCollapsed={isInstructionsCollapsed}
              maxExpanded={2000}
              header={
                <HStack
                  justify="space-between"
                  align="center"
                  mb={{ base: 2, md: 3 }}
                >
                  <Text
                    fontSize={{ base: 'xl', md: 'xl' }}
                    fontWeight="semibold"
                  >
                    Valmistusohjeet
                  </Text>
                  <IconButton
                    onClick={() =>
                      setIsInstructionsCollapsed(!isInstructionsCollapsed)
                    }
                    variant="ghost"
                    aria-label={
                      isInstructionsCollapsed
                        ? 'Näytä valmistusohjeet'
                        : 'Piilota valmistusohjeet'
                    }
                    size="sm"
                  >
                    {isInstructionsCollapsed ? (
                      <ChevronDown size={20} />
                    ) : (
                      <ChevronUp size={20} />
                    )}
                  </IconButton>
                </HStack>
              }
            >
              <VStack align="start" gap={{ base: 3, md: 4 }}>
                {recipe.steps.map((step, index) => {
                  const isCompleted = completedSteps.has(index);
                  return (
                    <ViewerStepRow
                      key={index}
                      stepIndex={index}
                      body={step}
                      isCompleted={isCompleted}
                      onToggleComplete={() => toggleStepCompletion(index)}
                      accent="orange"
                      borderStyle="simple"
                    />
                  );
                })}
              </VStack>
            </CollapsiblePanel>
          </RecipePanel>
        )}

        {recipe.notes && (
          <RecipePanel p={{ base: 3, md: 6 }}>
            <Text fontSize="xl" fontWeight="semibold" mb={4}>
              Lisätietoja
            </Text>
            <Text fontSize="md" lineHeight="tall" whiteSpace="pre-wrap">
              {recipe.notes}
            </Text>
          </RecipePanel>
        )}
      </VStack>
    </Container>
  );
}
