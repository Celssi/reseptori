'use client';

import { useState } from 'react';
import { Button, Checkbox, Heading, Text, VStack } from '@chakra-ui/react';
import {
  DialogBody,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogRoot,
  DialogTitle,
} from '@/components/ui/dialog';
import { toaster } from '@/components/ui/toaster-instance';
import type { ShoppingListCounts } from '@/lib/shoppingList';
import { sendToShoppingList } from '@/lib/shoppingListClient';

export interface ShoppingListItem {
  /** Position in the recipe; the same index the viewer's checks use. */
  index: number;
  /** Ingredient line scaled to the servings on screen. */
  text: string;
}

export interface ShoppingListGroup {
  /** Component name; omitted for a recipe without components. */
  name?: string;
  items: ShoppingListItem[];
}

interface ShoppingListDialogProps {
  open: boolean;
  onClose: () => void;
  groups: ShoppingListGroup[];
  /** Ingredients already checked off in the viewer start unselected. */
  checkedIngredients: ReadonlySet<number>;
}

function resultText({ added, merged, skipped }: ShoppingListCounts): string {
  return [
    added > 0 && `${added} lisätty`,
    merged > 0 && `${merged} yhdistetty`,
    skipped > 0 && `${skipped} oli jo listalla`,
  ]
    .filter(Boolean)
    .join(', ');
}

interface ShoppingListFormProps extends Omit<ShoppingListDialogProps, 'open'> {
  sending: boolean;
  onSendingChange: (sending: boolean) => void;
}

function ShoppingListForm({
  onClose,
  groups,
  checkedIngredients,
  sending,
  onSendingChange,
}: ShoppingListFormProps) {
  const items = groups.flatMap(group => group.items);
  const [selected, setSelected] = useState<ReadonlySet<number>>(
    () =>
      new Set(
        items.flatMap(({ index }) =>
          checkedIngredients.has(index) ? [] : [index]
        )
      )
  );
  const allSelected = selected.size === items.length;

  const toggle = (index: number) =>
    setSelected(previous => {
      const next = new Set(previous);
      if (!next.delete(index)) next.add(index);
      return next;
    });

  const toggleAll = () =>
    setSelected(
      allSelected ? new Set() : new Set(items.map(({ index }) => index))
    );

  const send = async () => {
    onSendingChange(true);
    try {
      const counts = await sendToShoppingList(
        items.flatMap(({ index, text }) => (selected.has(index) ? [text] : []))
      );
      toaster.success({
        title: 'Kauppalista päivitetty',
        description: resultText(counts),
      });
      onClose();
    } catch (error) {
      console.error('Sending to the shopping list failed:', error);
      toaster.error({
        title: 'Virhe',
        description:
          error instanceof Error
            ? error.message
            : 'Kauppalistan päivittäminen epäonnistui.',
      });
    } finally {
      onSendingChange(false);
    }
  };

  return (
    <>
      <DialogHeader>
        <DialogTitle>Lisää kauppalistaan</DialogTitle>
      </DialogHeader>
      <DialogBody>
        <VStack align="stretch" gap={4}>
          <Text color="fg.muted" fontSize="sm">
            Valitut ainekset lisätään Paperin jaettuun Kauppalistaan.
          </Text>
          <Button
            variant="outline"
            size="sm"
            minH="44px"
            alignSelf="flex-start"
            onClick={toggleAll}
            disabled={sending}
          >
            {allSelected ? 'Poista valinnat' : 'Valitse kaikki'}
          </Button>
          {groups.map(group => (
            <VStack
              key={group.items[0].index}
              align="stretch"
              gap={0}
              role="group"
              aria-label={group.name ?? 'Ainesosat'}
            >
              {group.name ? (
                <Heading as="h3" fontSize="md" fontWeight="semibold">
                  {group.name}
                </Heading>
              ) : null}
              {group.items.map(({ index, text }) => (
                <Checkbox.Root
                  key={index}
                  checked={selected.has(index)}
                  onCheckedChange={() => toggle(index)}
                  disabled={sending}
                  colorPalette="orange"
                  minH="44px"
                  alignItems="center"
                >
                  <Checkbox.HiddenInput />
                  <Checkbox.Control />
                  <Checkbox.Label
                    flex={1}
                    fontSize="md"
                    fontWeight="normal"
                    wordBreak="break-word"
                  >
                    {text}
                  </Checkbox.Label>
                </Checkbox.Root>
              ))}
            </VStack>
          ))}
        </VStack>
      </DialogBody>
      <DialogFooter>
        <Button
          variant="outline"
          minH="44px"
          onClick={onClose}
          disabled={sending}
        >
          Peruuta
        </Button>
        <Button
          colorPalette="orange"
          minH="44px"
          loading={sending}
          loadingText="Lisätään..."
          disabled={selected.size === 0}
          onClick={send}
        >
          Lisää ({selected.size})
        </Button>
      </DialogFooter>
    </>
  );
}

export function ShoppingListDialog({
  open,
  onClose,
  ...formProps
}: ShoppingListDialogProps) {
  const [sending, setSending] = useState(false);

  return (
    <DialogRoot
      open={open}
      onOpenChange={e => !e.open && !sending && onClose()}
      size="md"
      scrollBehavior="inside"
      // The form remounts on every open, so the selection starts fresh.
      lazyMount
      unmountOnExit
    >
      <DialogContent>
        <ShoppingListForm
          {...formProps}
          onClose={onClose}
          sending={sending}
          onSendingChange={setSending}
        />
      </DialogContent>
    </DialogRoot>
  );
}
