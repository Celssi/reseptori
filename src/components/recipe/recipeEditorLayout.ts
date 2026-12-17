import { useColorModeValue } from '@/components/ui/color-mode';

/** Shared card shell for the recipe editor sections; colors follow the theme. */
export function useSectionCardProps() {
  const borderColor = useColorModeValue('gray.200', 'gray.700');
  return {
    boxShadow: 'md' as const,
    borderWidth: 1,
    borderColor,
    borderLeftWidth: '3px',
    borderLeftColor: 'orange.400',
  };
}

/** Row surfaces inside editor sections: subtle in light, muted in dark. */
export function useEditorRowColors() {
  return {
    rowBg: useColorModeValue('gray.50', 'bg.muted'),
    rowBorder: useColorModeValue('gray.200', 'gray.700'),
    inputBg: useColorModeValue('white', 'bg.DEFAULT'),
    inputBorder: useColorModeValue('gray.300', 'gray.600'),
  };
}
