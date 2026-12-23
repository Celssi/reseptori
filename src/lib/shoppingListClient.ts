import { auth } from '@/lib/firebase';
import type { ShoppingListCounts } from '@/lib/shoppingList';

const DEFAULT_ERROR = 'Kauppalistan päivittäminen epäonnistui.';

/** Sends ingredient lines to the shared Kauppalista note in Paperi. */
export async function sendToShoppingList(
  ingredients: string[]
): Promise<ShoppingListCounts> {
  const token = await auth.currentUser?.getIdToken();
  if (!token) {
    throw new Error('Kirjautuminen vaaditaan. Kirjaudu sisään uudelleen.');
  }

  const response = await fetch('/api/shopping-list', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ ingredients }),
  });

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as {
      error?: string;
    } | null;
    throw new Error(body?.error ?? DEFAULT_ERROR);
  }
  return (await response.json()) as ShoppingListCounts;
}
