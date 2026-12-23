import { FieldValue, Timestamp } from 'firebase-admin/firestore';
import { getPaperiFirestore } from '@/lib/firebase-admin';
import { addToShoppingList, type ShoppingListCounts } from '@/lib/shoppingList';

const SHOPPING_LIST_TITLE = 'kauppalista';
/** Paperi's security rules require content.size() < 500000. */
const MAX_NOTE_CONTENT_LENGTH = 500_000;

export class ShoppingListNotFoundError extends Error {
  constructor() {
    super('Paperista ei löytynyt jaettua muistiinpanoa nimeltä Kauppalista.');
    this.name = 'ShoppingListNotFoundError';
  }
}

export class ShoppingListFullError extends Error {
  constructor() {
    super('Kauppalista on liian pitkä. Poista siitä ensin vanhoja rivejä.');
    this.name = 'ShoppingListFullError';
  }
}

function isShoppingListTitle(title: unknown): boolean {
  return (
    typeof title === 'string' &&
    title.trim().toLocaleLowerCase('fi') === SHOPPING_LIST_TITLE
  );
}

function toMillis(value: unknown): number {
  return value instanceof Timestamp ? value.toMillis() : 0;
}

/**
 * Adds lines to the shared Kauppalista note in Paperi. The Admin SDK bypasses
 * Paperi's rules, so only shared notes are ever queried or written here.
 */
export async function addLinesToPaperiShoppingList(
  lines: string[]
): Promise<ShoppingListCounts> {
  const db = getPaperiFirestore();
  const shared = await db
    .collection('notes')
    .where('category', '==', 'shared')
    .select('title', 'updatedAt')
    .get();

  const [newest] = shared.docs
    .filter(note => isShoppingListTitle(note.get('title')))
    .sort(
      (a, b) => toMillis(b.get('updatedAt')) - toMillis(a.get('updatedAt'))
    );
  if (!newest) throw new ShoppingListNotFoundError();

  return db.runTransaction(async tx => {
    const note = await tx.get(newest.ref);
    // It may have been renamed, deleted or made private since the query.
    if (
      note.get('category') !== 'shared' ||
      !isShoppingListTitle(note.get('title'))
    ) {
      throw new ShoppingListNotFoundError();
    }

    const { html, ...counts } = addToShoppingList(
      String(note.get('content') ?? ''),
      lines
    );
    if (html.length >= MAX_NOTE_CONTENT_LENGTH) {
      throw new ShoppingListFullError();
    }

    if (counts.added + counts.merged > 0) {
      tx.update(note.ref, {
        content: html,
        updatedAt: FieldValue.serverTimestamp(),
      });
    }
    return counts;
  });
}
