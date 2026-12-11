'use client';

import type { CSSProperties } from 'react';
import { Box } from '@chakra-ui/react';
import { Filter } from 'lucide-react';
import { useColorModeValue } from '@/components/ui/color-mode';

const CHEVRON_LIGHT =
  "url(\"data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='m6 8 4 4 4-4'/%3e%3c/svg%3e\")";
const CHEVRON_DARK =
  "url(\"data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%239ca3af' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='m6 8 4 4 4-4'/%3e%3c/svg%3e\")";

export interface CategoryFilterSelectProps {
  value: string;
  onChange: (category: string) => void;
  categories: string[];
  minW?: string;
  w?: string;
}

export function CategoryFilterSelect({
  value,
  onChange,
  categories,
  minW = '180px',
  w,
}: CategoryFilterSelectProps) {
  const bg = useColorModeValue('#fffdf9', '#2d343e');
  const border = useColorModeValue('#d8ccb8', 'gray.600');
  const borderFocus = useColorModeValue('#c2410c', '#fb923c');
  const color = useColorModeValue('gray.900', 'gray.50');
  const muted = useColorModeValue('gray.500', 'gray.300');
  const chevron = useColorModeValue(CHEVRON_LIGHT, CHEVRON_DARK);
  const iconColor = useColorModeValue('gray.500', 'gray.300');

  const selectStyle: CSSProperties = {
    width: '100%',
    height: '44px',
    paddingLeft: '2.5rem',
    paddingRight: '2.75rem',
    borderRadius: '0.375rem',
    borderWidth: 1,
    borderStyle: 'solid',
    borderColor: border,
    backgroundColor: bg,
    fontSize: '0.875rem',
    color: value ? color : muted,
    lineHeight: 1.25,
    cursor: 'pointer',
    appearance: 'none',
    backgroundImage: chevron,
    backgroundPosition: 'right 0.5rem center',
    backgroundRepeat: 'no-repeat',
    backgroundSize: '1.25em 1.25em',
    transition: 'border-color 0.15s, box-shadow 0.15s',
  };

  return (
    <Box position="relative" minW={minW} w={w}>
      <select
        aria-label="Suodata kategorioittain"
        value={value}
        onChange={e => onChange(e.target.value)}
        style={selectStyle}
        onFocus={e => {
          e.target.style.borderColor = borderFocus;
          e.target.style.boxShadow = `0 0 0 1px ${borderFocus}`;
        }}
        onBlur={e => {
          e.target.style.borderColor = border;
          e.target.style.boxShadow = 'none';
        }}
      >
        <option value="" style={{ color: muted }}>
          Kaikki kategoriat
        </option>
        {categories.map(category => (
          <option key={category} value={category}>
            {category}
          </option>
        ))}
      </select>
      <Box
        position="absolute"
        left={3}
        top="50%"
        transform="translateY(-50%)"
        color={iconColor}
        pointerEvents="none"
        lineHeight={0}
      >
        <Filter size={16} aria-hidden />
      </Box>
    </Box>
  );
}
