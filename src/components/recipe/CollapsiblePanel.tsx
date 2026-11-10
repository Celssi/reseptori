'use client';

import { Box } from '@chakra-ui/react';
import type { ReactNode } from 'react';

export interface CollapsiblePanelProps {
  isCollapsed: boolean;
  maxExpanded: number | string;
  header: ReactNode;
  children: ReactNode;
  /** id of the collapsible region, referenced by the toggle's aria-controls */
  contentId?: string;
}

export function CollapsiblePanel({
  isCollapsed,
  header,
  children,
  contentId,
}: CollapsiblePanelProps) {
  return (
    <>
      {header}
      <Box
        id={contentId}
        inert={isCollapsed}
        aria-hidden={isCollapsed || undefined}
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
