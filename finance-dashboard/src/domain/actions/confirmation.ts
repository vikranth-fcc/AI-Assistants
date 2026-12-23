// The only way to make a ConfirmedAction. Lint allows `createConfirmedAction` to be imported by
// src/components/ConfirmStep.tsx alone, after the user has confirmed and the check has run again.
import type { ConfirmedAction } from '@/domain/types';

const issued = new WeakSet<object>();

export function createConfirmedAction(type: string, input: unknown): ConfirmedAction {
  const action = Object.freeze({ type, input }) as unknown as ConfirmedAction;
  issued.add(action);
  return action;
}

/** True only for an action made by createConfirmedAction, never for a look-alike object. */
export function isConfirmedAction(value: unknown): value is ConfirmedAction {
  return typeof value === 'object' && value !== null && issued.has(value);
}
