// What the assistant's rules read and return. The rules are pure: they return text, changes to the
// view, and proposed changes. They never change data: a proposal still goes through
// src/domain/actions, where it is checked, shown and confirmed.
import type { Audience } from '@/domain/rules/presentations';
import type {
  Ageing,
  Approval,
  BankAccount,
  CashForecast,
  CloseTask,
  DataStatus,
  DepartmentBudget,
  EmailItem,
  Entity,
  EntityFilter,
  EntityResults,
  HeldInvoice,
  OverdueCustomer,
  OverdueVendor,
  PaymentRun,
  PaymentsDue,
  Period,
  PromiseToPay,
  ReportId,
  Role,
  Scope,
  Settings,
} from '@/domain/types';
import type { Mode } from '@/theme/buildTheme';
import type { Message } from './language';

/** At most this many changes are prepared from one message (docs/06-business-rules.md). */
export const MAX_ACTIONS = 3;

/** An email, without its text: the assistant finds and opens emails, it never reads them out. */
export interface EmailSummary extends Pick<EmailItem, 'id' | 'from' | 'fromName' | 'subject'> {
  /** False for possible fraud. */
  readonly canReply: boolean;
}

/** What the user can see now, for all of their entities. Loaded again for each message. */
export interface AssistantData {
  /** The role in use. */
  readonly role: Role;
  /** Every role the user has. */
  readonly roles: readonly Role[];
  readonly scope: Scope;
  readonly entities: readonly Entity[];
  readonly settings: Settings;
  readonly status: DataStatus;
  readonly approvals: readonly Approval[];
  readonly heldInvoices: readonly HeldInvoice[];
  readonly closeTasks: readonly CloseTask[];
  readonly paymentsDue: readonly PaymentsDue[];
  readonly paymentRuns: readonly PaymentRun[];
  readonly results: readonly EntityResults[];
  readonly ageing: readonly Ageing[];
  readonly bankAccounts: readonly BankAccount[];
  readonly cashForecasts: readonly CashForecast[];
  readonly promisesToPay: readonly PromiseToPay[];
  readonly budgets: readonly DepartmentBudget[];
  readonly overdueCustomers: readonly OverdueCustomer[];
  readonly overdueVendors: readonly OverdueVendor[];
  /** The mailbox of the role in use. */
  readonly emails: readonly EmailSummary[];
  /** The reports of the user's roles. */
  readonly reports: readonly ReportId[];
}

/** A change to what the page shows. It changes no data, so it needs no confirmation. */
export type ViewChange =
  | { readonly kind: 'role'; readonly role: Role }
  | { readonly kind: 'entity'; readonly entity: EntityFilter }
  | { readonly kind: 'period'; readonly period: Period }
  | { readonly kind: 'mode'; readonly mode: Mode }
  | { readonly kind: 'report'; readonly id: ReportId }
  | { readonly kind: 'item'; readonly id: string }
  | { readonly kind: 'invoice'; readonly id: string }
  | { readonly kind: 'email'; readonly id: string }
  | { readonly kind: 'deck'; readonly audience: Audience };

export interface ProposedAction {
  readonly type: string;
  readonly input: unknown;
}

export interface Answer {
  readonly text: string;
  readonly views: readonly ViewChange[];
  readonly actions: readonly ProposedAction[];
}

export const say = (text: string): Answer => ({ text, views: [], actions: [] });

export interface Command {
  readonly id: string;
  /**
   * `change` prepares changes and is skipped for negative or uncertain wording. `view` changes
   * what is shown and is skipped for negative wording. `question` only answers.
   */
  readonly kind: 'change' | 'view' | 'question' | 'guard';
  /** Tested on `Message.command`: lower case, small mistakes corrected, polite opening removed. */
  readonly patterns: readonly RegExp[];
  /** Phrases it must understand. The tests run every one, and they are offered as suggestions. */
  readonly examples: readonly string[];
  /** The role the examples are for, when it matters. */
  readonly exampleRole?: Role;
  /** Roles whose screens show these figures. Left out when every role sees them. */
  readonly roles?: readonly Role[];
  /** Times it can answer for, other than the reporting month and the year to date. */
  readonly times?: 'any' | 'future';
  /** Returns null when it is not its message after all: the next command is tried. */
  readonly handle: (m: Message, d: AssistantData) => Answer | null;
}
