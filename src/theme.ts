import { createSystem, defaultConfig } from '@chakra-ui/react';

/**
 * Warm cream palette shared with Paperi: the neutral greys 50–300 are
 * replaced with paper tones so page backgrounds, panels and borders read as
 * cream instead of cool grey. Text greys (500+) stay neutral for contrast.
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
          DEFAULT: { value: { _light: '#fffdf9', _dark: '{colors.black}' } },
          subtle: { value: { _light: '#faf6ee', _dark: '{colors.gray.950}' } },
          panel: { value: { _light: '#fffdf9', _dark: '{colors.gray.950}' } },
        },
        orange: {
          // orange.600 with white text is only 3.6:1; #c2410c reaches 5.2:1.
          solid: { value: { _light: '#c2410c', _dark: '{colors.orange.500}' } },
          fg: { value: { _light: '#9a3412', _dark: '{colors.orange.300}' } },
        },
      },
    },
  },
});
