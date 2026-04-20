import crypto from 'node:crypto';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';

let db: ReturnType<typeof getFirestore> | undefined;
function getDb() {
  if (!db) db = getFirestore();
  return db;
}

export function promptHash(input: unknown): string {
  return crypto.createHash('sha256').update(JSON.stringify(input)).digest('hex');
}

export async function getAiCache(hash: string): Promise<string | null> {
  const snap = await getDb().collection('ai_cache').where('prompt_hash', '==', hash).limit(1).get();
  if (snap.empty) return null;
  return snap.docs[0].data().response as string;
}

export async function setAiCache(hash: string, response: string): Promise<void> {
  await getDb().collection('ai_cache').add({
    prompt_hash: hash,
    response,
    created_at: FieldValue.serverTimestamp(),
  });
}

export async function incrementAiUsage(uid: string): Promise<number> {
  const ref = getDb().collection('user_progress').doc(uid);
  const snap = await ref.get();
  const current = (snap.data()?.ai_calls_today as number | undefined) ?? 0;
  const next = current + 1;
  await ref.set({ ai_calls_today: next, updated_at: FieldValue.serverTimestamp() }, { merge: true });
  return next;
}
