import { useMemo, useState, type ReactNode } from 'react';
import { COUNTS_KEY, parseCounts, type AnswerCounts } from './counts';
import { AnswerCountsContext, type CountedAnswers } from './countsContext';

type Store = Pick<Storage, 'getItem' | 'setItem'>;

interface Props {
  readonly children: ReactNode;
  /** Where the counts are kept. Defaults to this device's local storage. */
  readonly storage?: Store;
}

/** The storage itself can be blocked, so every use of it may fail. */
function load(storage: Store | undefined): AnswerCounts {
  try {
    return parseCounts((storage ?? window.localStorage).getItem(COUNTS_KEY));
  } catch {
    return parseCounts(null);
  }
}

function save(storage: Store | undefined, counts: AnswerCounts): void {
  try {
    (storage ?? window.localStorage).setItem(COUNTS_KEY, JSON.stringify(counts));
  } catch {
    // The counts then last until the page closes.
  }
}

export function AnswerCountsProvider({ children, storage }: Props) {
  const [counts, setCounts] = useState<AnswerCounts>(() => load(storage));
  const value = useMemo<CountedAnswers>(
    () => ({
      counts,
      add: (by) => {
        // Read again first, so another open tab's answers are kept.
        const now = load(storage);
        const next = { ...now, [by]: Math.max(now[by], counts[by]) + 1 };
        save(storage, next);
        setCounts(next);
      },
    }),
    [counts, storage],
  );
  return <AnswerCountsContext.Provider value={value}>{children}</AnswerCountsContext.Provider>;
}
