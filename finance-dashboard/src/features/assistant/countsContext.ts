import { createContext, useContext } from 'react';
import type { AnswerCounts } from './counts';

export interface CountedAnswers {
  readonly counts: AnswerCounts;
  readonly add: (by: keyof AnswerCounts) => void;
}

export const AnswerCountsContext = createContext<CountedAnswers | null>(null);

export function useAnswerCounts(): CountedAnswers {
  const value = useContext(AnswerCountsContext);
  if (!value) throw new Error('useAnswerCounts must be used inside AnswerCountsProvider');
  return value;
}
