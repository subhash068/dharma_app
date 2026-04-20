export const bannedPatterns = [
  /violence/gi,
  /hate/gi,
  /self-harm/gi,
  /adult content/gi,
];

export function sanitizeOutput(text: string): string {
  let output = text.trim();
  for (const pattern of bannedPatterns) {
    output = output.replace(pattern, '[filtered]');
  }

  if (output.length > 1200) {
    output = `${output.slice(0, 1197)}...`;
  }

  return output;
}

export function fallbackContent(useCase: string): string {
  switch (useCase) {
    case 'story':
      return 'Once upon a time, a child learned kindness by helping others every day.';
    case 'quiz':
      return '1) What value did the hero show? 2) Why is gratitude important?';
    case 'translate':
      return 'Translation unavailable right now. Please try again soon.';
    default:
      return 'Let us learn one small good habit today: be kind, be calm, be grateful.';
  }
}
