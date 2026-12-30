import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import { getDefaultAdminApp } from '@/lib/firebase-admin';

const SCRAPE_DAILY_LIMIT = 30;

const helsinkiDateFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Europe/Helsinki',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

export class DailyScrapeQuotaExceededError extends Error {
  constructor() {
    super('Päivittäinen reseptihaku on täynnä. Kokeile huomenna uudelleen.');
    this.name = 'DailyScrapeQuotaExceededError';
  }
}

/** Reserves one recipe scrape for today. Admin SDK only. */
export async function consumeScrapeSlot(email: string): Promise<void> {
  const date = helsinkiDateFormatter.format(new Date());
  const db = getFirestore(getDefaultAdminApp());
  const ref = db.collection('reseptoriGeminiUsage').doc(`${email}_${date}`);

  await db.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    const used = snap.exists ? Number(snap.data()?.scrapeCount ?? 0) : 0;
    if (used >= SCRAPE_DAILY_LIMIT) {
      throw new DailyScrapeQuotaExceededError();
    }
    tx.set(
      ref,
      {
        email,
        date,
        scrapeCount: used + 1,
        updatedAt: FieldValue.serverTimestamp(),
      },
      { merge: true },
    );
  });
}
