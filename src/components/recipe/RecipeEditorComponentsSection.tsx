'use client';

import {
  Badge,
  Button,
  Card,
  Flex,
  HStack,
  Text,
  VStack,
} from '@chakra-ui/react';
import { Layers, Plus } from 'lucide-react';
import type { EditorComponent } from '@/components/recipe/recipeEditorState';
import { useSectionCardProps } from '@/components/recipe/recipeEditorLayout';
import { RecipeEditorComponentCard } from '@/components/recipe/RecipeEditorComponentCard';

type RecipeEditorComponentsSectionProps = {
  components: EditorComponent[];
  onAddComponent: () => void;
  onRemoveComponent: (id: string) => void;
  onUpdateComponentName: (id: string, value: string) => void;
  onAddListItem: (componentId: string, list: 'ingredients' | 'steps') => void;
  onRemoveListItem: (
    componentId: string,
    list: 'ingredients' | 'steps',
    itemId: string
  ) => void;
  onUpdateListItem: (
    componentId: string,
    list: 'ingredients' | 'steps',
    itemId: string,
    value: string
  ) => void;
};

export function RecipeEditorComponentsSection({
  components,
  onAddComponent,
  onRemoveComponent,
  onUpdateComponentName,
  onAddListItem,
  onRemoveListItem,
  onUpdateListItem,
}: RecipeEditorComponentsSectionProps) {
  const cardProps = useSectionCardProps();
  return (
    <Card.Root {...cardProps} overflow="hidden">
      <Card.Header pb={4}>
        <Flex
          direction={{ base: 'column', sm: 'row' }}
          align={{ base: 'stretch', sm: 'center' }}
          justify="space-between"
          gap={3}
          w="full"
        >
          <Badge
            colorPalette="orange"
            variant="subtle"
            px={3}
            py={1}
            alignSelf={{ base: 'flex-start', sm: 'center' }}
            flexShrink={0}
          >
            <HStack gap={1}>
              <Layers size={14} />
              <Text as="span">Reseptin komponentit</Text>
            </HStack>
          </Badge>
          <Button
            size="sm"
            onClick={onAddComponent}
            variant="outline"
            colorPalette="orange"
            boxShadow="sm"
            w={{ base: 'full', sm: 'auto' }}
            flexShrink={0}
          >
            <Plus size={16} />
            Lisää komponentti
          </Button>
        </Flex>
      </Card.Header>
      <Card.Body pt={0} overflow="hidden">
        <VStack gap={{ base: 4, md: 6 }} align="stretch" w="full">
          {components.length === 0 && (
            <Text fontSize="sm" color="fg.subtle" fontStyle="italic">
              Lisää ensimmäinen komponentti (esim. &quot;Kakku&quot;,
              &quot;Toffeetäyte&quot;)
            </Text>
          )}
          {components.map((component, componentIndex) => (
            <RecipeEditorComponentCard
              key={component.id}
              component={component}
              componentIndex={componentIndex}
              canRemove={components.length > 1}
              onRemoveComponent={onRemoveComponent}
              onUpdateComponentName={onUpdateComponentName}
              onAddListItem={onAddListItem}
              onRemoveListItem={onRemoveListItem}
              onUpdateListItem={onUpdateListItem}
            />
          ))}
        </VStack>
      </Card.Body>
    </Card.Root>
  );
}
