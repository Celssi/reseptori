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
  header,
  children,
}: CollapsiblePanelProps) {
  return (
    <>
      {header}
      <Box
        display="grid"
        gridTemplateRows={isCollapsed ? '0fr' : '1fr'}
        opacity={isCollapsed ? 0 : 1}
        transition="grid-template-rows 0.3s ease-in-out, opacity 0.3s ease-in-out"
        overflow="hidden"
      >
        <Box minH={0} overflow="hidden">
          {children}
        </Box>
      </Box>
    </>
  );
}
