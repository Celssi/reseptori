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
  canDelete: boolean;
  onEdit: () => void;
  onDelete: () => void;
}

export function RecipeCardActions({
  canDelete,
  onEdit,
  onDelete,
}: RecipeCardActionsProps) {
  return (
    <MenuRoot>
      <MenuTrigger asChild>
        <IconButton
          size="xs"
          variant="ghost"
          aria-label="Reseptin toiminnot"
          title={
            canDelete
              ? 'Muokkaa tai poista resepti'
              : 'Muokkaa reseptiä. Vain lisääjä voi poistaa.'
          }
          onClick={stopCardActivation}
          onPointerDown={stopCardActivation}
        >
          <MoreHorizontal size={16} />
        </IconButton>
      </MenuTrigger>
      <MenuContent onClick={stopCardActivation}>
        <MenuItem value="edit" onClick={onEdit}>
          <Edit size={14} />
          Muokkaa
        </MenuItem>
        <MenuSeparator />
        {canDelete ? (
          <MenuItem value="delete" color="fg.error" onClick={onDelete}>
            <Trash2 size={14} />
            Poista
          </MenuItem>
        ) : (
          <MenuItem
            value="delete-disabled"
            disabled
            title="Vain reseptin lisääjä voi poistaa sen"
          >
            <Trash2 size={14} />
            Poista (vain lisääjä)
          </MenuItem>
        )}
      </MenuContent>
    </MenuRoot>
  );
}
