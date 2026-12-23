'use client';

import { useEffect, useId, useMemo, useReducer, useState } from 'react';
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
import { readViewerChecks, writeViewerChecks } from '@/lib/viewerChecks';
import { RecipePanel } from '@/components/recipe/RecipePanel';
import { CollapsiblePanel } from '@/components/recipe/CollapsiblePanel';
import { IngredientBulletList } from '@/components/recipe/IngredientBulletList';
import { ViewerStepRow } from '@/components/recipe/ViewerStepRow';
import { useColorModeValue } from '@/components/ui/color-mode';
import { RecipeViewerHeader } from '@/components/recipe/RecipeViewerHeader';
import {
  ShoppingListDialog,
  type ShoppingListGroup,
} from '@/components/recipe/ShoppingListDialog';
import { scaleIngredientLine } from '@/lib/scaleIngredientLine';

interface RecipeViewerProps {
  recipe: Recipe;
  onEdit?: () => void;
  onBack?: () => void;
}

/** Checks are indexed in render order: top-level ingredients first, then the
 * ingredients of each component in order. Steps follow the same order with the
 * top-level steps first. */
function countIngredients(recipe: Recipe): number {
  return (
    recipe.ingredients.length +
    (recipe.components ?? []).reduce(
      (total, component) => total + component.ingredients.length,
      0
    )
  );
}

function countSteps(recipe: Recipe): number {
  return (
    recipe.steps.length +
    (recipe.components ?? []).reduce(
      (total, component) => total + component.steps.length,
      0
    )
  );
}

function getIngredientIndex(
  recipe: Recipe,
  componentIndex: number | null,
  localIndex: number
): number {
  if (componentIndex === null) return localIndex;
  let offset = recipe.ingredients.length;
  for (let i = 0; i < componentIndex; i++) {
    offset += (recipe.components?.[i]?.ingredients ?? []).length;
  }
  return offset + localIndex;
}

function getStepIndex(
  recipe: Recipe,
  componentIndex: number | null,
  localIndex: number
): number {
  if (componentIndex === null) return localIndex;
  let offset = recipe.steps.length;
  for (let i = 0; i < componentIndex; i++) {
    offset += (recipe.components?.[i]?.steps ?? []).length;
  }
  return offset + localIndex;
}

/** The ingredients the viewer shows, scaled like on screen. Blank lines and
 * parts without ingredients are left out. */
function getShoppingListGroups(
  recipe: Recipe,
  scaleFactor: number
): ShoppingListGroup[] {
  const toGroup = (
    ingredients: string[],
    componentIndex: number | null,
    name?: string
  ): ShoppingListGroup => ({
    name,
    items: ingredients.flatMap((ingredient, localIndex) =>
      ingredient.trim()
        ? [
            {
              index: getIngredientIndex(recipe, componentIndex, localIndex),
              text:
                scaleFactor === 1
                  ? ingredient
                  : scaleIngredientLine(ingredient, scaleFactor),
            },
          ]
        : []
    ),
  });

  const groups = recipe.components?.length
    ? recipe.components.map((component, index) =>
        toGroup(component.ingredients, index, component.name)
      )
    : [toGroup(recipe.ingredients, null)];
  return groups.filter(group => group.items.length > 0);
}

type ViewerState = {
  isIngredientsCollapsed: boolean;
  isInstructionsCollapsed: boolean;
  checkedIngredients: Set<number>;
  checkedSteps: Set<number>;
  collapsedComponents: Map<string, boolean>;
};

type ViewerAction =
  | { type: 'toggleIngredientsCollapsed' }
  | { type: 'toggleInstructionsCollapsed' }
  | { type: 'toggleIngredient'; index: number }
  | {
      type: 'toggleStep';
      index: number;
      /** Set for component steps; used to auto-collapse a finished component. */
      componentKey?: string;
      /** Global indices belonging to this component, used to test completion. */
      componentStepIndices?: number[];
    }
  | { type: 'toggleComponentCollapse'; componentKey: string };

function toggleInSet(set: Set<number>, value: number): Set<number> {
  const next = new Set(set);
  if (next.has(value)) {
    next.delete(value);
  } else {
    next.add(value);
  }
  return next;
}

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
    case 'toggleIngredient':
      return {
        ...state,
        checkedIngredients: toggleInSet(state.checkedIngredients, action.index),
      };
    case 'toggleStep': {
      const checkedSteps = toggleInSet(state.checkedSteps, action.index);
      if (!action.componentKey || !action.componentStepIndices) {
        return { ...state, checkedSteps };
      }

      // A component collapses on its own once every one of its steps is checked.
      const checkedInComponent = action.componentStepIndices.filter(index =>
        checkedSteps.has(index)
      ).length;

      if (checkedInComponent >= action.componentStepIndices.length) {
        const collapsedComponents = new Map(state.collapsedComponents);
        collapsedComponents.set(action.componentKey, true);
        return { ...state, checkedSteps, collapsedComponents };
      }

      return { ...state, checkedSteps };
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
  checkedIngredients: new Set(),
  checkedSteps: new Set(),
  collapsedComponents: new Map(),
};

function buildInitialState(recipe: Recipe): ViewerState {
  const ingredientCount = countIngredients(recipe);
  const stepCount = countSteps(recipe);

  const checks = readViewerChecks(recipe.id, ingredientCount, stepCount);

  return {
    ...initialViewerState,
    checkedIngredients: new Set(checks.ingredients),
    checkedSteps: new Set(checks.steps),
  };
}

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
  const numberBg = useColorModeValue('orange.100', 'orange.900');
  const numberColor = useColorModeValue('orange.700', 'orange.300');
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
          bg={numberBg}
          color={numberColor}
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
        _expanded={{ bg: 'transparent', _hover: { bg: 'bg.muted' } }}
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
  checkedIndices: ReadonlySet<number>;
  onToggleCollapse: () => void;
  onToggleIngredient: (localIndex: number) => void;
}

function ComponentIngredientsPanel({
  component,
  componentIndex,
  isCollapsed,
  scaleFactor,
  checkedIndices,
  onToggleCollapse,
  onToggleIngredient,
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
            color="fg.muted"
          >
            Ainesosat:
          </Text>
          <IngredientBulletList
            ingredients={component.ingredients}
            scaleFactor={scaleFactor}
            checkedIndices={checkedIndices}
            onToggle={onToggleIngredient}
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
  checkedSteps: ReadonlySet<number>;
  onToggleCollapse: () => void;
  onToggleStep: (localIndex: number) => void;
}

function ComponentStepsPanel({
  component,
  componentIndex,
  isCollapsed,
  checkedSteps,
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
        <VStack align="start" gap={{ base: 3, md: 2 }}>
          {component.steps.map((step, stepIndex) => (
            <ViewerStepRow
              key={`${component.name}-${stepIndex}-${step}`}
              index={stepIndex}
              body={step}
              isCompleted={checkedSteps.has(stepIndex)}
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
  const [state, dispatch] = useReducer(
    viewerReducer,
    recipe,
    buildInitialState
  );
  const ingredientsId = useId();
  const instructionsId = useId();
  const sectionSeparatorColor = useColorModeValue('gray.200', 'gray.700');
  const hasComponents = Boolean(
    recipe.components && recipe.components.length > 0
  );

  const { displayServings, scaleFactor, decrease, increase } =
    useServingsScaling(recipe.servings);
  const [isShoppingListOpen, setIsShoppingListOpen] = useState(false);
  const shoppingListGroups = getShoppingListGroups(recipe, scaleFactor);

  // Persist whenever a check toggles. This only writes; it never feeds the
  // read result back into state, so it cannot loop.
  useEffect(() => {
    writeViewerChecks(recipe.id, {
      ingredients: [...state.checkedIngredients],
      steps: [...state.checkedSteps],
    });
  }, [recipe.id, state.checkedIngredients, state.checkedSteps]);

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
          onAddToShoppingList={
            shoppingListGroups.length > 0
              ? () => setIsShoppingListOpen(true)
              : undefined
          }
        />

        <ShoppingListDialog
          open={isShoppingListOpen}
          onClose={() => setIsShoppingListOpen(false)}
          groups={shoppingListGroups}
          checkedIngredients={state.checkedIngredients}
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
                  checkedIndices={
                    new Set(
                      component.ingredients.flatMap((_, localIndex) =>
                        state.checkedIngredients.has(
                          getIngredientIndex(recipe, componentIndex, localIndex)
                        )
                          ? [localIndex]
                          : []
                      )
                    )
                  }
                  onToggleCollapse={() =>
                    dispatch({
                      type: 'toggleComponentCollapse',
                      componentKey: key,
                    })
                  }
                  onToggleIngredient={localIndex =>
                    dispatch({
                      type: 'toggleIngredient',
                      index: getIngredientIndex(
                        recipe,
                        componentIndex,
                        localIndex
                      ),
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
                    _expanded={{
                      bg: 'transparent',
                      _hover: { bg: 'bg.muted' },
                    }}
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
                checkedIndices={state.checkedIngredients}
                onToggle={index =>
                  dispatch({ type: 'toggleIngredient', index })
                }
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
                  checkedSteps={
                    new Set(
                      component.steps.flatMap((_, localIndex) =>
                        state.checkedSteps.has(
                          getStepIndex(recipe, componentIndex, localIndex)
                        )
                          ? [localIndex]
                          : []
                      )
                    )
                  }
                  onToggleCollapse={() =>
                    dispatch({
                      type: 'toggleComponentCollapse',
                      componentKey: key,
                    })
                  }
                  onToggleStep={localIndex =>
                    dispatch({
                      type: 'toggleStep',
                      index: getStepIndex(recipe, componentIndex, localIndex),
                      componentKey: key,
                      componentStepIndices: component.steps.map(
                        (_, stepIndex) =>
                          getStepIndex(recipe, componentIndex, stepIndex)
                      ),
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
                    _expanded={{
                      bg: 'transparent',
                      _hover: { bg: 'bg.muted' },
                    }}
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
              <VStack align="start" gap={{ base: 3, md: 1 }}>
                {recipe.steps.map((step, index) => (
                  <ViewerStepRow
                    key={step}
                    index={index}
                    body={step}
                    isCompleted={state.checkedSteps.has(index)}
                    onToggleComplete={() =>
                      dispatch({ type: 'toggleStep', index })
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
