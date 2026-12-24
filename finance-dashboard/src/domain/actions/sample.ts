// Runs a confirmed action on sample data. SampleDataService holds the data; this decides what
// changes, so every change still comes from src/domain/actions.
import type { ActionResult, NewActivityEntry } from '@/domain/types';
import { t } from '@/i18n';
import { claimConfirmedAction } from './confirmation';
import { asFields, asText, inputId } from './parse';
import { applyAction } from './registry';
import { readConfirmedInput } from './runner';
import type { ActionState } from './types';

export interface SampleRun {
  readonly result: ActionResult;
  /** The log entry, or null when the call did not even carry a readable request. */
  readonly entry: NewActivityEntry | null;
  /** The new state, when the action was done. */
  readonly next: ActionState | null;
  readonly undoable: boolean;
}

const refused = (reason: string): ActionResult => ({ status: 'refused', reason });

/**
 * Takes the action (each runs once), checks it a third time over the state it will change, and
 * works out the new state. Pure apart from claiming the action.
 */
export function runOnSample(action: unknown, state: ActionState): SampleRun {
  const claim = claimConfirmedAction(action);
  const type = asText(asFields(action)?.type) ?? '';
  const request = readConfirmedInput(asFields(action)?.input);
  const entry = (
    outcome: NewActivityEntry['outcome'],
    target: string,
    reason: string | null,
  ): NewActivityEntry | null =>
    request === null
      ? null
      : {
          role: request.role,
          actionType: type,
          target,
          summary: request.logText,
          source: request.source,
          outcome,
          reason,
          undoes: null,
        };

  if (claim !== 'ok') {
    const reason = t(claim === 'alreadyRun' ? 'actions.alreadyRun' : 'actions.notConfirmed');
    return {
      result: refused(reason),
      entry: entry('refused', inputId(request?.input) ?? '', reason),
      next: null,
      undoable: false,
    };
  }
  if (request === null) {
    return { result: refused(t('actions.invalid')), entry: null, next: null, undoable: false };
  }
  try {
    const applied = applyAction(type, request.role, request.input, state);
    if (applied.status === 'refused') {
      return {
        result: refused(applied.reason),
        entry: entry('refused', applied.target, applied.reason),
        next: null,
        undoable: false,
      };
    }
    return {
      result: { status: 'done' },
      entry: entry('done', applied.target, null),
      next: { ...state, ...applied.changes },
      undoable: applied.undoable,
    };
  } catch {
    const reason = t('confirm.error');
    return {
      result: { status: 'failed', reason },
      entry: entry('failed', inputId(request.input) ?? '', reason),
      next: null,
      undoable: false,
    };
  }
}
