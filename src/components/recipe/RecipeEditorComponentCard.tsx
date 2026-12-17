'use client';

import {
  Box,
  Button,
  Flex,
  HStack,
  IconButton,
  Input,
  Text,
  Textarea,
  VStack,
} from '@chakra-ui/react';
import { Plus, X } from 'lucide-react';
import { Field } from '@/components/ui/field';
import { useColorModeValue } from '@/components/ui/color-mode';
import type { EditorComponent } from '@/components/recipe/recipeEditorState';
import { useEditorRowColors } from '@/components/recipe/recipeEditorLayout';

type RecipeEditorComponentCardProps = {
  component: EditorComponent;
  componentIndex: number;
  canRemove: boolean;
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

export function RecipeEditorComponentCard({
  component,
  componentIndex,
  canRemove,
  onRemoveComponent,
  onUpdateComponentName,
  onAddListItem,
  onRemoveListItem,
  onUpdateListItem,
}: RecipeEditorComponentCardProps) {
  const row = useEditorRowColors();
  const numberBg = useColorModeValue('orange.100', 'orange.900');
  const numberColor = useColorModeValue('orange.700', 'orange.300');
  return (
    <Box
      p={{ base: 3, md: 5 }}
      bg="gradient-to-r"
      gradientFrom="orange.50"
      gradientTo="gray.50"
      _dark={{
        bgGradient: 'none',
        bg: 'bg.panel',
        borderColor: 'orange.800',
      }}
      borderRadius="xl"
      borderWidth={{ base: 1, md: 2 }}
      borderColor="orange.200"
      position="relative"
      w="full"
      minW={0}
      overflow="hidden"
    >
      <VStack gap={{ base: 4, md: 5 }} align="stretch" w="full">
        <Flex
          direction={{ base: 'column', md: 'row' }}
          gap={3}
          align={{ base: 'stretch', md: 'flex-start' }}
          justify="space-between"
          w="full"
          minW={0}
        >
          <Box flex={1} minW={0} w="full">
            <Field label="Komponentin nimi">
              <HStack gap={2} w="full" minW={0} align="center">
                <Box
                  minW={8}
                  h={8}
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
                <Box flex={1} minW={0}>
                  <Input
                    value={component.name}
                    onChange={e =>
                      onUpdateComponentName(component.id, e.target.value)
                    }
                    placeholder="Esim. Kakku, Toffeetäyte, Kuorrute"
                    size={{ base: 'md', md: 'lg' }}
                    w="full"
                    minW={0}
                    bg={row.inputBg}
                    borderColor="orange.300"
                    _focus={{
                      borderColor: 'orange.400',
                      boxShadow: '0 0 0 1px orange.400',
                    }}
                  />
                </Box>
              </HStack>
            </Field>
          </Box>
          {canRemove && (
            <IconButton
              onClick={() => onRemoveComponent(component.id)}
              variant="ghost"
              colorPalette="red"
              aria-label="Poista komponentti"
              size={{ base: 'md', md: 'lg' }}
              alignSelf={{ base: 'flex-end', md: 'flex-start' }}
              flexShrink={0}
              mt={{ base: 0, md: '1.75rem' }}
            >
              <X size={18} />
            </IconButton>
          )}
        </Flex>

        <ComponentListEditor
          title="Ainesosat"
          items={component.ingredients}
          componentId={component.id}
          list="ingredients"
          onAddListItem={onAddListItem}
          onRemoveListItem={onRemoveListItem}
          onUpdateListItem={onUpdateListItem}
        />

        <ComponentListEditor
          title="Valmistusohjeet"
          items={component.steps}
          componentId={component.id}
          list="steps"
          onAddListItem={onAddListItem}
          onRemoveListItem={onRemoveListItem}
          onUpdateListItem={onUpdateListItem}
          multiline
        />
      </VStack>
    </Box>
  );
}

type ComponentListEditorProps = {
  title: string;
  items: EditorComponent['ingredients'];
  componentId: string;
  list: 'ingredients' | 'steps';
  multiline?: boolean;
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

function ComponentListEditor({
  title,
  items,
  componentId,
  list,
  multiline = false,
  onAddListItem,
  onRemoveListItem,
  onUpdateListItem,
}: ComponentListEditorProps) {
  const row = useEditorRowColors();
  const numberBg = useColorModeValue('orange.100', 'orange.900');
  const numberColor = useColorModeValue('orange.700', 'orange.300');
  return (
    <Box w="full" minW={0}>
      <Flex
        direction={{ base: 'column', sm: 'row' }}
        align={{ base: 'stretch', sm: 'center' }}
        justify="space-between"
        gap={2}
        mb={3}
        w="full"
      >
        <Text fontSize="md" fontWeight="semibold" color="fg.muted">
          {title}
        </Text>
        <Button
          size="sm"
          onClick={() => onAddListItem(componentId, list)}
          variant="outline"
          colorPalette="orange"
          w={{ base: 'full', sm: 'auto' }}
          minH="44px"
          flexShrink={0}
          aria-label={
            list === 'steps' ? 'Lisää valmistusvaihe' : 'Lisää ainesosa'
          }
        >
          <Plus size={14} aria-hidden />
          Lisää
        </Button>
      </Flex>
      <VStack gap={multiline ? 3 : 2} align="stretch" w="full">
        {items.map((item, itemIndex) =>
          multiline ? (
            <Box
              key={item.id}
              p={{ base: 3, md: 3 }}
              bg={row.inputBg}
              borderRadius="lg"
              borderWidth={1}
              borderColor={row.rowBorder}
              w="full"
              minW={0}
            >
              <VStack gap={2} align="stretch" w="full">
                <HStack gap={2} align="center" w="full" minW={0}>
                  <Box
                    minW={7}
                    h={7}
                    bg={numberBg}
                    color={numberColor}
                    borderRadius="full"
                    display="flex"
                    alignItems="center"
                    justifyContent="center"
                    fontSize="xs"
                    fontWeight="bold"
                    flexShrink={0}
                  >
                    {itemIndex + 1}
                  </Box>
                  <Text
                    fontSize="sm"
                    fontWeight="semibold"
                    color="fg.muted"
                    flex={1}
                    minW={0}
                  >
                    Vaihe {itemIndex + 1}
                  </Text>
                  {items.length > 1 && (
                    <IconButton
                      onClick={() =>
                        onRemoveListItem(componentId, list, item.id)
                      }
                      variant="ghost"
                      colorPalette="red"
                      aria-label="Poista vaihe"
                      size="md"
                      flexShrink={0}
                    >
                      <X size={14} />
                    </IconButton>
                  )}
                </HStack>
                <Textarea
                  value={item.value}
                  onChange={e =>
                    onUpdateListItem(componentId, list, item.id, e.target.value)
                  }
                  placeholder="Kuvaile tarkasti mitä tässä vaiheessa tehdään..."
                  minH={{ base: '100px', md: '80px' }}
                  resize="vertical"
                  w="full"
                  maxW="100%"
                  minW={0}
                  bg={row.inputBg}
                  borderColor={row.inputBorder}
                  fontSize={{ base: 'md', sm: 'sm' }}
                  wordBreak="break-word"
                  _focus={{
                    borderColor: 'orange.400',
                    boxShadow: '0 0 0 1px orange.400',
                  }}
                />
              </VStack>
            </Box>
          ) : (
            <HStack key={item.id} gap={2} align="center" w="full" minW={0}>
              <Box
                minW={7}
                h={7}
                bg={numberBg}
                color={numberColor}
                borderRadius="full"
                display="flex"
                alignItems="center"
                justifyContent="center"
                fontSize="xs"
                fontWeight="semibold"
                flexShrink={0}
              >
                {itemIndex + 1}
              </Box>
              <Box flex={1} minW={0}>
                <Input
                  value={item.value}
                  onChange={e =>
                    onUpdateListItem(componentId, list, item.id, e.target.value)
                  }
                  placeholder="Esim. 2 dl vehnäjauhoja"
                  size={{ base: 'md', md: 'md' }}
                  w="full"
                  minW={0}
                  bg={row.inputBg}
                  borderColor={row.inputBorder}
                  _focus={{
                    borderColor: 'orange.400',
                    boxShadow: '0 0 0 1px orange.400',
                  }}
                />
              </Box>
              {items.length > 1 && (
                <IconButton
                  onClick={() => onRemoveListItem(componentId, list, item.id)}
                  variant="ghost"
                  colorPalette="red"
                  aria-label="Poista ainesosa"
                  size="md"
                  flexShrink={0}
                >
                  <X size={14} />
                </IconButton>
              )}
            </HStack>
          )
        )}
      </VStack>
    </Box>
  );
}
