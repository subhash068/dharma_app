import { HttpsError } from 'firebase-functions/v2/https';

import { aiRequestSchema, moderationSchema, playPurchaseSchema } from './shared/schemas';

type CallableRequest = {
  auth?: { uid?: string } | null;
  data?: any;
};

type FirestoreLike = {
  collection: (name: string) => {
    doc: (id: string) => {
      get: () => Promise<{ exists: boolean; data: () => any }>;
      set: (data: any, options?: any) => Promise<unknown>;
    };
    add: (data: any) => Promise<unknown>;
  };
};

type OpenAiClient = {
  responses: {
    create: (payload: any) => Promise<{ output_text?: string }>;
  };
};

export type AiAssistDeps = {
  db: FirestoreLike;
  model: string;
  dailyLimit: number;
  clientFactory: () => OpenAiClient;
  buildPrompt: (useCase: string, payload: Record<string, unknown>) => string;
  sanitizeOutput: (text: string) => string;
  fallbackContent: (useCase: string) => string;
  getAiCache: (hash: string) => Promise<string | null>;
  setAiCache: (hash: string, response: string) => Promise<void>;
  promptHash: (input: unknown) => string;
  incrementAiUsage: (uid: string) => Promise<number>;
};

export type ModerateDeps = {
  db: FirestoreLike;
  assertAdmin: (uid: string) => Promise<void>;
  serverTimestamp: () => unknown;
  deleteField: () => unknown;
};

export type VerifyPlayPurchaseDeps = {
  assertParent: (uid: string) => Promise<void>;
  verifyWithGooglePlay: (payload: {
    packageName: string;
    productId: string;
    purchaseToken: string;
  }) => Promise<{ verified: boolean; orderId?: string | null; purchaseState?: number | null }>;
  setPremium: (uid: string, meta: { productId: string; orderId?: string | null }) => Promise<void>;
};

export function createAiAssistHandler(deps: AiAssistDeps) {
  return async (request: CallableRequest) => {
    if (!request.auth?.uid) {
      throw new HttpsError('unauthenticated', 'Authentication required');
    }

    const parsed = aiRequestSchema.safeParse(request.data);
    if (!parsed.success) {
      throw new HttpsError('invalid-argument', parsed.error.message);
    }

    const usage = await deps.incrementAiUsage(request.auth.uid);
    if (usage > deps.dailyLimit) {
      throw new HttpsError('resource-exhausted', 'Daily AI limit reached');
    }

    const { useCase, payload } = parsed.data;
    const hash = deps.promptHash({ useCase, payload });

    const cached = await deps.getAiCache(hash);
    if (cached) {
      return { content: cached, source: 'cache' };
    }

    const prompt = deps.buildPrompt(useCase, payload);

    try {
      const completion = await deps.clientFactory().responses.create({
        model: deps.model,
        input: prompt,
        temperature: 0.4,
        max_output_tokens: 500,
      });

      const raw = completion.output_text || deps.fallbackContent(useCase);
      const safe = deps.sanitizeOutput(raw);
      await deps.setAiCache(hash, safe);

      return { content: safe, source: 'openai' };
    } catch (error) {
      const fallback = deps.fallbackContent(useCase);
      return { content: fallback, source: 'fallback', error: String(error) };
    }
  };
}

export function createModerateContentHandler(deps: ModerateDeps) {
  return async (request: CallableRequest) => {
    if (!request.auth?.uid) {
      throw new HttpsError('unauthenticated', 'Authentication required');
    }

    await deps.assertAdmin(request.auth.uid);

    const parsed = moderationSchema.safeParse(request.data);
    if (!parsed.success) {
      throw new HttpsError('invalid-argument', parsed.error.message);
    }

    const { queueId, action, rejectionReason } = parsed.data;
    const queueRef = deps.db.collection('moderation_queue').doc(queueId);
    const queueDoc = await queueRef.get();

    if (!queueDoc.exists) {
      throw new HttpsError('not-found', 'Moderation item not found');
    }

    const queueData = queueDoc.data() as Record<string, unknown>;
    if (queueData.status !== 'pending') {
      throw new HttpsError('failed-precondition', 'Only pending items can be reviewed');
    }

    const targetCollection = queueData.target_collection as string | undefined;
    const targetDocId = (queueData.target_doc_id as string | undefined) ?? queueId;
    const proposedData = (queueData.proposed_data as Record<string, unknown> | undefined) ?? {};

    if (action === 'approve') {
      if (!targetCollection) {
        throw new HttpsError('invalid-argument', 'Missing target collection');
      }

      await deps.db.collection(targetCollection).doc(targetDocId).set(
        {
          ...proposedData,
          updated_at: deps.serverTimestamp(),
          updated_by: request.auth.uid,
        },
        { merge: true },
      );
    }

    await queueRef.set(
      {
        status: action === 'approve' ? 'approved' : 'rejected',
        reviewed_by: request.auth.uid,
        reviewed_at: deps.serverTimestamp(),
        rejection_reason: action === 'reject' ? (rejectionReason ?? '') : deps.deleteField(),
      },
      { merge: true },
    );

    await deps.db.collection('audit_logs').add({
      action: `moderation_${action}`,
      queue_id: queueId,
      target_collection: targetCollection ?? null,
      target_doc_id: targetDocId,
      performed_by: request.auth.uid,
      created_at: deps.serverTimestamp(),
    });

    return { success: true, action };
  };
}

export function createVerifyPlayPurchaseHandler(deps: VerifyPlayPurchaseDeps) {
  return async (request: CallableRequest) => {
    if (!request.auth?.uid) {
      throw new HttpsError('unauthenticated', 'Authentication required');
    }

    await deps.assertParent(request.auth.uid);

    const parsed = playPurchaseSchema.safeParse(request.data);
    if (!parsed.success) {
      throw new HttpsError('invalid-argument', parsed.error.message);
    }

    const { packageName, productId, purchaseToken } = parsed.data;
    const verifyResult = await deps.verifyWithGooglePlay({ packageName, productId, purchaseToken });

    if (!verifyResult.verified) {
      throw new HttpsError('permission-denied', 'Play purchase verification failed');
    }

    await deps.setPremium(request.auth.uid, { productId, orderId: verifyResult.orderId });
    return { success: true, verified: true, productId, orderId: verifyResult.orderId ?? null };
  };
}
