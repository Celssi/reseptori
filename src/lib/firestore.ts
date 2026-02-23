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
import { Recipe, User } from '@/types';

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

export const getUser = async (email: string): Promise<User | null> => {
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
  const docRef = await addDoc(collection(db, 'recipes'), {
    ...recipeData,
    createdAt: now,
    updatedAt: now,
  });
  return docRef.id;
};

export const updateRecipe = async (
  recipeId: string,
  updates: Partial<Recipe>
) => {
  const recipeRef = doc(db, 'recipes', recipeId);
  await updateDoc(recipeRef, {
    ...updates,
    updatedAt: Timestamp.now(),
  });
};

export const deleteRecipe = async (recipeId: string) => {
  const recipeRef = doc(db, 'recipes', recipeId);
  await deleteDoc(recipeRef);
};

export const getRecipe = async (recipeId: string): Promise<Recipe | null> => {
  const recipeRef = doc(db, 'recipes', recipeId);
  const recipeDoc = await getDoc(recipeRef);

  if (recipeDoc.exists()) {
    return {
      id: recipeDoc.id,
      ...recipeDoc.data(),
    } as Recipe;
  }

  return null;
};

export const getAllRecipes = async (): Promise<Recipe[]> => {
  const recipesRef = collection(db, 'recipes');
  const q = query(recipesRef, orderBy('updatedAt', 'desc'));
  const querySnapshot = await getDocs(q);

  return querySnapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data(),
  })) as Recipe[];
};

export const getRecipesByCategory = async (
  category: string
): Promise<Recipe[]> => {
  const recipesRef = collection(db, 'recipes');
  const q = query(
    recipesRef,
    where('category', '==', category),
    orderBy('updatedAt', 'desc')
  );
  const querySnapshot = await getDocs(q);

  return querySnapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data(),
  })) as Recipe[];
};

export const searchRecipes = async (searchTerm: string): Promise<Recipe[]> => {
  const recipesRef = collection(db, 'recipes');
  const querySnapshot = await getDocs(recipesRef);

  const recipes = querySnapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data(),
  })) as Recipe[];

  return recipes.filter(
    recipe =>
      recipe.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      recipe.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
      recipe.ingredients.some(ingredient =>
        ingredient.toLowerCase().includes(searchTerm.toLowerCase())
      )
  );
};
