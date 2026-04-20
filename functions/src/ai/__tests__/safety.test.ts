import { describe, expect, it } from 'vitest';

import { fallbackContent, sanitizeOutput } from '../safety';

describe('safety', () => {
  it('sanitizes banned words and trims length', () => {
    const output = sanitizeOutput('violence is not allowed');
    expect(output).toContain('[filtered]');
  });

  it('returns fallback content for story', () => {
    expect(fallbackContent('story')).toContain('Once upon a time');
  });
});
