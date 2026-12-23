'use client';

import { IconButton } from '@chakra-ui/react';
import { Edit, MoreHorizontal, Trash2 } from 'lucide-react';
import {
  MenuContent,
  MenuItem,
  MenuRoot,
  MenuSeparator,
  MenuTrigger,
} from '@/components/ui/menu';

function stopCardActivation(event: { stopPropagation: () => void }) {
  event.stopPropagation();
}

interface RecipeCardActionsProps {
  recipeName: string;
  onEdit: () => void;
  onDelete: () => void;
}

export function RecipeCardActions({
  recipeName,
  onEdit,
  onDelete,
}: RecipeCardActionsProps) {
  return (
    <MenuRoot>
      <MenuTrigger asChild>
        <IconButton
          size="sm"
          variant="ghost"
          minW="44px"
          minH="44px"
          mt={-2}
          me={-2}
          color="fg.muted"
          aria-label={`Reseptin ${recipeName} toiminnot`}
          title="Muokkaa tai poista resepti"
          onClick={stopCardActivation}
          onPointerDown={stopCardActivation}
        >
          <MoreHorizontal size={18} aria-hidden />
        </IconButton>
      </MenuTrigger>
      <MenuContent onClick={stopCardActivation}>
        <MenuItem value="edit" onClick={onEdit}>
          <Edit size={14} />
          Muokkaa
        </MenuItem>
        <MenuSeparator />
        <MenuItem value="delete" color="fg.error" onClick={onDelete}>
          <Trash2 size={14} />
          Poista
        </MenuItem>
      </MenuContent>
    </MenuRoot>
  );
}
