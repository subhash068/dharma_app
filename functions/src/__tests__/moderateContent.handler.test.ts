import { describe, expect, it, vi } from 'vitest';
import { HttpsError } from 'firebase-functions/v2/https';

import { createModerateContentHandler } from '../handlers';

function fakeDb(queueData: any) {
  const calls: any[] = [];

  return {
    calls,
    instance: {
      collection: (name: string) => ({
        doc: (id: string) => ({
          get: async () => {
            if (name === 'moderation_queue') {
              return { exists: true, data: () => queueData };
            }
            return { exists: false, data: () => null };
          },
          set: async (payload: any) => {
            calls.push({ type: 'setDoc', name, id, payload });
          },
        }),
        add: async (payload: any) => {
          calls.push({ type: 'addDoc', name, payload });
        },
      }),
    },
  };
}

function fakeDbNotFound() {
  return {
    instance: {
      collection: () => ({
        doc: () => ({
          get: async () => ({ exists: false, data: () => null }),
          set: async () => undefined,
        }),
        add: async () => undefined,
      }),
    },
  };
}

describe('moderateContent handler', () => {
  it('approves queue item and writes target doc + audit log', async () => {
    const { instance, calls } = fakeDb({
      status: 'pending',
      target_collection: 'stories_metadata',
      target_doc_id: 'story1',
      proposed_data: { title: 'A' },
    });

    const handler = createModerateContentHandler({
      db: instance as any,
      assertAdmin: vi.fn(async () => undefined),
      serverTimestamp: () => 'ts',
      deleteField: () => '__delete__',
    });

    const res = await handler({
      auth: { uid: 'admin1' },
      data: { queueId: 'q1', action: 'approve' },
    });

    expect(res).toEqual({ success: true, action: 'approve' });
    expect(calls.some((c) => c.type === 'setDoc' && c.name === 'stories_metadata')).toBe(true);
    expect(calls.some((c) => c.type === 'addDoc' && c.name === 'audit_logs')).toBe(true);
  });

  it('throws unauthenticated when no auth uid', async () => {
    const { instance } = fakeDb({
      status: 'pending',
      target_collection: 'stories_metadata',
      proposed_data: { title: 'A' },
    });

    const handler = createModerateContentHandler({
      db: instance as any,
      assertAdmin: vi.fn(async () => undefined),
      serverTimestamp: () => 'ts',
      deleteField: () => '__delete__',
    });

    await expect(handler({ data: { queueId: 'q1', action: 'approve' } })).rejects.toMatchObject({
      code: 'unauthenticated',
    });
  });

  it('throws invalid-argument for bad action', async () => {
    const { instance } = fakeDb({
      status: 'pending',
      target_collection: 'stories_metadata',
      proposed_data: { title: 'A' },
    });

    const handler = createModerateContentHandler({
      db: instance as any,
      assertAdmin: vi.fn(async () => undefined),
      serverTimestamp: () => 'ts',
      deleteField: () => '__delete__',
    });

    await expect(
      handler({ auth: { uid: 'admin1' }, data: { queueId: 'q1', action: 'unknown' } }),
    ).rejects.toMatchObject({ code: 'invalid-argument' });
  });

  it('throws failed-precondition for non-pending items', async () => {
    const { instance } = fakeDb({
      status: 'approved',
      target_collection: 'stories_metadata',
      proposed_data: { title: 'A' },
    });

    const handler = createModerateContentHandler({
      db: instance as any,
      assertAdmin: vi.fn(async () => undefined),
      serverTimestamp: () => 'ts',
      deleteField: () => '__delete__',
    });

    await expect(
      handler({ auth: { uid: 'admin1' }, data: { queueId: 'q1', action: 'approve' } }),
    ).rejects.toMatchObject({ code: 'failed-precondition' });
  });

  it('throws not-found when queue item is missing', async () => {
    const { instance } = fakeDbNotFound();
    const handler = createModerateContentHandler({
      db: instance as any,
      assertAdmin: vi.fn(async () => undefined),
      serverTimestamp: () => 'ts',
      deleteField: () => '__delete__',
    });

    await expect(
      handler({ auth: { uid: 'admin1' }, data: { queueId: 'q1', action: 'approve' } }),
    ).rejects.toMatchObject({ code: 'not-found' });
  });
});

