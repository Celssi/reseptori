'use client';

import { Box, type BoxProps } from '@chakra-ui/react';
import { useColorModeValue } from '@/components/ui/color-mode';

export type RecipePanelProps = BoxProps;

export function RecipePanel({ onClick, children, ...rest }: RecipePanelProps) {
  const bg = useColorModeValue('cream.card', 'bg.DEFAULT');
  const borderColor = useColorModeValue('gray.200', 'gray.700');
  const interactive = onClick != null;

  return (
    <Box
      bg={bg}
      borderColor={borderColor}
      borderWidth="1px"
      borderRadius="lg"
      {...(interactive
        ? {
            overflow: 'hidden',
            cursor: 'pointer',
            transition: 'all 0.2s',
            _hover: {
              transform: 'translateY(-2px)',
              shadow: 'lg',
              borderColor: 'orange.300',
            },
            css: {
              '&:has(.recipe-card-open:focus-visible)': {
                outline: '3px solid #c2410c',
                outlineOffset: '2px',
                borderColor: '#c2410c',
              },
            },
          }
        : {})}
      onClick={onClick}
      {...rest}
    >
      {children}
    </Box>
  );
}
