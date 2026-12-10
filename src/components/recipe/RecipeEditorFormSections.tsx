'use client';

import {
  Badge,
  Button,
  Card,
  HStack,
  Text,
  Textarea,
  VStack,
} from '@chakra-ui/react';
import { Layers } from 'lucide-react';
import { Field } from '@/components/ui/field';
import { getSectionColor } from '@/lib/categoryColors';
import {
  sectionCardProps,
  useEditorRowColors,
  useSectionCardProps,
} from '@/components/recipe/recipeEditorLayout';

type RecipeEditorTypeToggleProps = {
  isMultiComponent: boolean;
  componentsError?: string;
  onToggle: () => void;
};

export function RecipeEditorTypeToggle({
  isMultiComponent,
  componentsError,
  onToggle,
}: RecipeEditorTypeToggleProps) {
  const simpleLabel = 'Perinteinen resepti: yksi ainesosalista ja ohjeet';
  const cardProps = useSectionCardProps();

  return (
    <Card.Root
      {...cardProps}
      bg="gradient-to-r"
      gradientFrom="orange.50"
      gradientTo="gray.50"
      _dark={{
        bgGradient: 'none',
        bg: 'bg.panel',
      }}
    >
      <Card.Header pb={4}>
        <HStack gap={2} align="center">
          <Badge colorPalette="orange" variant="subtle" px={3} py={1}>
            <Layers size={14} />
            Reseptin tyyppi
          </Badge>
        </HStack>
      </Card.Header>
      <Card.Body pt={0}>
        <VStack gap={4} align="stretch">
          <Text fontSize="sm" color="gray.600" fontStyle="italic">
            Onko reseptissä useita komponentteja? (esim. kakku + kuorrute,
            taikina + täyte)
          </Text>
          <VStack
            gap={3}
            align="stretch"
            display={{ base: 'flex', md: 'none' }}
          >
            <Button
              onClick={onToggle}
              variant={isMultiComponent ? 'solid' : 'outline'}
              colorPalette="orange"
              size="sm"
              w="full"
            >
              <Layers size={16} />
              {isMultiComponent
                ? 'Useita komponentteja'
                : 'Yksinkertainen resepti'}
            </Button>
            <Text fontSize="sm" color="gray.600" textAlign="center">
              {isMultiComponent ? (
                <>
                  Jaa resepti komponentteihin (esim. &quot;Kakku&quot; ja
                  &quot;Toffeetäyte&quot;)
                </>
              ) : (
                simpleLabel
              )}
            </Text>
          </VStack>
          <HStack gap={4} align="center" display={{ base: 'none', md: 'flex' }}>
            <Button
              onClick={onToggle}
              variant={isMultiComponent ? 'solid' : 'outline'}
              colorPalette="orange"
              size="sm"
              flexShrink={0}
            >
              <Layers size={16} />
              {isMultiComponent
                ? 'Useita komponentteja'
                : 'Yksinkertainen resepti'}
            </Button>
            <Text fontSize="sm" color="gray.600">
              {isMultiComponent ? (
                <>
                  Jaa resepti komponentteihin (esim. &quot;Kakku&quot; ja
                  &quot;Toffeetäyte&quot;)
                </>
              ) : (
                simpleLabel
              )}
            </Text>
          </HStack>
          {componentsError && (
            <Text fontSize="sm" color="red.500" fontWeight="medium">
              {componentsError}
            </Text>
          )}
        </VStack>
      </Card.Body>
    </Card.Root>
  );
}

type RecipeEditorNotesSectionProps = {
  notes: string;
  onNotesChange: (value: string) => void;
};

export function RecipeEditorNotesSection({
  notes,
  onNotesChange,
}: RecipeEditorNotesSectionProps) {
  const cardProps = useSectionCardProps();
  const row = useEditorRowColors();
  return (
    <Card.Root {...cardProps}>
      <Card.Header pb={4}>
        <HStack gap={2} align="center">
          <Badge
            colorPalette={getSectionColor('notes')}
            variant="subtle"
            px={3}
            py={1}
          >
            Lisätietoja
          </Badge>
        </HStack>
      </Card.Header>
      <Card.Body pt={0}>
        <VStack gap={4} align="stretch">
          <Field
            label="Lisätiedot"
            optionalText=" (valinnainen)"
            helperText="Vinkkejä, muunnoksia tai muita hyödyllisiä huomioita reseptistä"
          >
            <Textarea
              value={notes}
              onChange={e => onNotesChange(e.target.value)}
              placeholder="Esim. Voit korvata sokerin hunajalla tai lisätä marjoja makuun..."
              minH="120px"
              resize="vertical"
              size="lg"
              bg={row.inputBg}
              borderColor={row.inputBorder}
              _focus={{
                borderColor: 'orange.400',
                boxShadow: '0 0 0 1px orange.400',
              }}
            />
          </Field>
        </VStack>
      </Card.Body>
    </Card.Root>
  );
}
