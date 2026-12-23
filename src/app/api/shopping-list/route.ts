import { NextRequest, NextResponse } from 'next/server';
import { ALLOWED_EMAILS } from '@/lib/firebase';
import { verifyIdToken } from '@/lib/firebase-admin';
import {
  addLinesToPaperiShoppingList,
  ShoppingListFullError,
  ShoppingListNotFoundError,
} from '@/lib/paperiShoppingList';

const MAX_LINES = 200;
const MAX_LINE_LENGTH = 300;

function errorResponse(error: string, status: number) {
  return NextResponse.json({ error }, { status });
}

function parseIngredients(body: unknown): string[] | null {
  if (typeof body !== 'object' || body === null) return null;
  const { ingredients } = body as { ingredients?: unknown };
  if (
    !Array.isArray(ingredients) ||
    ingredients.length === 0 ||
    ingredients.length > MAX_LINES
  ) {
    return null;
  }
  const valid = ingredients.every(
    line =>
      typeof line === 'string' &&
      line.trim() !== '' &&
      line.length <= MAX_LINE_LENGTH
  );
  return valid ? (ingredients as string[]) : null;
}

export async function POST(request: NextRequest) {
  const authHeader = request.headers.get('Authorization');
  const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null;
  if (!token) return errorResponse('Kirjautuminen vaaditaan.', 401);

  try {
    const { email } = await verifyIdToken(token);
    if (!email || !ALLOWED_EMAILS.includes(email)) {
      return errorResponse('Ei käyttöoikeutta.', 403);
    }
  } catch {
    return errorResponse('Virheellinen tai vanhentunut istunto.', 401);
  }

  const ingredients = parseIngredients(await request.json().catch(() => null));
  if (!ingredients) {
    return errorResponse('Ainesten tiedot ovat virheelliset.', 400);
  }

  try {
    return NextResponse.json(await addLinesToPaperiShoppingList(ingredients));
  } catch (error) {
    if (error instanceof ShoppingListNotFoundError) {
      return errorResponse(error.message, 404);
    }
    if (error instanceof ShoppingListFullError) {
      return errorResponse(error.message, 409);
    }
    console.error('Adding to the Paperi shopping list failed:', error);
    return errorResponse(
      'Kauppalistan päivittäminen epäonnistui. Yritä myöhemmin uudelleen.',
      500
    );
  }
}
