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
  Check,
  Layers,
} from 'lucide-react';
import { Recipe } from '@/types';
import { useColorModeValue } from '@/components/ui/color-mode';
import { formatRecipeDate } from '@/lib/firestore';
import { getCategoryColor } from '@/lib/categoryColors';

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

  const cardBg = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.700');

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

      // Check if all steps in this component are completed and auto-collapse
      const component = recipe.components?.[componentIndex];
      if (component && newSet.size === component.steps.length) {
        // All steps completed, collapse the component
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
        {/* Header */}
        <HStack justify="space-between">
          <HStack gap={3}>
            <IconButton
              onClick={onBack}
              variant="ghost"
              aria-label="Takaisin"
              size="sm"
            >
              <ArrowLeft size={20} />
            </IconButton>
            <VStack align="start" gap={1}>
              <Text fontSize="2xl" fontWeight="bold">
                {recipe.name}
              </Text>
              <Badge colorPalette={getCategoryColor(recipe.category)} size="sm">
                {recipe.category}
              </Badge>
            </VStack>
          </HStack>
          <IconButton
            onClick={onEdit}
            variant="outline"
            aria-label="Muokkaa reseptiä"
            size="sm"
          >
            <Edit size={16} />
          </IconButton>
        </HStack>

        {/* Recipe Info */}
        <Box
          bg={cardBg}
          borderColor={borderColor}
          borderWidth="1px"
          borderRadius="lg"
          p={6}
        >
          <HStack gap={6} wrap="wrap">
            {recipe.servings && (
              <HStack gap={2}>
                <Users size={18} color="gray" />
                <Text fontSize="sm">
                  <Text as="span" fontWeight="semibold">
                    {recipe.servings}
                  </Text>{' '}
                  annosta
                </Text>
              </HStack>
            )}

            <HStack gap={2}>
              <Calendar size={18} color="gray" />
              <Text fontSize="sm" color="gray.600">
                Lisätty{' '}
                {formatRecipeDate(recipe.createdAt).toLocaleDateString('fi-FI')}
              </Text>
            </HStack>
          </HStack>
        </Box>

        {/* Ingredients - handle both simple and component-based recipes */}
        {recipe.components && recipe.components.length > 0 ? (
          // Multi-component ingredients display
          <VStack gap={4} align="stretch">
            {recipe.components.map((component, componentIndex) => (
              <Box
                key={componentIndex}
                bg={cardBg}
                borderColor={borderColor}
                borderWidth="1px"
                borderRadius="lg"
                p={6}
              >
                <HStack justify="space-between" align="center" mb={4}>
                  <HStack gap={3}>
                    <Box
                      w={8}
                      h={8}
                      bg="purple.100"
                      color="purple.700"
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
                            : 'purple'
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
                <Box
                  style={{
                    maxHeight: collapsedComponents.get(`${componentIndex}`)
                      ? '0'
                      : '1000px',
                    overflow: 'hidden',
                    transition: 'max-height 0.3s ease-in-out',
                  }}
                >
                  <VStack align="start" gap={4}>
                    <Text fontSize="md" fontWeight="semibold" color="gray.700">
                      Ainesosat:
                    </Text>
                    <VStack align="start" gap={2} pl={4}>
                      {component.ingredients.map((ingredient, index) => (
                        <HStack key={index} align="start">
                          <Text
                            fontSize="md"
                            color="orange.500"
                            fontWeight="bold"
                          >
                            •
                          </Text>
                          <Text fontSize="md">{ingredient}</Text>
                        </HStack>
                      ))}
                    </VStack>
                  </VStack>
                </Box>
              </Box>
            ))}
          </VStack>
        ) : (
          // Simple ingredients display
          <Box
            bg={cardBg}
            borderColor={borderColor}
            borderWidth="1px"
            borderRadius="lg"
            p={6}
          >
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
            <Box
              style={{
                maxHeight: isIngredientsCollapsed ? '0' : '1000px',
                overflow: 'hidden',
                transition: 'max-height 0.3s ease-in-out',
              }}
            >
              <VStack align="start" gap={2}>
                {recipe.ingredients.map((ingredient, index) => (
                  <HStack key={index} align="start">
                    <Text fontSize="md" color="orange.500" fontWeight="bold">
                      •
                    </Text>
                    <Text fontSize="md">{ingredient}</Text>
                  </HStack>
                ))}
              </VStack>
            </Box>
          </Box>
        )}

        {/* Instructions - handle both simple and component-based recipes */}
        {recipe.components && recipe.components.length > 0 ? (
          // Multi-component instructions display
          <VStack gap={4} align="stretch">
            {recipe.components.map((component, componentIndex) => (
              <Box
                key={componentIndex}
                bg={cardBg}
                borderColor={borderColor}
                borderWidth="1px"
                borderRadius="lg"
                p={{ base: 5, md: 6 }}
              >
                <HStack justify="space-between" align="center" mb={4}>
                  <HStack gap={3}>
                    <Box
                      w={8}
                      h={8}
                      bg="purple.100"
                      color="purple.700"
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
                            : 'purple'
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
                <Box
                  style={{
                    maxHeight: collapsedComponents.get(`${componentIndex}`)
                      ? '0'
                      : '2000px',
                    overflow: 'hidden',
                    transition: 'max-height 0.3s ease-in-out',
                  }}
                >
                  <VStack align="start" gap={{ base: 4, md: 3 }}>
                    {component.steps.map((step, stepIndex) => {
                      const isCompleted =
                        completedComponentSteps
                          .get(`${componentIndex}`)
                          ?.has(stepIndex) || false;
                      return (
                        <Box
                          key={stepIndex}
                          w="full"
                          p={{ base: 4, md: 3 }}
                          bg={
                            isCompleted
                              ? { base: 'green.50', md: 'green.25' }
                              : { base: 'gray.50', md: 'transparent' }
                          }
                          borderRadius={{ base: 'lg', md: 'md' }}
                          borderWidth={{ base: 1, md: 1 }}
                          borderColor={
                            isCompleted
                              ? { base: 'green.200', md: 'green.200' }
                              : { base: 'gray.200', md: 'gray.200' }
                          }
                          opacity={isCompleted ? 0.7 : 1}
                          transition="all 0.2s ease-in-out"
                        >
                          <HStack
                            align="start"
                            gap={{ base: 3, md: 3 }}
                            w="full"
                          >
                            <Box
                              minW={{ base: 7, md: 7 }}
                              h={{ base: 7, md: 7 }}
                              bg={isCompleted ? 'green.100' : 'blue.100'}
                              color={isCompleted ? 'green.700' : 'blue.700'}
                              borderRadius="full"
                              display="flex"
                              alignItems="center"
                              justifyContent="center"
                              fontSize={{ base: 'xs', md: 'xs' }}
                              fontWeight="bold"
                              flexShrink={0}
                              mt={1}
                            >
                              {stepIndex + 1}
                            </Box>
                            <VStack
                              align="start"
                              gap={{ base: 2, md: 1 }}
                              flex={1}
                            >
                              <Text
                                fontSize={{ base: 'sm', md: 'sm' }}
                                fontWeight="semibold"
                                color="gray.700"
                                textDecoration={
                                  isCompleted ? 'line-through' : 'none'
                                }
                              >
                                Vaihe {stepIndex + 1}
                              </Text>
                              <Text
                                fontSize={{ base: 'md', md: 'md' }}
                                lineHeight={{ base: '1.6', md: 'tall' }}
                                wordBreak="break-word"
                                whiteSpace="pre-wrap"
                                textDecoration={
                                  isCompleted ? 'line-through' : 'none'
                                }
                                color={isCompleted ? 'gray.500' : 'inherit'}
                              >
                                {step}
                              </Text>
                            </VStack>
                            <IconButton
                              onClick={() =>
                                toggleComponentStepCompletion(
                                  componentIndex,
                                  stepIndex
                                )
                              }
                              variant={isCompleted ? 'solid' : 'outline'}
                              colorPalette={isCompleted ? 'green' : 'gray'}
                              aria-label={
                                isCompleted
                                  ? 'Merkitse keskeneräiseksi'
                                  : 'Merkitse valmiiksi'
                              }
                              size="sm"
                              flexShrink={0}
                              alignSelf="center"
                            >
                              {isCompleted && <Check size={16} />}
                            </IconButton>
                          </HStack>
                        </Box>
                      );
                    })}
                  </VStack>
                </Box>
              </Box>
            ))}
          </VStack>
        ) : (
          // Simple instructions display
          <Box
            bg={cardBg}
            borderColor={borderColor}
            borderWidth="1px"
            borderRadius="lg"
            p={{ base: 5, md: 6 }}
          >
            <HStack
              justify="space-between"
              align="center"
              mb={{ base: 5, md: 4 }}
            >
              <Text fontSize={{ base: 'xl', md: 'xl' }} fontWeight="semibold">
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
            <Box
              style={{
                maxHeight: isInstructionsCollapsed ? '0' : '2000px',
                overflow: 'hidden',
                transition: 'max-height 0.3s ease-in-out',
              }}
            >
              <VStack align="start" gap={{ base: 5, md: 4 }}>
                {recipe.steps.map((step, index) => {
                  const isCompleted = completedSteps.has(index);
                  return (
                    <Box
                      key={index}
                      w="full"
                      p={{ base: 4, md: 3 }}
                      bg={
                        isCompleted
                          ? { base: 'green.50', md: 'green.25' }
                          : { base: 'gray.50', md: 'transparent' }
                      }
                      borderRadius={{ base: 'lg', md: 'none' }}
                      borderWidth={{ base: 1, md: 0 }}
                      borderColor={
                        isCompleted
                          ? { base: 'green.200', md: 'transparent' }
                          : { base: 'gray.200', md: 'transparent' }
                      }
                      opacity={isCompleted ? 0.7 : 1}
                      transition="all 0.2s ease-in-out"
                    >
                      <HStack align="start" gap={{ base: 3, md: 3 }} w="full">
                        <Box
                          minW={{ base: 8, md: 8 }}
                          h={{ base: 8, md: 8 }}
                          bg={isCompleted ? 'green.100' : 'orange.100'}
                          color={isCompleted ? 'green.700' : 'orange.700'}
                          borderRadius="full"
                          display="flex"
                          alignItems="center"
                          justifyContent="center"
                          fontSize={{ base: 'sm', md: 'sm' }}
                          fontWeight="bold"
                          flexShrink={0}
                          mt={1}
                        >
                          {index + 1}
                        </Box>
                        <VStack align="start" gap={{ base: 2, md: 1 }} flex={1}>
                          <Text
                            fontSize={{ base: 'sm', md: 'sm' }}
                            fontWeight="semibold"
                            color="gray.700"
                            textDecoration={
                              isCompleted ? 'line-through' : 'none'
                            }
                          >
                            Vaihe {index + 1}
                          </Text>
                          <Text
                            fontSize={{ base: 'md', md: 'md' }}
                            lineHeight={{ base: '1.6', md: 'tall' }}
                            wordBreak="break-word"
                            whiteSpace="pre-wrap"
                            textDecoration={
                              isCompleted ? 'line-through' : 'none'
                            }
                            color={isCompleted ? 'gray.500' : 'inherit'}
                          >
                            {step}
                          </Text>
                        </VStack>
                        <IconButton
                          onClick={() => toggleStepCompletion(index)}
                          variant={isCompleted ? 'solid' : 'outline'}
                          colorPalette={isCompleted ? 'green' : 'gray'}
                          aria-label={
                            isCompleted
                              ? 'Merkitse keskeneräiseksi'
                              : 'Merkitse valmiiksi'
                          }
                          size="sm"
                          flexShrink={0}
                          alignSelf="center"
                        >
                          {isCompleted && <Check size={16} />}
                        </IconButton>
                      </HStack>
                    </Box>
                  );
                })}
              </VStack>
            </Box>
          </Box>
        )}

        {/* Notes */}
        {recipe.notes && (
          <Box
            bg={cardBg}
            borderColor={borderColor}
            borderWidth="1px"
            borderRadius="lg"
            p={6}
          >
            <Text fontSize="xl" fontWeight="semibold" mb={4}>
              Lisätietoja
            </Text>
            <Text fontSize="md" lineHeight="tall" whiteSpace="pre-wrap">
              {recipe.notes}
            </Text>
          </Box>
        )}
      </VStack>
    </Container>
  );
}
