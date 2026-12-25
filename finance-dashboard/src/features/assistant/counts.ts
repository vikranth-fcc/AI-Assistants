// How many answers came from rules and how many from AI (docs/10-programming-first.md). Two
// numbers on this device: never the question, the answer or who asked.
export const COUNTS_KEY = 'finance-dashboard.assistant-counts.v1';

export interface AnswerCounts {
  readonly rules: number;
  readonly ai: number;
}

const asCount = (value: unknown): number =>
  typeof value === 'number' && Number.isSafeInteger(value) && value >= 0 ? value : 0;

/** Reads stored counts. Anything that is not a count starts at zero. */
export function parseCounts(raw: string | null): AnswerCounts {
  let stored: Partial<Record<keyof AnswerCounts, unknown>> = {};
  try {
    const data: unknown = JSON.parse(raw ?? '{}');
    if (typeof data === 'object' && data !== null) stored = data;
  } catch {
    // Not valid JSON: start again.
  }
  return { rules: asCount(stored.rules), ai: asCount(stored.ai) };
}
