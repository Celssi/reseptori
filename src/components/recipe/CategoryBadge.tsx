'use client';

import { Badge, type BadgeProps } from '@chakra-ui/react';
import { getCategoryColor } from '@/lib/categoryColors';

export interface CategoryBadgeProps extends Omit<BadgeProps, 'colorPalette'> {
  category: string;
}

export function CategoryBadge({
  category,
  size = 'sm',
  ...rest
}: CategoryBadgeProps) {
  return (
    <Badge colorPalette={getCategoryColor(category)} size={size} {...rest}>
      {category}
    </Badge>
  );
}
