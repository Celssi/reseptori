import {
  createSystem,
  defaultConfig,
  defineConfig,
} from '@chakra-ui/react';

const config = defineConfig({
  theme: {
    tokens: {
      colors: {
        // Brand — the same burnt orange used across the app.
        orange: {
          fg: { value: '#c2410c' },
        },
        // Custom page/card surfaces that mirror the semantic tokens so that
        // `bg="cream.page"` / `bg="cream.card"` resolve in both color modes.
        cream: {
          page: { value: { light: '#faf6f0', dark: '#1a1a1a' } },
          card: { value: { light: '#ffffff', dark: '#2a2a2a' } },
        },
        // Neutral text scale mapped to the theme's fg tokens.
        gray: {
          500: { value: { light: '#6b7280', dark: '#9ca3af' } },
          600: { value: { light: '#4b5563', dark: '#d1d5db' } },
          700: { value: { light: '#374151', dark: '#e5e7eb' } },
          800: { value: { light: '#1f2937', dark: '#f3f4f6' } },
          900: { value: { light: '#111827', dark: '#ffffff' } },
        },
      },
    },
  },
});

export const system = createSystem(defaultConfig, config);