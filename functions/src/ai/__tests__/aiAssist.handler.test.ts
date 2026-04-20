import { describe, expect, it, vi } from 'vitest';

import { createAiAssistHandler } from '../../handlers';

describe('aiAssist handler', () => {
  it('returns cached response when available', async () => {
    const handler = createAiAssistHandler({
      db: {} as any,
      model: 'x',
      dailyLimit: 20,
      clientFactory: () => ({ responses: { create: vi.fn() } }) as any,
      buildPrompt: () => 'prompt',
      sanitizeOutput: (x) => x,
      fallbackContent: () => 'fallback',
      getAiCache: async () => 'cached text',
      setAiCache: vi.fn(async () => undefined),
      promptHash: () => 'hash',
      incrementAiUsage: async () => 1,
    });

    const res = await handler({ auth: { uid: 'u1' }, data: { useCase: 'simplify', payload: { text: 'abc' } } });
    expect(res).toEqual({ content: 'cached text', source: 'cache' });
  });

  it('falls back when openai call fails', async () => {
    const handler = createAiAssistHandler({
      db: {} as any,
      model: 'x',
      dailyLimit: 20,
      clientFactory: () => ({
        responses: {
          create: vi.fn(async () => {
            throw new Error('boom');
          }),
        },
      }) as any,
      buildPrompt: () => 'prompt',
      sanitizeOutput: (x) => x,
      fallbackContent: () => 'fallback content',
      getAiCache: async () => null,
      setAiCache: vi.fn(async () => undefined),
      promptHash: () => 'hash',
      incrementAiUsage: async () => 1,
    });

    const res = await handler({ auth: { uid: 'u1' }, data: { useCase: 'story', payload: { topic: 'kindness' } } });
    expect(res.content).toBe('fallback content');
    expect(res.source).toBe('fallback');
  });

  it('throws unauthenticated when no auth uid', async () => {
    const handler = createAiAssistHandler({
      db: {} as any,
      model: 'x',
      dailyLimit: 20,
      clientFactory: () => ({ responses: { create: vi.fn() } }) as any,
      buildPrompt: () => 'prompt',
      sanitizeOutput: (x) => x,
      fallbackContent: () => 'fallback',
      getAiCache: async () => null,
      setAiCache: vi.fn(async () => undefined),
      promptHash: () => 'hash',
      incrementAiUsage: async () => 1,
    });

    await expect(handler({ data: { useCase: 'story', payload: {} } })).rejects.toMatchObject({
      code: 'unauthenticated',
    });
  });

  it('throws invalid-argument on bad payload', async () => {
    const handler = createAiAssistHandler({
      db: {} as any,
      model: 'x',
      dailyLimit: 20,
      clientFactory: () => ({ responses: { create: vi.fn() } }) as any,
      buildPrompt: () => 'prompt',
      sanitizeOutput: (x) => x,
      fallbackContent: () => 'fallback',
      getAiCache: async () => null,
      setAiCache: vi.fn(async () => undefined),
      promptHash: () => 'hash',
      incrementAiUsage: async () => 1,
    });

    await expect(handler({ auth: { uid: 'u1' }, data: { useCase: 'unknown', payload: {} } })).rejects.toMatchObject({
      code: 'invalid-argument',
    });
  });

  it('throws resource-exhausted when usage limit is exceeded', async () => {
    const handler = createAiAssistHandler({
      db: {} as any,
      model: 'x',
      dailyLimit: 20,
      clientFactory: () => ({ responses: { create: vi.fn() } }) as any,
      buildPrompt: () => 'prompt',
      sanitizeOutput: (x) => x,
      fallbackContent: () => 'fallback',
      getAiCache: async () => null,
      setAiCache: vi.fn(async () => undefined),
      promptHash: () => 'hash',
      incrementAiUsage: async () => 21,
    });

    await expect(
      handler({ auth: { uid: 'u1' }, data: { useCase: 'story', payload: { topic: 'kindness' } } }),
    ).rejects.toMatchObject({ code: 'resource-exhausted' });
  });
});

