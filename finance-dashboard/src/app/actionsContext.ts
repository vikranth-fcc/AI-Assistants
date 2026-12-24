import { createContext, useContext } from 'react';
import type { Review } from '@/domain/actions/runner';
import type { ActionType } from '@/domain/actions/types';
import type { ActionResult, ConfirmedAction, Role } from '@/domain/types';

export type ReadyReview = Extract<Review, { status: 'ready' }>;

/** How screens make a change. Every step goes through src/domain/actions. */
export interface Actions {
  /** The role the user is acting in. */
  readonly role: Role;
  /** True while the app shows sample data. */
  readonly sample: boolean;
  /** Checks a proposal and describes what will change. */
  review(type: ActionType, input: unknown): Promise<Review>;
  /** Checks again over fresh data, after the user confirms. */
  recheck(review: ReadyReview): Promise<string | null>;
  /** Makes the confirmed change. Screens reload when it is done. */
  confirm(action: ConfirmedAction): Promise<ActionResult>;
  /** The user cancelled. Nothing changes; the log records it. */
  cancel(review: ReadyReview): Promise<void>;
  /** Sample data only: undoes the latest change. Null in live use. */
  readonly undo: (() => Promise<ActionResult>) | null;
  /** Sample data only: true when there is a change to undo. */
  canUndo(): boolean;
}

export const ActionsContext = createContext<Actions | null>(null);

export function useActions(): Actions {
  const actions = useContext(ActionsContext);
  if (!actions) throw new Error('useActions must be used inside ActionsProvider');
  return actions;
}

/** Goes up by one after each change, so sections load their data again. */
export const DataVersionContext = createContext(0);

export const useDataVersion = (): number => useContext(DataVersionContext);
