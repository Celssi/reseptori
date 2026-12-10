'use client';

import {
  Badge,
  Box,
  Button,
  Card,
  Flex,
  HStack,
  IconButton,
  Input,
  Text,
  VStack,
} from '@chakra-ui/react';
import { Plus, X } from 'lucide-react';
import { getSectionColor } from '@/lib/categoryColors';
import { useColorModeValue } from '@/components/ui/color-mode';
import type { EditorListItem } from '@/components/recipe/recipeEditorState';
import {
  sectionCardProps,
  useEditorRowColors,
  useSectionCardProps,
} from '@/components/recipe/recipeEditorLayout';

type RecipeEditorIngredientsSectionProps = {
  ingredients: EditorListItem[];
  ingredientsError?: string;
  onAdd: () => void;
  onRemove: (id: string) => void;
  onUpdate: (id: string, value: string) => void;
  onClearError: () => void;
};

export function RecipeEditorIngredientsSection({
  ingredients,
  ingredientsError,
  onAdd,
  onRemove,
  onUpdate,
  onClearError,
}: RecipeEditorIngredientsSectionProps) {
  const cardProps = useSectionCardProps();
  const row = useEditorRowColors();
  const numberBg = useColorModeValue('green.100', 'green.900');
  const numberColor = useColorModeValue('green.700', 'green.300');
  return (
    <Card.Root {...cardProps}>
      <Card.Header pb={4}>
        <Flex
          direction={{ base: 'column', sm: 'row' }}
          align={{ base: 'stretch', sm: 'center' }}
          justify="space-between"
          gap={3}
          w="full"
        >
          <HStack gap={2} align="center" flexWrap="wrap" minW={0}>
            <Badge
              colorPalette={getSectionColor('ingredients')}
              variant="subtle"
              px={3}
              py={1}
            >
              Ainesosat
            </Badge>
            {ingredientsError && (
              <Text fontSize="sm" color="red.500" fontWeight="medium">
                {ingredientsError}
              </Text>
            )}
          </HStack>
          <Button
            size="sm"
            onClick={onAdd}
            variant="outline"
            colorPalette="orange"
            boxShadow="sm"
            flexShrink={0}
            w={{ base: 'full', sm: 'auto' }}
          >
            <Plus size={16} />
            Lisää ainesosa
          </Button>
        </Flex>
      </Card.Header>
      <Card.Body pt={0}>
        <VStack gap={4} align="stretch">
          <Text fontSize="sm" color="gray.600" fontStyle="italic">
            Lisää kaikki tarvittavat ainesosat määrineen
          </Text>
          <VStack gap={3} align="stretch">
            {ingredients.map((ingredient, index) => (
              <HStack
                key={ingredient.id}
                gap={2}
                p={{ base: 2, md: 3 }}
                bg={row.rowBg}
                borderRadius="lg"
                borderWidth={1}
                borderColor={row.rowBorder}
                align="center"
                w="full"
                minW={0}
              >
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
                  fontWeight="semibold"
                  flexShrink={0}
                >
                  {index + 1}
                </Box>
                <Box flex={1} minW={0}>
                  <Input
                    value={ingredient.value}
                    onChange={e => {
                      onUpdate(ingredient.id, e.target.value);
                      if (ingredientsError) {
                        onClearError();
                      }
                    }}
                    placeholder="Esim. 2 dl vehnäjauhoja"
                    size={{ base: 'md', md: 'lg' }}
                    w="full"
                    minW={0}
                    bg={row.inputBg}
                    borderColor={row.inputBorder}
                    _focus={{
                      borderColor: 'green.400',
                      boxShadow: '0 0 0 1px green.400',
                    }}
                  />
                </Box>
                {ingredients.length > 1 && (
                  <IconButton
                    onClick={() => onRemove(ingredient.id)}
                    variant="ghost"
                    colorPalette="red"
                    aria-label="Poista ainesosa"
                    size={{ base: 'md', md: 'lg' }}
                    flexShrink={0}
                  >
                    <X size={18} />
                  </IconButton>
                )}
              </HStack>
            ))}
          </VStack>
        </VStack>
      </Card.Body>
    </Card.Root>
  );
}
