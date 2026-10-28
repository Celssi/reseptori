import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  where,
  Timestamp,
  setDoc,
} from 'firebase/firestore';
import { db } from './firebase';
import { stripUndefinedFields } from './recipeWriteData';
import { Recipe, RecipeComponent, User } from '@/types';

export function formatRecipeDate(ts: unknown): Date {
  if (ts instanceof Date) return ts;
  if (ts && typeof (ts as { toDate?: () => Date }).toDate === 'function') {
    return (ts as { toDate: () => Date }).toDate();
  }
  return new Date();
}

function normalizeRecipe(data: Record<string, unknown>, id: string): Recipe {
  const ingredients = Array.isArray(data.ingredients) ? data.ingredients : [];
  const steps = Array.isArray(data.steps) ? data.steps : [];
  const components = Array.isArray(data.components)
    ? (data.components as Record<string, unknown>[]).map(
        (c: Record<string, unknown>) =>
          ({
            name: c.name ?? '',
            ingredients: Array.isArray(c.ingredients) ? c.ingredients : [],
            steps: Array.isArray(c.steps) ? c.steps : [],
          }) as RecipeComponent
      )
    : [];

  return {
    id,
    name: data.name ?? '',
    category: data.category ?? '',
    ingredients,
    steps,
    components: components.length > 0 ? components : undefined,
    createdBy: data.createdBy ?? '',
    createdAt: data.createdAt ?? Timestamp.now(),
    updatedAt: data.updatedAt ?? Timestamp.now(),
    servings: typeof data.servings === 'number' ? data.servings : undefined,
    notes: typeof data.notes === 'string' ? data.notes : undefined,
  } as Recipe;
}

export const createUser = async (userData: {
  email: string;
  displayName: string;
  photoURL: string | null;
}) => {
  const userRef = doc(db, 'users', userData.email);
  const userDoc = await getDoc(userRef);

  if (!userDoc.exists()) {
    await setDoc(userRef, {
      ...userData,
      createdAt: Timestamp.now(),
    });
  } else {
    await updateDoc(userRef, {
      displayName: userData.displayName,
      photoURL: userData.photoURL,
    });
  }
};

const getUser = async (email: string): Promise<User | null> => {
  const userRef = doc(db, 'users', email);
  const userDoc = await getDoc(userRef);

  if (userDoc.exists()) {
    return {
      id: userDoc.id,
      ...userDoc.data(),
    } as User;
  }

  return null;
};

export const createRecipe = async (
  recipeData: Omit<Recipe, 'id' | 'createdAt' | 'updatedAt'>
) => {
  const now = Timestamp.now();
  const docRef = await addDoc(
    collection(db, 'recipes'),
    stripUndefinedFields({
      ...recipeData,
      createdAt: now,
      updatedAt: now,
    })
  );
  return docRef.id;
};

export const updateRecipe = async (
  recipeId: string,
  updates: Partial<Recipe>
) => {
  const recipeRef = doc(db, 'recipes', recipeId);
  await updateDoc(
    recipeRef,
    stripUndefinedFields({
      ...updates,
      updatedAt: Timestamp.now(),
    })
  );
};

export const deleteRecipe = async (recipeId: string) => {
  const recipeRef = doc(db, 'recipes', recipeId);
  await deleteDoc(recipeRef);
};

export const getRecipe = async (recipeId: string): Promise<Recipe | null> => {
  const recipeRef = doc(db, 'recipes', recipeId);
  const recipeDoc = await getDoc(recipeRef);

  if (recipeDoc.exists()) {
    return normalizeRecipe(
      recipeDoc.data() as Record<string, unknown>,
      recipeDoc.id
    );
  }

  return null;
};

export const getAllRecipes = async (): Promise<Recipe[]> => {
  const recipesRef = collection(db, 'recipes');
  const q = query(recipesRef, orderBy('updatedAt', 'desc'));
  const querySnapshot = await getDocs(q);

  return querySnapshot.docs.map(d =>
    normalizeRecipe(d.data() as Record<string, unknown>, d.id)
  );
};

const getRecipesByCategory = async (category: string): Promise<Recipe[]> => {
  const recipesRef = collection(db, 'recipes');
  const q = query(
    recipesRef,
    where('category', '==', category),
    orderBy('updatedAt', 'desc')
  );
  const querySnapshot = await getDocs(q);

  return querySnapshot.docs.map(d =>
    normalizeRecipe(d.data() as Record<string, unknown>, d.id)
  );
};

export const searchRecipes = async (searchTerm: string): Promise<Recipe[]> => {
  const recipesRef = collection(db, 'recipes');
  const querySnapshot = await getDocs(recipesRef);

  const recipes = querySnapshot.docs.map(d =>
    normalizeRecipe(d.data() as Record<string, unknown>, d.id)
  );

  const term = searchTerm.toLowerCase();
  return recipes.filter(
    recipe =>
      (recipe.name ?? '').toLowerCase().includes(term) ||
      (recipe.category ?? '').toLowerCase().includes(term) ||
      (recipe.ingredients ?? []).some((ingredient: string) =>
        ingredient.toLowerCase().includes(term)
      )
  );
};
