import { Timestamp } from 'firebase/firestore';

export interface RecipeComponent {
  name: string;
  ingredients: string[];
  steps: string[];
}

export interface Recipe {
  id: string;
  name: string;
  category: string;
  ingredients: string[];
  steps: string[];
  components?: RecipeComponent[]; // New: multiple recipe components
  createdBy: string; // user ID
  createdAt: Timestamp;
  updatedAt: Timestamp;
  servings?: number;
  prepMinutes?: number;
  cookMinutes?: number;
  notes?: string;
}

export interface User {
  id: string;
  email: string;
  displayName: string;
  photoURL: string | null;
  createdAt: Timestamp;
}

export type ViewMode = 'list' | 'editor' | 'viewer' | 'profile';
