import { describe, expect, it } from 'vitest';

import { buildPrompt } from '../prompts';

describe('buildPrompt', () => {
  it('builds simplify prompt with safety constraints', () => {
    const prompt = buildPrompt('simplify', { text: 'complex text', age: 6 });
    expect(prompt).toContain('child-safe');
    expect(prompt).toContain('Simplify');
    expect(prompt).toContain('age-appropriate');
  });
});
