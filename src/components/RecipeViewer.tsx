'use client';

import { useReducer } from 'react';
import {
  Box,
  Container,
  Text,
  VStack,
  HStack,
  IconButton,
} from '@chakra-ui/react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { Recipe, RecipeComponent } from '@/types';
import { RecipePanel } from '@/components/recipe/RecipePanel';
import { CollapsiblePanel } from '@/components/recipe/CollapsiblePanel';
import { IngredientBulletList } from '@/components/recipe/IngredientBulletList';
import { ViewerStepRow } from '@/components/recipe/ViewerStepRow';
import { useColorModeValue } from '@/components/ui/color-mode';
import { RecipeViewerHeader } from '@/components/recipe/RecipeViewerHeader';

interface RecipeViewerProps {
  recipe: Recipe;
  onEdit?: () => void;
  onBack?: () => void;
}

type ViewerState = {
  isIngredientsCollapsed: boolean;
  isInstructionsCollapsed: boolean;
  completedSteps: Set<number>;
  completedComponentSteps: Map<string, Set<number>>;
  collapsedComponents: Map<string, boolean>;
};

type ViewerAction =
  | { type: 'toggleIngredientsCollapsed' }
  | { type: 'toggleInstructionsCollapsed' }
  | { type: 'toggleStep'; stepIndex: number }
  | {
      type: 'toggleComponentStep';
      componentKey: string;
      stepIndex: number;
      totalSteps: number;
    }
  | { type: 'toggleComponentCollapse'; componentKey: string };

function viewerReducer(state: ViewerState, action: ViewerAction): ViewerState {
  switch (action.type) {
    case 'toggleIngredientsCollapsed':
      return {
        ...state,
        isIngredientsCollapsed: !state.isIngredientsCollapsed,
      };
    case 'toggleInstructionsCollapsed':
      return {
        ...state,
        isInstructionsCollapsed: !state.isInstructionsCollapsed,
      };
    case 'toggleStep': {
      const completedSteps = new Set(state.completedSteps);
      if (completedSteps.has(action.stepIndex)) {
        completedSteps.delete(action.stepIndex);
      } else {
        completedSteps.add(action.stepIndex);
      }
      return { ...state, completedSteps };
    }
    case 'toggleComponentStep': {
      const completedComponentSteps = new Map(state.completedComponentSteps);
      const componentSteps =
        completedComponentSteps.get(action.componentKey) || new Set();
      const nextSteps = new Set(componentSteps);
      if (nextSteps.has(action.stepIndex)) {
        nextSteps.delete(action.stepIndex);
      } else {
        nextSteps.add(action.stepIndex);
      }
      completedComponentSteps.set(action.componentKey, nextSteps);

      const collapsedComponents = new Map(state.collapsedComponents);
      if (nextSteps.size === action.totalSteps) {
        collapsedComponents.set(action.componentKey, true);
      }

      return { ...state, completedComponentSteps, collapsedComponents };
    }
    case 'toggleComponentCollapse': {
      const collapsedComponents = new Map(state.collapsedComponents);
      collapsedComponents.set(
        action.componentKey,
        !collapsedComponents.get(action.componentKey)
      );
      return { ...state, collapsedComponents };
    }
    default:
      return state;
  }
}

const initialViewerState: ViewerState = {
  isIngredientsCollapsed: false,
  isInstructionsCollapsed: false,
  completedSteps: new Set(),
  completedComponentSteps: new Map(),
  collapsedComponents: new Map(),
};

function componentKey(component: RecipeComponent, index: number) {
  return `${component.name}-${index}`;
}

interface ComponentIngredientsPanelProps {
  component: RecipeComponent;
  componentIndex: number;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
}

function ComponentIngredientsPanel({
  component,
  componentIndex,
  isCollapsed,
  onToggleCollapse,
}: ComponentIngredientsPanelProps) {
  return (
    <RecipePanel p={{ base: 3, md: 5 }}>
      <CollapsiblePanel
        isCollapsed={isCollapsed}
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
              onClick={onToggleCollapse}
              variant="ghost"
              aria-label={
                isCollapsed ? 'Näytä komponentti' : 'Piilota komponentti'
              }
              size="sm"
              flexShrink={0}
            >
              {isCollapsed ? (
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
  );
}

interface ComponentStepsPanelProps {
  component: RecipeComponent;
  componentIndex: number;
  componentId: string;
  isCollapsed: boolean;
  completedSteps: Set<number> | undefined;
  onToggleCollapse: () => void;
  onToggleStep: (stepIndex: number) => void;
}

function ComponentStepsPanel({
  component,
  componentIndex,
  isCollapsed,
  completedSteps,
  onToggleCollapse,
  onToggleStep,
}: ComponentStepsPanelProps) {
  return (
    <RecipePanel p={{ base: 3, md: 5 }}>
      <CollapsiblePanel
        isCollapsed={isCollapsed}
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
              onClick={onToggleCollapse}
              variant="ghost"
              aria-label={
                isCollapsed
                  ? 'Näytä valmistusohjeet'
                  : 'Piilota valmistusohjeet'
              }
              size="sm"
              flexShrink={0}
            >
              {isCollapsed ? (
                <ChevronDown size={20} />
              ) : (
                <ChevronUp size={20} />
              )}
            </IconButton>
          </HStack>
        }
      >
        <VStack align="start" gap={{ base: 3, md: 3 }}>
          {component.steps.map((step, stepIndex) => (
            <ViewerStepRow
              key={`${component.name}-${stepIndex}-${step}`}
              stepIndex={stepIndex}
              body={step}
              isCompleted={completedSteps?.has(stepIndex) || false}
              onToggleComplete={() => onToggleStep(stepIndex)}
              accent="blue"
              borderStyle="nested"
            />
          ))}
        </VStack>
      </CollapsiblePanel>
    </RecipePanel>
  );
}

export default function RecipeViewer({
  recipe,
  onEdit,
  onBack,
}: RecipeViewerProps) {
  const [state, dispatch] = useReducer(viewerReducer, initialViewerState);
  const sectionSeparatorColor = useColorModeValue('gray.200', 'gray.700');
  const hasComponents = Boolean(
    recipe.components && recipe.components.length > 0
  );

  return (
    <Container maxW="4xl" py={{ base: 3, md: 8 }} px={{ base: 4, md: 6 }}>
      <VStack gap={{ base: 3, md: 6 }} align="stretch">
        <RecipeViewerHeader recipe={recipe} onEdit={onEdit} onBack={onBack} />

        {hasComponents ? (
          <VStack gap={{ base: 3, md: 4 }} align="stretch">
            {recipe.components!.map((component, componentIndex) => {
              const key = componentKey(component, componentIndex);
              return (
                <ComponentIngredientsPanel
                  key={`ingredients-${key}`}
                  component={component}
                  componentIndex={componentIndex}
                  isCollapsed={state.collapsedComponents.get(key) ?? false}
                  onToggleCollapse={() =>
                    dispatch({
                      type: 'toggleComponentCollapse',
                      componentKey: key,
                    })
                  }
                />
              );
            })}
          </VStack>
        ) : (
          <RecipePanel p={{ base: 3, md: 5 }}>
            <CollapsiblePanel
              isCollapsed={state.isIngredientsCollapsed}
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
                      dispatch({ type: 'toggleIngredientsCollapsed' })
                    }
                    variant="ghost"
                    aria-label={
                      state.isIngredientsCollapsed
                        ? 'Näytä ainesosat'
                        : 'Piilota ainesosat'
                    }
                    size="sm"
                  >
                    {state.isIngredientsCollapsed ? (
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

        {hasComponents ? (
          <Box
            role="separator"
            borderTopWidth="1px"
            borderColor={sectionSeparatorColor}
            my={{ base: 2, md: 3 }}
            aria-hidden
          />
        ) : null}

        {hasComponents ? (
          <VStack gap={{ base: 3, md: 4 }} align="stretch">
            {recipe.components!.map((component, componentIndex) => {
              const key = componentKey(component, componentIndex);
              return (
                <ComponentStepsPanel
                  key={`steps-${key}`}
                  component={component}
                  componentIndex={componentIndex}
                  componentId={key}
                  isCollapsed={state.collapsedComponents.get(key) ?? false}
                  completedSteps={state.completedComponentSteps.get(key)}
                  onToggleCollapse={() =>
                    dispatch({
                      type: 'toggleComponentCollapse',
                      componentKey: key,
                    })
                  }
                  onToggleStep={stepIndex =>
                    dispatch({
                      type: 'toggleComponentStep',
                      componentKey: key,
                      stepIndex,
                      totalSteps: component.steps.length,
                    })
                  }
                />
              );
            })}
          </VStack>
        ) : (
          <RecipePanel p={{ base: 3, md: 5 }}>
            <CollapsiblePanel
              isCollapsed={state.isInstructionsCollapsed}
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
                      dispatch({ type: 'toggleInstructionsCollapsed' })
                    }
                    variant="ghost"
                    aria-label={
                      state.isInstructionsCollapsed
                        ? 'Näytä valmistusohjeet'
                        : 'Piilota valmistusohjeet'
                    }
                    size="sm"
                  >
                    {state.isInstructionsCollapsed ? (
                      <ChevronDown size={20} />
                    ) : (
                      <ChevronUp size={20} />
                    )}
                  </IconButton>
                </HStack>
              }
            >
              <VStack align="start" gap={{ base: 3, md: 4 }}>
                {recipe.steps.map((step, index) => (
                  <ViewerStepRow
                    key={`${index}-${step}`}
                    stepIndex={index}
                    body={step}
                    isCompleted={state.completedSteps.has(index)}
                    onToggleComplete={() =>
                      dispatch({ type: 'toggleStep', stepIndex: index })
                    }
                    accent="orange"
                    borderStyle="simple"
                  />
                ))}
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
