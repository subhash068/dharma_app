import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { setGlobalOptions } from 'firebase-functions/v2';
import { initializeApp } from 'firebase-admin/app';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import { getMessaging } from 'firebase-admin/messaging';
import { GoogleAuth } from 'google-auth-library';
import OpenAI from 'openai';

import {
  createAiAssistHandler,
  createModerateContentHandler,
  createVerifyPlayPurchaseHandler,
} from './handlers';
import { buildPrompt } from './ai/prompts';
import { fallbackContent, sanitizeOutput } from './ai/safety';
import { getAiCache, incrementAiUsage, promptHash, setAiCache } from './ai/cache';

initializeApp();
setGlobalOptions({ region: 'asia-south1', maxInstances: 20 });

const db = getFirestore();
const MODEL = process.env.OPENAI_MODEL ?? 'gpt-4.1-mini';
const DAILY_LIMIT = Number(process.env.AI_DAILY_LIMIT ?? 20);
const PLAY_ALLOWED_PRODUCTS = (process.env.PLAY_ALLOWED_PRODUCT_IDS ?? '')
  .split(',')
  .map((x) => x.trim())
  .filter(Boolean);

async function assertAdmin(uid: string): Promise<void> {
  const userDoc = await db.collection('users').doc(uid).get();
  if (userDoc.data()?.role !== 'admin') {
    throw new HttpsError('permission-denied', 'Admin only');
  }
}

async function assertParent(uid: string): Promise<void> {
  const userDoc = await db.collection('users').doc(uid).get();
  if (userDoc.data()?.role !== 'parent') {
    throw new HttpsError('permission-denied', 'Parent account required');
  }
}

async function verifyWithGooglePlay(payload: {
  packageName: string;
  productId: string;
  purchaseToken: string;
}): Promise<{ verified: boolean; orderId?: string | null; purchaseState?: number | null }> {
  if (PLAY_ALLOWED_PRODUCTS.length > 0 && !PLAY_ALLOWED_PRODUCTS.includes(payload.productId)) {
    return { verified: false };
  }

  const serviceAccountJson = process.env.GOOGLE_SERVICE_ACCOUNT_JSON;
  if (!serviceAccountJson) {
    throw new HttpsError('failed-precondition', 'Missing GOOGLE_SERVICE_ACCOUNT_JSON');
  }

  const credentials = JSON.parse(serviceAccountJson);
  const auth = new GoogleAuth({
    credentials,
    scopes: ['https://www.googleapis.com/auth/androidpublisher'],
  });
  const client = await auth.getClient();
  const accessTokenResponse = await client.getAccessToken();
  const accessToken = accessTokenResponse?.token;
  if (!accessToken) {
    throw new HttpsError('failed-precondition', 'Could not fetch Google access token');
  }

  const endpoint =
    `https://androidpublisher.googleapis.com/androidpublisher/v3/applications/${encodeURIComponent(payload.packageName)}` +
    `/purchases/products/${encodeURIComponent(payload.productId)}/tokens/${encodeURIComponent(payload.purchaseToken)}`;

  const response = await fetch(endpoint, {
    method: 'GET',
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!response.ok) {
    return { verified: false };
  }

  const body = (await response.json()) as { orderId?: string; purchaseState?: number };
  const purchaseState = body.purchaseState ?? null;
  const isVerified = purchaseState === 0;
  return {
    verified: isVerified,
    orderId: body.orderId ?? null,
    purchaseState,
  };
}

async function setPremium(uid: string, meta: { productId: string; orderId?: string | null }) {
  await db.collection('users').doc(uid).set(
    {
      is_premium: true,
      premium_product_id: meta.productId,
      premium_order_id: meta.orderId ?? null,
      premium_updated_at: FieldValue.serverTimestamp(),
    },
    { merge: true },
  );
}

function client(): OpenAI {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new HttpsError('failed-precondition', 'Missing OpenAI API key');
  }
  return new OpenAI({ apiKey });
}

const aiAssistHandler = createAiAssistHandler({
  db,
  model: MODEL,
  dailyLimit: DAILY_LIMIT,
  clientFactory: client,
  buildPrompt,
  sanitizeOutput,
  fallbackContent,
  getAiCache,
  setAiCache,
  promptHash,
  incrementAiUsage,
});

const moderateContentHandler = createModerateContentHandler({
  db,
  assertAdmin,
  serverTimestamp: () => FieldValue.serverTimestamp(),
  deleteField: () => FieldValue.delete(),
});

const verifyPlayPurchaseHandler = createVerifyPlayPurchaseHandler({
  assertParent,
  verifyWithGooglePlay,
  setPremium,
});

export const aiAssist = onCall(async (request) => aiAssistHandler(request));

export const moderateContent = onCall(async (request) => moderateContentHandler(request));
export const verifyPlayPurchase = onCall(async (request) => verifyPlayPurchaseHandler(request));

export const registerDeviceToken = onCall(async (request) => {
  if (!request.auth?.uid) {
    throw new HttpsError('unauthenticated', 'Authentication required');
  }

  const token = request.data?.token;
  if (typeof token !== 'string' || token.length < 20) {
    throw new HttpsError('invalid-argument', 'Invalid FCM token');
  }

  await db
    .collection('users')
    .doc(request.auth.uid)
    .set({ fcm_tokens: FieldValue.arrayUnion(token), updated_at: FieldValue.serverTimestamp() }, { merge: true });

  return { success: true };
});

export const sendDailyReminder = onCall(async (request) => {
  if (!request.auth?.uid) {
    throw new HttpsError('unauthenticated', 'Authentication required');
  }

  await assertAdmin(request.auth.uid);

  const targetUserId = request.data?.userId;
  if (typeof targetUserId !== 'string') {
    throw new HttpsError('invalid-argument', 'Missing target userId');
  }

  const targetDoc = await db.collection('users').doc(targetUserId).get();
  const tokens = (targetDoc.data()?.fcm_tokens as string[] | undefined) ?? [];

  if (tokens.length === 0) {
    return { success: false, reason: 'No tokens registered' };
  }

  const message = {
    tokens,
    notification: {
      title: 'Roots Daily Ritual',
      body: 'Time for your 5-minute family ritual.',
    },
  };

  const response = await getMessaging().sendEachForMulticast(message);
  return { success: true, sent: response.successCount, failed: response.failureCount };
});
