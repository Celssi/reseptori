'use client';

import { Box, Text, HStack, IconButton } from '@chakra-ui/react';
import { Check } from 'lucide-react';
import { useColorModeValue } from '@/components/ui/color-mode';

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

  const stepLabel = `Vaihe ${stepIndex + 1}`;
  const checkboxIdleBg = useColorModeValue('white', 'gray.700');
  const checkboxHoverBg = useColorModeValue('gray.50', 'gray.600');

  return (
    <Box
      w="full"
      p={{ base: 3, md: 3 }}
      bg={
        isCompleted
          ? { base: 'green.50', md: 'green.25' }
          : { base: 'gray.50', md: 'transparent' }
      }
      {...outerSurface}
      opacity={isCompleted ? 0.7 : 1}
      transition="all 0.2s ease-in-out"
      role="group"
      aria-label={stepLabel}
    >
      <HStack align="flex-start" gap={{ base: 2, md: 3 }} w="full">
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
          mt="3px"
          aria-hidden
        >
          {stepIndex + 1}
        </Box>
        <Text
          flex={1}
          minW={0}
          fontSize={{ base: 'md', md: 'md' }}
          lineHeight={{ base: 1.5, md: 'tall' }}
          wordBreak="break-word"
          whiteSpace="pre-wrap"
          textDecoration={isCompleted ? 'line-through' : 'none'}
          color={isCompleted ? 'gray.500' : 'inherit'}
        >
          {body}
        </Text>
        <IconButton
          onClick={onToggleComplete}
          variant={isCompleted ? 'solid' : 'outline'}
          colorPalette={isCompleted ? 'green' : 'orange'}
          borderWidth={isCompleted ? undefined : '1px'}
          bg={isCompleted ? undefined : checkboxIdleBg}
          _hover={isCompleted ? undefined : { bg: checkboxHoverBg }}
          aria-label={
            isCompleted
              ? `${stepLabel}: merkitse keskeneräiseksi`
              : `${stepLabel}: merkitse valmiiksi`
          }
          size="sm"
          flexShrink={0}
          alignSelf="flex-start"
          mt="1px"
        >
          {isCompleted ? <Check size={16} /> : null}
        </IconButton>
      </HStack>
    </Box>
  );
}
