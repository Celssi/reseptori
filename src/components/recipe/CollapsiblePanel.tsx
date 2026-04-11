'use client';

import { Box } from '@chakra-ui/react';
import type { ReactNode } from 'react';

export interface CollapsiblePanelProps {
  isCollapsed: boolean;
  maxExpanded: number | string;
  header: ReactNode;
  children: ReactNode;
}

export function CollapsiblePanel({
  isCollapsed,
  maxExpanded,
  header,
  children,
}: CollapsiblePanelProps) {
  const maxHeightExpanded =
    typeof maxExpanded === 'number' ? `${maxExpanded}px` : maxExpanded;

  return (
    <>
      {header}
      <Box
        style={{
          maxHeight: isCollapsed ? '0' : maxHeightExpanded,
          overflow: 'hidden',
          transition: 'max-height 0.3s ease-in-out',
        }}
      >
        {children}
      </Box>
    </>
  );
}
