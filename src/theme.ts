import { createSystem, defaultConfig } from '@chakra-ui/react';

/**
 * Warm cream palette shared with Salisiili and Paperi: the neutral greys
 * 50–300 are replaced with paper tones so page backgrounds, panels and
 * borders read as cream instead of cool grey. Text greys (500+) stay
 * neutral for contrast. Dark mode uses warm charcoal surfaces (no pure
 * black) in the spirit of the Salisiili theme.
 */
const warmGray = {
  50: { value: '#faf6ee' },
  100: { value: '#f3ede2' },
  200: { value: '#e8dfcf' },
  300: { value: '#d8ccb8' },
};

export const system = createSystem(defaultConfig, {
  theme: {
    tokens: {
      fonts: {
        heading: { value: `'Geist', sans-serif` },
        body: { value: `'Geist', sans-serif` },
      },
      colors: {
        gray: warmGray,
        cream: {
          page: { value: '#faf6ee' },
          card: { value: '#fffdf9' },
          border: { value: '#e8dfcf' },
        },
        bg: {
          canvas: { value: '#faf6ee' },
        },
      },
    },
    semanticTokens: {
      colors: {
        bg: {
          DEFAULT: {
            value: {
              base: '{colors.cream.card}',
              // Hiilenharmaa sivupinta (ei musta)
              _dark: '#252a32',
            },
          },
          subtle: {
            value: {
              base: '{colors.cream.page}',
              _dark: '#1e2329',
            },
          },
          panel: {
            value: {
              base: '{colors.cream.card}',
              _dark: '#2d343e',
            },
          },
          muted: {
            value: {
              base: '{colors.gray.100}',
              _dark: '#353c48',
            },
          },
        },
        fg: {
          DEFAULT: {
            value: {
              base: '{colors.gray.900}',
              _dark: '{colors.gray.50}',
            },
          },
          muted: {
            value: {
              base: '{colors.gray.600}',
              _dark: '{colors.gray.200}',
            },
          },
          subtle: {
            value: {
              base: '{colors.gray.500}',
              _dark: '{colors.gray.300}',
            },
          },
        },
        orange: {
          // orange.600 with white text is only 3.6:1; #c2410c reaches 5.2:1.
          solid: { value: { base: '#c2410c', _dark: '{colors.orange.500}' } },
          fg: { value: { base: '#9a3412', _dark: '{colors.orange.300}' } },
        },
      },
    },
  },
});
