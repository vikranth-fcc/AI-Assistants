// Every change goes through here: blocked actions first, then the action's own check.
import type { EntityCode, Role } from '@/domain/types';
import { t } from '@/i18n';
import { blockedReason } from './blocked';
import { completeCloseTask } from './closeTasks';
import { approve, reject } from './decide';
import { handleEmail, sendReminder } from './emails';
import { messageBuyer, releaseInvoice } from './invoices';
import { draftJournal } from './journals';
import { setLimit } from './limit';
import { inputId } from './parse';
import {
  isActionType,
  type ActionContext,
  type ActionData,
  type ActionDefinition,
  type ActionState,
  type ActionType,
  type ChangeSummary,
} from './types';

/** An action with its input type hidden, so the registry can hold every kind. */
interface RegisteredAction {
  readonly undoable: boolean;
  target(input: unknown): string | null;
  evaluate(
    input: unknown,
    ctx: ActionContext,
  ): { readonly reason: string } | { readonly summary: ChangeSummary };
  apply(input: unknown, ctx: ActionContext, state: ActionState): Partial<ActionState>;
}

function register<T>(d: ActionDefinition<T>): RegisteredAction {
  const parsed = (input: unknown): T => {
    const value = d.parse(input);
    if (value === null) throw new Error(`Input for ${d.type} does not have the right shape`);
    return value;
  };
  return {
    undoable: d.undoable,
    target(input) {
      const value = d.parse(input);
      return value === null ? null : d.target(value);
    },
    evaluate(input, ctx) {
      const value = d.parse(input);
      if (value === null) return { reason: t('actions.invalid') };
      const reason = d.check(value, ctx);
      return reason === null ? { summary: d.describe(value, ctx) } : { reason };
    },
    apply: (input, ctx, state) => d.apply(parsed(input), ctx, state),
  };
}

const ACTIONS: Readonly<Record<ActionType, RegisteredAction>> = {
  approve: register(approve),
  reject: register(reject),
  releaseInvoice: register(releaseInvoice),
  messageBuyer: register(messageBuyer),
  completeCloseTask: register(completeCloseTask),
  handleEmail: register(handleEmail),
  sendReminder: register(sendReminder),
  draftJournal: register(draftJournal),
  setLimit: register(setLimit),
};

export type Evaluation =
  | { readonly allowed: false; readonly target: string; readonly reason: string }
  | {
      readonly allowed: true;
      readonly target: string;
      readonly summary: ChangeSummary;
      readonly undoable: boolean;
    };

/**
 * The data without records of legal entities the user cannot see, so an action on one is refused
 * as if it did not exist. Dispute holds stay: one the user cannot see still pauses reminders.
 */
function visibleData(data: ActionData): ActionData {
  const visible = (row: { readonly entity: EntityCode }) =>
    data.userContext.entities.includes(row.entity);
  return {
    ...data,
    approvals: data.approvals.filter(visible),
    heldInvoices: data.heldInvoices.filter(visible),
    contacts: data.contacts.filter(visible),
    overdueCustomers: data.overdueCustomers.filter(visible),
    cashForecasts: data.cashForecasts.filter(visible),
  };
}

/**
 * Checks a proposed change over the given data: blocked actions, unknown actions, a role the user
 * does not hold and bad input are refused; then the action's own check runs. Pure: it changes
 * nothing. In live use D365 also enforces access.
 */
export function evaluateAction(
  type: string,
  role: Role,
  input: unknown,
  data: ActionData,
): Evaluation {
  const fallbackTarget = inputId(input) ?? '';
  const blocked = blockedReason(type, input, data.approvals);
  if (blocked !== null) return { allowed: false, target: fallbackTarget, reason: blocked };
  if (!isActionType(type)) {
    return { allowed: false, target: fallbackTarget, reason: t('actions.unknown') };
  }
  const action = ACTIONS[type];
  const target = action.target(input) ?? fallbackTarget;
  if (!data.userContext.roles.includes(role)) {
    return { allowed: false, target, reason: t('actions.roleNotHeld') };
  }
  const result = action.evaluate(input, { role, data: visibleData(data) });
  return 'reason' in result
    ? { allowed: false, target, reason: result.reason }
    : { allowed: true, target, summary: result.summary, undoable: action.undoable };
}

export type Applied =
  | { readonly status: 'refused'; readonly target: string; readonly reason: string }
  | {
      readonly status: 'done';
      readonly target: string;
      readonly changes: Partial<ActionState>;
      readonly undoable: boolean;
    };

/** Checks once more over the current state, then works out the change. Pure. */
export function applyAction(type: string, role: Role, input: unknown, state: ActionState): Applied {
  const evaluation = evaluateAction(type, role, input, state);
  if (!evaluation.allowed) return { status: 'refused', ...evaluation };
  // evaluateAction has confirmed the type is registered.
  const action = ACTIONS[type as ActionType];
  return {
    status: 'done',
    target: evaluation.target,
    changes: action.apply(input, { role, data: visibleData(state) }, state),
    undoable: evaluation.undoable,
  };
}
