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

function viewerStepLook({
  itemKind,
  index,
  isCompleted,
  accent,
  borderStyle,
  checkboxIdleBg,
  checkboxHoverBg,
  accentBg,
  accentColor,
  completedRowBg,
  completedTextColor,
  completedBorderColor,
  borderColor,
}: {
  itemKind: ViewerItemKind;
  index: number;
  isCompleted: boolean;
  accent: ViewerStepAccent;
  borderStyle: ViewerStepBorderStyle;
  checkboxIdleBg: string;
  checkboxHoverBg: string;
  accentBg: string;
  accentColor: string;
  completedRowBg: string;
  completedTextColor: string;
  completedBorderColor: string;
  borderColor: string;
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
            ? { base: completedBorderColor, md: completedBorderColor }
            : { base: borderColor, md: borderColor },
        }
      : {
          borderRadius: { base: 'lg' as const, md: 'none' as const },
          borderWidth: { base: 1, md: 0 },
          borderColor: isCompleted
            ? { base: completedBorderColor, md: 'transparent' }
            : { base: borderColor, md: 'transparent' },
        },
    rowBg: isCompleted
      ? { base: completedRowBg, md: completedRowBg }
      : { base: 'gray.50', md: 'transparent' },
    opacity: isCompleted ? 0.7 : 1,
    numberBg: isCompleted ? 'green.100' : accentBg,
    numberColor: isCompleted ? 'green.700' : accentColor,
    bulletColor: isCompleted ? 'green.700' : accentColor,
    textDecoration: isCompleted ? 'line-through' : 'none',
    textColor: isCompleted ? completedTextColor : 'inherit',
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
  const accentBg = useColorModeValue(
    accent === 'orange' ? 'orange.100' : 'blue.100',
    accent === 'orange' ? 'orange.900' : 'blue.900'
  );
  const accentColor = useColorModeValue(
    accent === 'orange' ? 'orange.700' : 'blue.700',
    accent === 'orange' ? 'orange.300' : 'blue.300'
  );
  const completedRowBg = useColorModeValue('green.50', 'green.900');
  const completedTextColor = useColorModeValue('gray.500', 'gray.300');
  const completedBorderColor = useColorModeValue('green.200', 'green.800');
  const borderColor = useColorModeValue('gray.200', 'gray.700');
  const look = viewerStepLook({
    itemKind,
    index,
    isCompleted,
    accent,
    borderStyle,
    checkboxIdleBg,
    checkboxHoverBg,
    accentBg,
    accentColor,
    completedRowBg,
    completedTextColor,
    completedBorderColor,
    borderColor,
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
