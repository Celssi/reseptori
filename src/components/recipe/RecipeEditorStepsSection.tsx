'use client';

import {
  Badge,
  Box,
  Button,
  Card,
  Flex,
  HStack,
  IconButton,
  Text,
  Textarea,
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

type RecipeEditorStepsSectionProps = {
  steps: EditorListItem[];
  stepsError?: string;
  onAdd: () => void;
  onRemove: (id: string) => void;
  onUpdate: (id: string, value: string) => void;
  onClearError: () => void;
};

export function RecipeEditorStepsSection({
  steps,
  stepsError,
  onAdd,
  onRemove,
  onUpdate,
  onClearError,
}: RecipeEditorStepsSectionProps) {
  const cardProps = useSectionCardProps();
  const row = useEditorRowColors();
  const numberBg = useColorModeValue('blue.100', 'blue.900');
  const numberColor = useColorModeValue('blue.700', 'blue.300');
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
              colorPalette={getSectionColor('steps')}
              variant="subtle"
              px={3}
              py={1}
            >
              Valmistusohjeet
            </Badge>
            {stepsError && (
              <Text fontSize="sm" color="red.500" fontWeight="medium">
                {stepsError}
              </Text>
            )}
          </HStack>
          <Button
            size="sm"
            minH="44px"
            aria-label="Lisää valmistusvaihe"
            onClick={onAdd}
            variant="outline"
            colorPalette="orange"
            boxShadow="sm"
            flexShrink={0}
            w={{ base: 'full', sm: 'auto' }}
          >
            <Plus size={16} aria-hidden />
            <Text as="span" display={{ base: 'none', sm: 'inline' }}>
              Lisää vaihe
            </Text>
            <Text as="span" display={{ base: 'inline', sm: 'none' }}>
              Lisää
            </Text>
          </Button>
        </Flex>
      </Card.Header>
      <Card.Body pt={0}>
        <VStack gap={4} align="stretch">
          <Text fontSize="sm" color="gray.600" fontStyle="italic">
            Kirjoita selkeät vaiheittaiset ohjeet reseptin valmistamiseen
          </Text>
          <VStack gap={4} align="stretch">
            {steps.map((step, index) => (
              <Box
                key={step.id}
                p={{ base: 3, md: 4 }}
                bg={row.rowBg}
                borderRadius="lg"
                borderWidth={1}
                borderColor={row.rowBorder}
              >
                <VStack gap={{ base: 3, md: 2 }} align="stretch" w="full">
                  <HStack gap={2} align="center" w="full" minW={0}>
                    <Box
                      minW={{ base: 8, md: 10 }}
                      h={{ base: 8, md: 10 }}
                      bg={numberBg}
                      color={numberColor}
                      borderRadius="full"
                      display="flex"
                      alignItems="center"
                      justifyContent="center"
                      fontSize={{ base: 'sm', md: 'md' }}
                      fontWeight="bold"
                      flexShrink={0}
                    >
                      {index + 1}
                    </Box>
                    <Text
                      fontSize={{ base: 'sm', md: 'sm' }}
                      fontWeight="semibold"
                      color="gray.700"
                      flex={1}
                      minW={0}
                    >
                      Vaihe {index + 1}
                    </Text>
                    {steps.length > 1 && (
                      <IconButton
                        onClick={() => onRemove(step.id)}
                        variant="ghost"
                        colorPalette="red"
                        aria-label="Poista vaihe"
                        size={{ base: 'md', md: 'md' }}
                        flexShrink={0}
                      >
                        <X size={16} />
                      </IconButton>
                    )}
                  </HStack>
                  <Box w="full" minW={0}>
                    <Textarea
                      value={step.value}
                      onChange={e => {
                        onUpdate(step.id, e.target.value);
                        if (stepsError) {
                          onClearError();
                        }
                      }}
                      placeholder="Kuvaile tarkasti mitä tässä vaiheessa tehdään..."
                      minH={{ base: '120px', md: '100px' }}
                      resize="vertical"
                      w="full"
                      maxW="100%"
                      minW={0}
                      bg={row.inputBg}
                      borderColor={row.inputBorder}
                      fontSize={{ base: 'md', sm: 'sm' }}
                      wordBreak="break-word"
                      _focus={{
                        borderColor: 'blue.400',
                        boxShadow: '0 0 0 1px blue.400',
                      }}
                    />
                  </Box>
                </VStack>
              </Box>
            ))}
          </VStack>
        </VStack>
      </Card.Body>
    </Card.Root>
  );
}
