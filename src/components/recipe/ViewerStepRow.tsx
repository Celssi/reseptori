'use client';

import { Box, Text, HStack, IconButton } from '@chakra-ui/react';
import { Check } from 'lucide-react';
import { useColorModeValue } from '@/components/ui/color-mode';

export type ViewerStepBorderStyle = 'simple' | 'nested';
export type ViewerStepAccent = 'orange' | 'blue';
/** 'step' renders a numbered badge and step aria-labels; 'ingredient' renders
 * a bullet and ingredient aria-labels. Both share the same check styling. */
export type ViewerItemKind = 'step' | 'ingredient';

export interface ViewerStepRowProps {
  itemKind?: ViewerItemKind;
  index: number;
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

function viewerStepLook({
  itemKind,
  index,
  isCompleted,
  accent,
  borderStyle,
  checkboxIdleBg,
  checkboxHoverBg,
}: {
  itemKind: ViewerItemKind;
  index: number;
  isCompleted: boolean;
  accent: ViewerStepAccent;
  borderStyle: ViewerStepBorderStyle;
  checkboxIdleBg: string;
  checkboxHoverBg: string;
}) {
  const nested = borderStyle === 'nested';
  const isStep = itemKind === 'step';
  const itemLabel = isStep ? `Vaihe ${index + 1}` : 'Aines';

  return {
    itemLabel,
    numberMinW: nested ? { base: 7, md: 7 } : { base: 8, md: 8 },
    numberH: nested ? { base: 7, md: 7 } : { base: 8, md: 8 },
    numberFontSize: nested
      ? { base: 'xs', md: 'xs' }
      : { base: 'sm', md: 'sm' },
    outerSurface: nested
      ? {
          borderRadius: { base: 'lg' as const, md: 'md' as const },
          borderWidth: { base: 1, md: 1 },
          borderColor: isCompleted
            ? { base: 'green.200', md: 'green.200' }
            : { base: 'gray.200', md: 'gray.200' },
        }
      : {
          borderRadius: { base: 'lg' as const, md: 'none' as const },
          borderWidth: { base: 1, md: 0 },
          borderColor: isCompleted
            ? { base: 'green.200', md: 'transparent' }
            : { base: 'gray.200', md: 'transparent' },
        },
    rowBg: isCompleted
      ? { base: 'green.50', md: 'green.25' }
      : { base: 'gray.50', md: 'transparent' },
    opacity: isCompleted ? 0.7 : 1,
    numberBg: isCompleted ? 'green.100' : accentIncompleteBg[accent],
    numberColor: isCompleted ? 'green.700' : accentIncompleteColor[accent],
    bulletColor: isCompleted ? 'green.700' : 'orange.500',
    textDecoration: isCompleted ? 'line-through' : 'none',
    textColor: isCompleted ? 'gray.500' : 'inherit',
    buttonVariant: isCompleted ? ('solid' as const) : ('outline' as const),
    buttonColorPalette: isCompleted ? ('green' as const) : ('orange' as const),
    buttonBorderWidth: isCompleted ? undefined : '1px',
    buttonBg: isCompleted ? undefined : checkboxIdleBg,
    buttonHover: isCompleted ? undefined : { bg: checkboxHoverBg },
    buttonAriaLabel: isCompleted
      ? isStep
        ? `${itemLabel}: merkitse keskeneräiseksi`
        : 'Poista aineksen rasti'
      : isStep
        ? `${itemLabel}: merkitse valmiiksi`
        : 'Rastita aines',
    showCheck: isCompleted,
  };
}

export function ViewerStepRow({
  itemKind = 'step',
  index,
  body,
  isCompleted,
  onToggleComplete,
  accent,
  borderStyle,
}: ViewerStepRowProps) {
  const checkboxIdleBg = useColorModeValue('white', 'gray.700');
  const checkboxHoverBg = useColorModeValue('gray.50', 'gray.600');
  const look = viewerStepLook({
    itemKind,
    index,
    isCompleted,
    accent,
    borderStyle,
    checkboxIdleBg,
    checkboxHoverBg,
  });

  return (
    <Box
      w="full"
      p={{ base: 3, md: 3 }}
      bg={look.rowBg}
      {...look.outerSurface}
      opacity={look.opacity}
      transition="all 0.2s ease-in-out"
      role="group"
      aria-label={look.itemLabel}
    >
      <HStack align="flex-start" gap={{ base: 2, md: 3 }} w="full">
        {itemKind === 'step' ? (
          <Box
            minW={look.numberMinW}
            h={look.numberH}
            bg={look.numberBg}
            color={look.numberColor}
            borderRadius="full"
            display="flex"
            alignItems="center"
            justifyContent="center"
            fontSize={look.numberFontSize}
            fontWeight="bold"
            flexShrink={0}
            mt="3px"
            aria-hidden
          >
            {index + 1}
          </Box>
        ) : (
          <Text
            fontSize={{ base: 'md', md: 'lg' }}
            color={look.bulletColor}
            fontWeight="bold"
            lineHeight="1.35"
            flexShrink={0}
            w="0.65em"
            textAlign="center"
            aria-hidden
          >
            •
          </Text>
        )}
        <Text
          flex={1}
          minW={0}
          fontSize={{ base: 'md', md: 'md' }}
          lineHeight={{ base: 1.5, md: 'tall' }}
          wordBreak="break-word"
          whiteSpace="pre-wrap"
          textDecoration={look.textDecoration}
          color={look.textColor}
        >
          {body}
        </Text>
        <IconButton
          onClick={onToggleComplete}
          variant={look.buttonVariant}
          colorPalette={look.buttonColorPalette}
          borderWidth={look.buttonBorderWidth}
          bg={look.buttonBg}
          _hover={look.buttonHover}
          aria-label={look.buttonAriaLabel}
          size="sm"
          flexShrink={0}
          alignSelf="flex-start"
          mt="1px"
        >
          {look.showCheck ? <Check size={16} /> : null}
        </IconButton>
      </HStack>
    </Box>
  );
}
