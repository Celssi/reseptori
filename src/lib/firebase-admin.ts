import { getApps, initializeApp, type App } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';

const DEFAULT_APP_NAME = '[DEFAULT]';
const PAPERI_APP_NAME = 'paperi';
const PAPERI_PROJECT_ID = 'paperi-d7ef4';

function findApp(name: string): App | undefined {
  return getApps().find(app => app.name === name);
}

/** Reseptori's own project. */
export function getDefaultAdminApp(): App {
  const existing = findApp(DEFAULT_APP_NAME);
  if (existing) return existing;

  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  if (!projectId) {
    throw new Error(
      'NEXT_PUBLIC_FIREBASE_PROJECT_ID is required for Firebase Admin'
    );
  }

  // Use Application Default Credentials (works on Cloud Run, GCE, etc.)
  // For local dev with key file, set GOOGLE_APPLICATION_CREDENTIALS
  return initializeApp({ projectId });
}

/**
 * Firestore of the Paperi app. The same credentials need roles/datastore.user
 * in Paperi's project. This bypasses Paperi's security rules, so callers must
 * enforce them.
 */
export function getPaperiFirestore() {
  return getFirestore(
    findApp(PAPERI_APP_NAME) ??
      initializeApp({ projectId: PAPERI_PROJECT_ID }, PAPERI_APP_NAME)
  );
}

export async function verifyIdToken(token: string) {
  return getAuth(getDefaultAdminApp()).verifyIdToken(token);
}
