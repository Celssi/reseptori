'use client';

import { Box, Button, Container, VStack } from '@chakra-ui/react';
import { Save } from 'lucide-react';
import { Recipe } from '@/types';
import { useColorModeValue } from '@/components/ui/color-mode';
import {
  RecipeEditorBasicInfoSection,
  RecipeEditorHeader,
} from '@/components/recipe/RecipeEditorBasicSections';
import { RecipeEditorComponentsSection } from '@/components/recipe/RecipeEditorComponentsSection';
import {
  RecipeEditorNotesSection,
  RecipeEditorTypeToggle,
} from '@/components/recipe/RecipeEditorFormSections';
import { RecipeEditorIngredientsSection } from '@/components/recipe/RecipeEditorIngredientsSection';
import { RecipeEditorScrapeSection } from '@/components/recipe/RecipeEditorScrapeSection';
import { RecipeEditorStepsSection } from '@/components/recipe/RecipeEditorStepsSection';
import { useRecipeEditor } from '@/components/recipe/useRecipeEditor';

interface RecipeEditorProps {
  recipe?: Recipe | null;
  onSave?: (recipe: Recipe) => void;
  onCancel?: () => void;
}

export default function RecipeEditor({
  recipe,
  onSave,
  onCancel,
}: RecipeEditorProps) {
  const {
    state,
    patch,
    clearFieldError,
    addIngredient,
    removeIngredient,
    updateIngredient,
    addStep,
    removeStep,
    updateStep,
    addComponent,
    removeComponent,
    updateComponentName,
    addComponentListItem,
    removeComponentListItem,
    updateComponentListItem,
    toggleMultiComponent,
    handleScrapeRecipe,
    handleSave,
  } = useRecipeEditor(recipe, onSave);

  const {
    name,
    category,
    ingredients,
    steps,
    components,
    isMultiComponent,
    notes,
    servings,
    prepMinutes,
    cookMinutes,
    loading,
    scrapingUrl,
    scrapingLoading,
    showManualImport,
    errors,
  } = state;

  const stickyBarBg = useColorModeValue(
    'rgba(255,255,255,0.92)',
    'rgba(26,32,44,0.92)'
  );
  const stickyBarBorder = useColorModeValue('gray.200', 'gray.600');

  return (
    <Container
      maxW="5xl"
      py={{ base: 4, md: 8 }}
      px={{ base: 3, md: 6 }}
      pb={{ base: 24, md: 8 }}
    >
      <VStack gap={{ base: 4, md: 8 }} align="stretch">
        <RecipeEditorHeader
          recipe={recipe}
          loading={loading}
          onCancel={onCancel}
          onSave={handleSave}
        />

        <RecipeEditorScrapeSection
          recipe={recipe}
          scrapingUrl={scrapingUrl}
          scrapingLoading={scrapingLoading}
          showManualImport={showManualImport}
          onScrapingUrlChange={url => patch({ scrapingUrl: url })}
          onScrape={handleScrapeRecipe}
          onDismissManualImport={() => patch({ showManualImport: false })}
        />

        <RecipeEditorBasicInfoSection
          name={name}
          category={category}
          servings={servings}
          prepMinutes={prepMinutes}
          cookMinutes={cookMinutes}
          errors={errors}
          onNameChange={value => patch({ name: value })}
          onCategoryChange={value => patch({ category: value })}
          onServingsChange={value => patch({ servings: value })}
          onPrepMinutesChange={value => patch({ prepMinutes: value })}
          onCookMinutesChange={value => patch({ cookMinutes: value })}
          onClearNameError={() => clearFieldError('name')}
          onClearCategoryError={() => clearFieldError('category')}
        />

        <RecipeEditorTypeToggle
          isMultiComponent={isMultiComponent}
          componentsError={errors.components}
          onToggle={toggleMultiComponent}
        />

        {!isMultiComponent && (
          <>
            <RecipeEditorIngredientsSection
              ingredients={ingredients}
              ingredientsError={errors.ingredients}
              onAdd={addIngredient}
              onRemove={removeIngredient}
              onUpdate={updateIngredient}
              onClearError={() => clearFieldError('ingredients')}
            />
            <RecipeEditorStepsSection
              steps={steps}
              stepsError={errors.steps}
              onAdd={addStep}
              onRemove={removeStep}
              onUpdate={updateStep}
              onClearError={() => clearFieldError('steps')}
            />
          </>
        )}

        {isMultiComponent && (
          <RecipeEditorComponentsSection
            components={components}
            onAddComponent={addComponent}
            onRemoveComponent={removeComponent}
            onUpdateComponentName={updateComponentName}
            onAddListItem={addComponentListItem}
            onRemoveListItem={removeComponentListItem}
            onUpdateListItem={updateComponentListItem}
          />
        )}

        <RecipeEditorNotesSection
          notes={notes}
          onNotesChange={value => patch({ notes: value })}
        />

        <Box h={4} />
      </VStack>

      <Box
        display={{ base: 'block', md: 'none' }}
        position="fixed"
        bottom={0}
        left={0}
        right={0}
        zIndex={50}
        px={4}
        py={3}
        pb="calc(0.75rem + env(safe-area-inset-bottom, 0px))"
        bg={stickyBarBg}
        backdropFilter="blur(10px)"
        borderTopWidth="1px"
        borderColor={stickyBarBorder}
      >
        <Button
          onClick={handleSave}
          loading={loading}
          loadingText="Tallennetaan..."
          colorPalette="orange"
          size="lg"
          w="full"
          boxShadow="md"
        >
          <Save size={20} />
          Tallenna
        </Button>
      </Box>
    </Container>
  );
}
