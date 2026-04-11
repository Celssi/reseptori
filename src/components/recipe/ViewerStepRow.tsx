'use client';

import { Box, Text, VStack, HStack, IconButton } from '@chakra-ui/react';
import { Check } from 'lucide-react';

export type ViewerStepBorderStyle = 'simple' | 'nested';
export type ViewerStepAccent = 'orange' | 'blue';

export interface ViewerStepRowProps {
  stepIndex: number;
  body: string;
  isCompleted: boolean;
  onToggleComplete: () => void;
  accent: ViewerStepAccent;
  borderStyle: ViewerStepBorderStyle;
}

const accentIncompleteBg: Record<ViewerStepAccent, string> = {
  orange: 'orange.100',
  blue: 'blue.100',
};

const accentIncompleteColor: Record<ViewerStepAccent, string> = {
  orange: 'orange.700',
  blue: 'blue.700',
};

export function ViewerStepRow({
  stepIndex,
  body,
  isCompleted,
  onToggleComplete,
  accent,
  borderStyle,
}: ViewerStepRowProps) {
  const numberMinW =
    borderStyle === 'nested' ? { base: 7, md: 7 } : { base: 8, md: 8 };
  const numberH =
    borderStyle === 'nested' ? { base: 7, md: 7 } : { base: 8, md: 8 };
  const numberFontSize =
    borderStyle === 'nested'
      ? { base: 'xs', md: 'xs' }
      : { base: 'sm', md: 'sm' };

  const outerSurface =
    borderStyle === 'nested'
      ? {
          borderRadius: { base: 'lg', md: 'md' },
          borderWidth: { base: 1, md: 1 },
          borderColor: isCompleted
            ? { base: 'green.200', md: 'green.200' }
            : { base: 'gray.200', md: 'gray.200' },
        }
      : {
          borderRadius: { base: 'lg', md: 'none' },
          borderWidth: { base: 1, md: 0 },
          borderColor: isCompleted
            ? { base: 'green.200', md: 'transparent' }
            : { base: 'gray.200', md: 'transparent' },
        };

  return (
    <Box
      w="full"
      p={{ base: 4, md: 3 }}
      bg={
        isCompleted
          ? { base: 'green.50', md: 'green.25' }
          : { base: 'gray.50', md: 'transparent' }
      }
      {...outerSurface}
      opacity={isCompleted ? 0.7 : 1}
      transition="all 0.2s ease-in-out"
    >
      <HStack align="start" gap={{ base: 3, md: 3 }} w="full">
        <Box
          minW={numberMinW}
          h={numberH}
          bg={isCompleted ? 'green.100' : accentIncompleteBg[accent]}
          color={isCompleted ? 'green.700' : accentIncompleteColor[accent]}
          borderRadius="full"
          display="flex"
          alignItems="center"
          justifyContent="center"
          fontSize={numberFontSize}
          fontWeight="bold"
          flexShrink={0}
          mt={1}
        >
          {stepIndex + 1}
        </Box>
        <VStack align="start" gap={{ base: 2, md: 1 }} flex={1}>
          <Text
            fontSize={{ base: 'sm', md: 'sm' }}
            fontWeight="semibold"
            color="gray.700"
            textDecoration={isCompleted ? 'line-through' : 'none'}
          >
            Vaihe {stepIndex + 1}
          </Text>
          <Text
            fontSize={{ base: 'md', md: 'md' }}
            lineHeight={{ base: '1.6', md: 'tall' }}
            wordBreak="break-word"
            whiteSpace="pre-wrap"
            textDecoration={isCompleted ? 'line-through' : 'none'}
            color={isCompleted ? 'gray.500' : 'inherit'}
          >
            {body}
          </Text>
        </VStack>
        <IconButton
          onClick={onToggleComplete}
          variant={isCompleted ? 'solid' : 'outline'}
          colorPalette={isCompleted ? 'green' : 'orange'}
          borderWidth={isCompleted ? undefined : '2px'}
          aria-label={
            isCompleted ? 'Merkitse keskeneräiseksi' : 'Merkitse valmiiksi'
          }
          size="sm"
          flexShrink={0}
          alignSelf="center"
        >
          {isCompleted ? <Check size={16} /> : null}
        </IconButton>
      </HStack>
    </Box>
  );
}
