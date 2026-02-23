// Utility functions for managing recipe category colors

export type ColorPalette =
  | 'orange'
  | 'green'
  | 'blue'
  | 'purple'
  | 'red'
  | 'teal'
  | 'pink'
  | 'yellow'
  | 'cyan'
  | 'gray'
  | 'indigo'
  | 'lime'
  | 'amber'
  | 'emerald';

// Predefined color mapping for recipe categories
const CATEGORY_COLOR_MAP: Record<string, ColorPalette> = {
  Alkuruoat: 'green',
  Jälkiruuat: 'pink',
  Kastikkeet: 'orange',
  Keitot: 'teal',
  Leivonnaiset: 'purple',
  Leivät: 'amber',
  Lisukkeet: 'blue',
  'Muut taikinat': 'yellow',
  Naposteltavat: 'red',
  Pataruuat: 'emerald',
  Puurot: 'lime',
  Salaatit: 'green',
  'Smoothiet ja juomat': 'cyan',
  Uuniruuat: 'indigo',
};

// Default colors for unknown categories
const DEFAULT_COLORS: ColorPalette[] = [
  'orange',
  'green',
  'blue',
  'purple',
  'red',
  'teal',
  'pink',
  'yellow',
  'cyan',
  'gray',
  'indigo',
  'lime',
  'amber',
  'emerald',
];

/**
 * Get the color palette for a recipe category
 * @param category - The recipe category name
 * @returns The color palette string for Chakra UI components
 */
export function getCategoryColor(category: string): ColorPalette {
  // Check if we have a predefined color for this category
  if (CATEGORY_COLOR_MAP[category]) {
    return CATEGORY_COLOR_MAP[category];
  }

  // For unknown categories, generate a consistent color based on the category name
  // This ensures the same category always gets the same color
  let hash = 0;
  for (let i = 0; i < category.length; i++) {
    const char = category.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash; // Convert to 32-bit integer
  }

  const colorIndex = Math.abs(hash) % DEFAULT_COLORS.length;
  return DEFAULT_COLORS[colorIndex];
}

/**
 * Get a lighter variant color for section badges in forms
 * Maps the category color to appropriate section colors
 */
export function getSectionColor(
  section: 'basic' | 'ingredients' | 'steps' | 'notes'
): ColorPalette {
  switch (section) {
    case 'basic':
      return 'orange';
    case 'ingredients':
      return 'green';
    case 'steps':
      return 'blue';
    case 'notes':
      return 'purple';
    default:
      return 'gray';
  }
}
