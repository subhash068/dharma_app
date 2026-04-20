export function buildPrompt(useCase: string, payload: Record<string, unknown>): string {
  const base = [
    'You are a child-safe cultural learning assistant.',
    'Keep tone warm, simple, and age-appropriate (4-12).',
    'No fear, violence, stereotypes, adult content, or harmful instructions.',
    'Keep output concise and practical.',
  ].join(' ');

  switch (useCase) {
    case 'story':
      return `${base} Create a short moral story. Context: ${JSON.stringify(payload)}.`;
    case 'simplify':
      return `${base} Simplify this for a child: ${JSON.stringify(payload)}.`;
    case 'quiz':
      return `${base} Create 5 MCQ questions with answers. Context: ${JSON.stringify(payload)}.`;
    case 'moral':
      return `${base} Explain the moral in 4 short bullet points. Context: ${JSON.stringify(payload)}.`;
    case 'translate':
      return `${base} Translate preserving meaning and simplicity. Context: ${JSON.stringify(payload)}.`;
    default:
      return `${base} Help the child learn values gently.`;
  }
}
