'use client';

import { useState } from 'react';
import {
  Box,
  Container,
  Text,
  VStack,
  HStack,
  IconButton,
  Badge,
} from '@chakra-ui/react';
import {
  ArrowLeft,
  Edit,
  Users,
  Calendar,
  ChevronDown,
  ChevronUp,
  Layers,
} from 'lucide-react';
import { Recipe } from '@/types';
import { formatRecipeDate } from '@/lib/firestore';
import { CategoryBadge } from '@/components/recipe/CategoryBadge';
import { RecipePanel } from '@/components/recipe/RecipePanel';
import { CollapsiblePanel } from '@/components/recipe/CollapsiblePanel';
import { IngredientBulletList } from '@/components/recipe/IngredientBulletList';
import { ViewerStepRow } from '@/components/recipe/ViewerStepRow';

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

  const isComponentCompleted = (componentIndex: number) => {
    const key = `${componentIndex}`;
    const componentSteps = completedComponentSteps.get(key) || new Set();
    const component = recipe.components?.[componentIndex];
    return component ? componentSteps.size === component.steps.length : false;
  };

  return (
    <Container maxW="4xl" py={{ base: 4, md: 8 }} px={{ base: 4, md: 6 }}>
      <VStack gap={{ base: 4, md: 6 }} align="stretch">
        <RecipePanel p={{ base: 4, md: 6 }}>
          <VStack align="stretch" gap={4}>
            <HStack justify="space-between" align="flex-start" gap={3}>
              <HStack gap={3} align="flex-start" flex={1} minW={0}>
                <IconButton
                  onClick={onBack}
                  variant="ghost"
                  aria-label="Takaisin"
                  size="sm"
                  flexShrink={0}
                  mt={0.5}
                >
                  <ArrowLeft size={20} />
                </IconButton>
                <VStack align="start" gap={2} flex={1} minW={0}>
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

            <HStack gap={{ base: 3, md: 5 }} flexWrap="wrap" fontSize="sm">
              {recipe.servings ? (
                <HStack gap={2} color="gray.600">
                  <Users size={16} aria-hidden />
                  <Text>
                    <Text as="span" fontWeight="semibold">
                      {recipe.servings}
                    </Text>{' '}
                    annosta
                  </Text>
                </HStack>
              ) : null}
              <HStack gap={2} color="gray.600">
                <Calendar size={16} aria-hidden />
                <Text>
                  Lisätty{' '}
                  {formatRecipeDate(recipe.createdAt).toLocaleDateString(
                    'fi-FI'
                  )}
                </Text>
              </HStack>
            </HStack>
          </VStack>
        </RecipePanel>

        {recipe.components && recipe.components.length > 0 ? (
          <VStack gap={4} align="stretch">
            {recipe.components.map((component, componentIndex) => (
              <RecipePanel key={componentIndex} p={6}>
                <CollapsiblePanel
                  isCollapsed={
                    collapsedComponents.get(`${componentIndex}`) ?? false
                  }
                  maxExpanded={1000}
                  header={
                    <HStack justify="space-between" align="center" mb={4}>
                      <HStack gap={3}>
                        <Box
                          w={8}
                          h={8}
                          bg="orange.100"
                          color="orange.700"
                          borderRadius="full"
                          display="flex"
                          alignItems="center"
                          justifyContent="center"
                          fontSize="sm"
                          fontWeight="bold"
                        >
                          {componentIndex + 1}
                        </Box>
                        <VStack align="start" gap={1}>
                          <Text fontSize="xl" fontWeight="semibold">
                            {component.name}
                          </Text>
                          <Badge
                            colorPalette={
                              isComponentCompleted(componentIndex)
                                ? 'green'
                                : 'orange'
                            }
                            size="sm"
                          >
                            <Layers size={12} />
                            {isComponentCompleted(componentIndex)
                              ? 'Valmis'
                              : 'Komponentti'}
                          </Badge>
                        </VStack>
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
                  <VStack align="start" gap={4}>
                    <Text fontSize="md" fontWeight="semibold" color="gray.700">
                      Ainesosat:
                    </Text>
                    <IngredientBulletList ingredients={component.ingredients} />
                  </VStack>
                </CollapsiblePanel>
              </RecipePanel>
            ))}
          </VStack>
        ) : (
          <RecipePanel p={6}>
            <CollapsiblePanel
              isCollapsed={isIngredientsCollapsed}
              maxExpanded={1000}
              header={
                <HStack justify="space-between" align="center" mb={4}>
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
          <VStack gap={4} align="stretch">
            {recipe.components.map((component, componentIndex) => (
              <RecipePanel key={componentIndex} p={{ base: 5, md: 6 }}>
                <CollapsiblePanel
                  isCollapsed={
                    collapsedComponents.get(`${componentIndex}`) ?? false
                  }
                  maxExpanded={2000}
                  header={
                    <HStack justify="space-between" align="center" mb={4}>
                      <HStack gap={3}>
                        <Box
                          w={8}
                          h={8}
                          bg="orange.100"
                          color="orange.700"
                          borderRadius="full"
                          display="flex"
                          alignItems="center"
                          justifyContent="center"
                          fontSize="sm"
                          fontWeight="bold"
                        >
                          {componentIndex + 1}
                        </Box>
                        <VStack align="start" gap={1}>
                          <Text fontSize="xl" fontWeight="semibold">
                            {component.name} - Valmistus
                          </Text>
                          <Badge
                            colorPalette={
                              isComponentCompleted(componentIndex)
                                ? 'green'
                                : 'orange'
                            }
                            size="sm"
                          >
                            <Layers size={12} />
                            {isComponentCompleted(componentIndex)
                              ? 'Kaikki valmista'
                              : `${component.steps.length} vaihetta`}
                          </Badge>
                        </VStack>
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
                  <VStack align="start" gap={{ base: 4, md: 3 }}>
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
          <RecipePanel p={{ base: 5, md: 6 }}>
            <CollapsiblePanel
              isCollapsed={isInstructionsCollapsed}
              maxExpanded={2000}
              header={
                <HStack
                  justify="space-between"
                  align="center"
                  mb={{ base: 5, md: 4 }}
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
              <VStack align="start" gap={{ base: 5, md: 4 }}>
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
          <RecipePanel p={6}>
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
