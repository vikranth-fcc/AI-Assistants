import { useEffect, useRef, useState, type RefObject } from 'react';
import type { ActionType } from '@/domain/actions/types';
import { useActions, type ReadyReview } from './actionsContext';

export interface Proposal {
  /** Set when the check passed: show ActionReview. */
  readonly review: ReadyReview | null;
  /** Set when the check refused: show the reason. */
  readonly refusal: string | null;
  readonly busy: boolean;
  readonly propose: (type: ActionType, input: unknown) => void;
  /** Back to the form, after Cancel. */
  readonly clear: () => void;
}

/** Proposes a change from a form: the first check, then the summary or the reason it is refused. */
export function useProposal(): Proposal {
  const actions = useActions();
  const [review, setReview] = useState<ReadyReview | null>(null);
  const [refusal, setRefusal] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  return {
    review,
    refusal,
    busy,
    propose: (type, input) => {
      if (busy) return;
      setBusy(true);
      setRefusal(null);
      void actions
        .review(type, input)
        .then((r) => {
          if (r.status === 'ready') setReview(r);
          else setRefusal(r.reason);
        })
        .finally(() => {
          setBusy(false);
        });
    },
    clear: () => {
      setReview(null);
      setRefusal(null);
    },
  };
}

/**
 * Put the ref on the form a proposal came from. When the user goes back from the summary, focus
 * returns to the form's first button, so the keyboard stays in the drawer.
 */
export function useFocusOnReturn(review: ReadyReview | null): RefObject<HTMLDivElement | null> {
  const formRef = useRef<HTMLDivElement>(null);
  const reviewed = useRef(false);
  useEffect(() => {
    if (review) reviewed.current = true;
    else if (reviewed.current) formRef.current?.querySelector('button')?.focus();
  }, [review]);
  return formRef;
}
