import type { EmailDirectory } from '@/domain/rules/emails/analyse';
import type {
  ActionSource,
  Approval,
  CloseTask,
  DataStatus,
  DraftJournal,
  EmailItem,
  EmailOutcome,
  FollowUpTask,
  HeldInvoice,
  PaymentsDue,
  Role,
  Settings,
  UserContext,
} from '@/domain/types';

/** Every change this app can make. Anything else is refused. */
export const ACTION_TYPES = [
  'approve',
  'reject',
  'releaseInvoice',
  'messageBuyer',
  'completeCloseTask',
  'handleEmail',
  'sendReminder',
  'draftJournal',
  'setLimit',
] as const;
export type ActionType = (typeof ACTION_TYPES)[number];

export const isActionType = (value: string): value is ActionType =>
  (ACTION_TYPES as readonly string[]).includes(value);

/** What a check reads. It is read again each time a check runs, so it is never out of date. */
export interface ActionData extends EmailDirectory {
  readonly userContext: UserContext;
  readonly dataStatus: DataStatus;
  readonly settings: Settings;
  /** All entities: an action may be about any record the user can see. */
  readonly approvals: readonly Approval[];
  readonly heldInvoices: readonly HeldInvoice[];
  readonly closeTasks: readonly CloseTask[];
  /** Every role's emails. An action checks the email is in the acting role's mailbox. */
  readonly emails: readonly EmailItem[];
  readonly emailOutcomes: readonly EmailOutcome[];
  readonly followUpTasks: readonly FollowUpTask[];
}

/** What a change to the sample data can touch. */
export interface ActionState extends ActionData {
  readonly paymentsDue: readonly PaymentsDue[];
  readonly draftJournals: readonly DraftJournal[];
}

export interface ActionContext {
  /** The role the user is acting in. */
  readonly role: Role;
  readonly data: ActionData;
}

/** What the user sees and confirms. Plain text only. */
export interface ChangeSummary {
  readonly title: string;
  readonly rows: readonly { readonly label: string; readonly value: string }[];
  /** What happens when the user confirms. */
  readonly result: string;
  /** Shown above the confirm button, for example an over-budget warning. */
  readonly warning: string | null;
  /** One line for the activity log. */
  readonly logText: string;
}

/**
 * One change: check, describe, apply. `check` runs before the summary is shown and again after
 * the user confirms, each time over fresh data. `apply` is the change to sample data, a pure
 * function. In live use the change is made in D365 instead (step 14).
 */
export interface ActionDefinition<T> {
  readonly type: ActionType;
  /** Sample data only. D365 workflow steps and sent emails cannot be undone. */
  readonly undoable: boolean;
  /** Reads untrusted input. Returns null when it does not have the right shape. */
  parse(input: unknown): T | null;
  /** The record the action is about, for the log. */
  target(input: T): string;
  check(input: T, ctx: ActionContext): string | null;
  describe(input: T, ctx: ActionContext): ChangeSummary;
  apply(input: T, ctx: ActionContext, state: ActionState): Partial<ActionState>;
}

/** What a screen, the assistant or an email asks for. */
export interface ActionRequest {
  readonly type: string;
  readonly role: Role;
  readonly source: ActionSource;
  readonly input: unknown;
}

/** The input of a ConfirmedAction: the request, with the summary line the user confirmed. */
export interface ConfirmedInput {
  readonly role: Role;
  readonly source: ActionSource;
  readonly input: unknown;
  readonly logText: string;
}
