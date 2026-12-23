'use client';

import {
  Badge,
  Box,
  Button,
  Card,
  Grid,
  GridItem,
  HStack,
  IconButton,
  Input,
  Text,
} from '@chakra-ui/react';
import { ArrowLeft, Save } from 'lucide-react';
import { Field } from '@/components/ui/field';
import { getSectionColor } from '@/lib/categoryColors';
import { RECIPE_CATEGORIES } from '@/lib/recipeCategories';
import { useColorModeValue } from '@/components/ui/color-mode';
import {
  blurCategorySelect,
  categorySelectStyle,
  focusCategorySelect,
  type RecipeEditorErrors,
} from '@/components/recipe/recipeEditorState';
import { useSectionCardProps } from '@/components/recipe/recipeEditorLayout';
import type { Recipe } from '@/types';

type RecipeEditorHeaderProps = {
  recipe?: Recipe | null;
  loading: boolean;
  onCancel?: () => void;
  onSave: () => void;
};

export function RecipeEditorHeader({
  recipe,
  loading,
  onCancel,
  onSave,
}: RecipeEditorHeaderProps) {
  return (
    <Card.Root
      bg="gradient-to-r"
      gradientFrom="orange.50"
      gradientTo="red.50"
      borderWidth={1}
      borderColor="orange.200"
      _dark={{
        bgGradient: 'none',
        bg: 'bg.panel',
        borderColor: 'orange.800',
      }}
    >
      <Card.Body p={{ base: 4, md: 6 }}>
        <HStack justify="space-between" align="center" wrap="wrap" gap={2}>
          <HStack gap={{ base: 2, md: 4 }} align="center" minW="fit-content">
            <IconButton
              onClick={onCancel}
              variant="ghost"
              aria-label="Takaisin resepteihin"
              minW="44px"
              minH="44px"
              size={{ base: 'md', md: 'lg' }}
              colorPalette="orange"
            >
              <ArrowLeft size={20} />
            </IconButton>
            <Box>
              <Text
                as="h1"
                fontSize={{ base: 'xl', md: '3xl' }}
                fontWeight="bold"
                color="fg"
                lineHeight="shorter"
              >
                {recipe ? 'Muokkaa reseptiä' : 'Uusi resepti'}
              </Text>
              <Text
                fontSize={{ base: 'sm', md: 'md' }}
                color="fg.muted"
                mt={1}
                display={{ base: 'none', sm: 'block' }}
              >
                {recipe
                  ? 'Päivitä reseptin tiedot'
                  : 'Luo uusi herkullinen resepti'}
              </Text>
            </Box>
          </HStack>
          <Button
            onClick={onSave}
            loading={loading}
            loadingText="Tallennetaan..."
            colorPalette="orange"
            size={{ base: 'md', md: 'lg' }}
            px={{ base: 4, md: 8 }}
            boxShadow="lg"
            flexShrink={0}
            w={{ base: 'full', sm: 'auto' }}
          >
            <Save size={20} />
            Tallenna
          </Button>
        </HStack>
      </Card.Body>
    </Card.Root>
  );
}

function parseOptionalCount(value: string): number | '' {
  if (value === '') return '';
  const n = Number.parseInt(value, 10);
  return Number.isFinite(n) && n >= 1 ? n : '';
}

type RecipeEditorBasicInfoSectionProps = {
  name: string;
  category: string;
  servings: number | '';
  prepMinutes: number | '';
  cookMinutes: number | '';
  errors: RecipeEditorErrors;
  onNameChange: (value: string) => void;
  onCategoryChange: (value: string) => void;
  onServingsChange: (value: number | '') => void;
  onPrepMinutesChange: (value: number | '') => void;
  onCookMinutesChange: (value: number | '') => void;
  onClearNameError: () => void;
  onClearCategoryError: () => void;
};

export function RecipeEditorBasicInfoSection({
  name,
  category,
  servings,
  prepMinutes,
  cookMinutes,
  errors,
  onNameChange,
  onCategoryChange,
  onServingsChange,
  onPrepMinutesChange,
  onCookMinutesChange,
  onClearNameError,
  onClearCategoryError,
}: RecipeEditorBasicInfoSectionProps) {
  const cardProps = useSectionCardProps();
  const isDark = useColorModeValue(false, true);
  return (
    <Card.Root {...cardProps}>
      <Card.Header pb={4}>
        <HStack gap={2} align="center">
          <Badge
            colorPalette={getSectionColor('basic')}
            variant="subtle"
            px={3}
            py={1}
          >
            Perustiedot
          </Badge>
        </HStack>
      </Card.Header>
      <Card.Body pt={0}>
        <Grid
          templateColumns={{ base: '1fr', md: '2fr 1fr' }}
          gap={{ base: 4, md: 6 }}
        >
          <GridItem colSpan={{ base: 1, md: 1 }}>
            <Field label="Reseptin nimi" required errorText={errors.name}>
              <Input
                value={name}
                onChange={e => {
                  onNameChange(e.target.value);
                  if (errors.name) {
                    onClearNameError();
                  }
                }}
                placeholder="Esim. Mummin pannukakut"
                size={{ base: 'md', md: 'lg' }}
                borderColor={isDark ? 'gray.600' : 'gray.300'}
                _focus={{
                  borderColor: 'orange.400',
                  boxShadow: '0 0 0 1px orange.400',
                }}
              />
            </Field>
          </GridItem>
          <GridItem colSpan={{ base: 1, md: 1 }} w="full">
            <Field label="Annokset" optionalText=" (valinnainen)">
              <Input
                type="number"
                min={1}
                value={servings}
                onChange={e => {
                  onServingsChange(parseOptionalCount(e.target.value));
                }}
                placeholder="Esim. 4"
                size={{ base: 'md', md: 'lg' }}
                borderColor={isDark ? 'gray.600' : 'gray.300'}
                _focus={{
                  borderColor: 'orange.400',
                  boxShadow: '0 0 0 1px orange.400',
                }}
              />
            </Field>
          </GridItem>
          <GridItem colSpan={{ base: 1, md: 1 }} w="full">
            <Field label="Valmistusaika (min)" optionalText=" (valinnainen)">
              <Input
                type="number"
                min={1}
                value={prepMinutes}
                onChange={e => {
                  onPrepMinutesChange(parseOptionalCount(e.target.value));
                }}
                placeholder="Esim. 20"
                size={{ base: 'md', md: 'lg' }}
                borderColor={isDark ? 'gray.600' : 'gray.300'}
                _focus={{
                  borderColor: 'orange.400',
                  boxShadow: '0 0 0 1px orange.400',
                }}
              />
            </Field>
          </GridItem>
          <GridItem colSpan={{ base: 1, md: 1 }} w="full">
            <Field label="Kypsennysaika (min)" optionalText=" (valinnainen)">
              <Input
                type="number"
                min={1}
                value={cookMinutes}
                onChange={e => {
                  onCookMinutesChange(parseOptionalCount(e.target.value));
                }}
                placeholder="Esim. 35"
                size={{ base: 'md', md: 'lg' }}
                borderColor={isDark ? 'gray.600' : 'gray.300'}
                _focus={{
                  borderColor: 'orange.400',
                  boxShadow: '0 0 0 1px orange.400',
                }}
              />
            </Field>
          </GridItem>
          <GridItem colSpan={{ base: 1, md: 1 }} w="full">
            <Field label="Kategoria" required errorText={errors.category}>
              <Box w="full">
                <select
                  aria-label="Kategoria"
                  aria-required="true"
                  aria-invalid={errors.category ? true : undefined}
                  value={category}
                  onChange={e => {
                    onCategoryChange(e.target.value);
                    if (errors.category) {
                      onClearCategoryError();
                    }
                  }}
                  style={categorySelectStyle(isDark)}
                  onFocus={e => focusCategorySelect(e.currentTarget)}
                  onBlur={e => blurCategorySelect(e.currentTarget, isDark)}
                >
                  <option value="">Valitse kategoria</option>
                  {RECIPE_CATEGORIES.map(cat => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </Box>
            </Field>
          </GridItem>
        </Grid>
      </Card.Body>
    </Card.Root>
  );
}
