'use client';

import { useId, useMemo, useReducer, useState } from 'react';
import {
  Box,
  Container,
  Heading,
  VisuallyHidden,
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

interface ComponentSectionHeaderProps {
  componentIndex: number;
  name: string;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  expandLabel: string;
  collapseLabel: string;
  contentId: string;
  sectionLabel: string;
}

function ComponentSectionHeader({
  componentIndex,
  name,
  isCollapsed,
  onToggleCollapse,
  expandLabel,
  collapseLabel,
  contentId,
  sectionLabel,
}: ComponentSectionHeaderProps) {
  return (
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
        <Heading
          as="h2"
          fontSize={{ base: 'lg', md: 'xl' }}
          fontWeight="semibold"
          lineHeight="short"
          flex={1}
          minW={0}
        >
          {name}
          <VisuallyHidden>{` – ${sectionLabel}`}</VisuallyHidden>
        </Heading>
      </HStack>
      <IconButton
        onClick={onToggleCollapse}
        variant="ghost"
        aria-label={`${isCollapsed ? expandLabel : collapseLabel}: ${name}`}
        aria-expanded={!isCollapsed}
        aria-controls={contentId}
        minW="44px"
        minH="44px"
        flexShrink={0}
      >
        {isCollapsed ? (
          <ChevronDown size={20} aria-hidden />
        ) : (
          <ChevronUp size={20} aria-hidden />
        )}
      </IconButton>
    </HStack>
  );
}

interface ComponentIngredientsPanelProps {
  component: RecipeComponent;
  componentIndex: number;
  isCollapsed: boolean;
  scaleFactor: number;
  onToggleCollapse: () => void;
}

function ComponentIngredientsPanel({
  component,
  componentIndex,
  isCollapsed,
  scaleFactor,
  onToggleCollapse,
}: ComponentIngredientsPanelProps) {
  const contentId = useId();
  return (
    <RecipePanel p={{ base: 3, md: 5 }}>
      <CollapsiblePanel
        isCollapsed={isCollapsed}
        maxExpanded={1000}
        contentId={contentId}
        header={
          <ComponentSectionHeader
            componentIndex={componentIndex}
            name={component.name}
            isCollapsed={isCollapsed}
            onToggleCollapse={onToggleCollapse}
            expandLabel="Näytä komponentti"
            collapseLabel="Piilota komponentti"
            contentId={contentId}
            sectionLabel="ainesosat"
          />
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
          <IngredientBulletList
            ingredients={component.ingredients}
            scaleFactor={scaleFactor}
          />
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
  const contentId = useId();
  return (
    <RecipePanel p={{ base: 3, md: 5 }}>
      <CollapsiblePanel
        isCollapsed={isCollapsed}
        maxExpanded={2000}
        contentId={contentId}
        header={
          <ComponentSectionHeader
            componentIndex={componentIndex}
            name={component.name}
            isCollapsed={isCollapsed}
            onToggleCollapse={onToggleCollapse}
            expandLabel="Näytä valmistusohjeet"
            collapseLabel="Piilota valmistusohjeet"
            contentId={contentId}
            sectionLabel="valmistusohjeet"
          />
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

const MIN_DISPLAY_SERVINGS = 1;

/**
 * View-only servings scaling: the multiplier of the displayed amount over the
 * stored amount. Never persisted; resets when the viewer closes.
 */
function useServingsScaling(storedServings: number | undefined) {
  const [displayServings, setDisplayServings] = useState(storedServings ?? 0);

  const scaleFactor = useMemo(() => {
    if (
      storedServings === undefined ||
      !Number.isFinite(storedServings) ||
      storedServings <= 0
    ) {
      return 1;
    }
    return displayServings / storedServings;
  }, [displayServings, storedServings]);

  const decrease = () =>
    setDisplayServings(prev => Math.max(MIN_DISPLAY_SERVINGS, prev - 1));
  const increase = () => setDisplayServings(prev => prev + 1);

  return {
    displayServings,
    scaleFactor,
    decrease,
    increase,
  };
}

export default function RecipeViewer({
  recipe,
  onEdit,
  onBack,
}: RecipeViewerProps) {
  const [state, dispatch] = useReducer(viewerReducer, initialViewerState);
  const ingredientsId = useId();
  const instructionsId = useId();
  const sectionSeparatorColor = useColorModeValue('gray.200', 'gray.700');
  const hasComponents = Boolean(
    recipe.components && recipe.components.length > 0
  );

  const { displayServings, scaleFactor, decrease, increase } =
    useServingsScaling(recipe.servings);

  return (
    <Container maxW="4xl" py={{ base: 3, md: 8 }} px={{ base: 3, md: 6 }}>
      <VStack gap={{ base: 3, md: 6 }} align="stretch">
        <RecipeViewerHeader
          recipe={recipe}
          displayServings={displayServings}
          onDecrease={decrease}
          onIncrease={increase}
          onEdit={onEdit}
          onBack={onBack}
        />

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
                  scaleFactor={scaleFactor}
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
              contentId={ingredientsId}
              header={
                <HStack
                  justify="space-between"
                  align="center"
                  mb={{ base: 2, md: 3 }}
                >
                  <Heading as="h2" fontSize="xl" fontWeight="semibold">
                    Ainesosat
                  </Heading>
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
                    aria-expanded={!state.isIngredientsCollapsed}
                    aria-controls={ingredientsId}
                    minW="44px"
                    minH="44px"
                  >
                    {state.isIngredientsCollapsed ? (
                      <ChevronDown size={20} aria-hidden />
                    ) : (
                      <ChevronUp size={20} aria-hidden />
                    )}
                  </IconButton>
                </HStack>
              }
            >
              <IngredientBulletList
                ingredients={recipe.ingredients}
                scaleFactor={scaleFactor}
              />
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
              contentId={instructionsId}
              header={
                <HStack
                  justify="space-between"
                  align="center"
                  mb={{ base: 2, md: 3 }}
                >
                  <Heading as="h2" fontSize="xl" fontWeight="semibold">
                    Valmistusohjeet
                  </Heading>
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
                    aria-expanded={!state.isInstructionsCollapsed}
                    aria-controls={instructionsId}
                    minW="44px"
                    minH="44px"
                  >
                    {state.isInstructionsCollapsed ? (
                      <ChevronDown size={20} aria-hidden />
                    ) : (
                      <ChevronUp size={20} aria-hidden />
                    )}
                  </IconButton>
                </HStack>
              }
            >
              <VStack align="start" gap={{ base: 3, md: 4 }}>
                {recipe.steps.map((step, index) => (
                  <ViewerStepRow
                    key={step}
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
            <Heading as="h2" fontSize="xl" fontWeight="semibold" mb={4}>
              Lisätietoja
            </Heading>
            <Text fontSize="md" lineHeight="tall" whiteSpace="pre-wrap">
              {recipe.notes}
            </Text>
          </RecipePanel>
        )}
      </VStack>
    </Container>
  );
}
