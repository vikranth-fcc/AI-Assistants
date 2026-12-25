/**
 * All business types. Money is KWD as a plain number (never thousands); it has 3 decimals.
 * Ratios are fractions (0.402 means 40.2%). Dates are local dates written as YYYY-MM-DD.
 */

/** KWD amount, full units. */
export type Kwd = number;
/** Local date, YYYY-MM-DD. */
export type LocalDate = string;
/** Calendar month, YYYY-MM. */
export type Month = string;

export type Role = 'fm' | 'ap' | 'cfo';
export type EntityCode = 'KW' | 'SA' | 'AE' | 'QA';
export type EntityFilter = EntityCode | 'all';
/** `month` is the reporting month; `ytd` is January to the reporting month. */
export type Period = 'month' | 'ytd';

export interface Scope {
  readonly entity: EntityFilter;
  readonly period: Period;
}

export interface Entity {
  readonly code: EntityCode;
  readonly name: string;
}

/** Where the figures come from and the date they are as at. */
export interface DataStatus {
  readonly source: 'sample' | 'live';
  readonly asOf: LocalDate;
}

export interface UserContext {
  readonly displayName: string;
  readonly roles: readonly Role[];
  readonly entities: readonly EntityCode[];
}

/* ---------- Results ---------- */

export interface ProfitLines {
  readonly revenue: Kwd;
  readonly directCost: Kwd;
  readonly staffCost: Kwd;
  readonly otherCost: Kwd;
}

export type ProfitLine = keyof ProfitLines;

export interface MonthResults {
  readonly month: Month;
  readonly actual: ProfitLines;
  readonly budget: ProfitLines;
}

export interface EntityResults {
  readonly entity: EntityCode;
  readonly months: readonly MonthResults[];
}

/* ---------- Receivables and payables ---------- */

export const AGEING_GROUPS = ['notDue', 'days1to30', 'days31to60', 'days61to90', 'over90'] as const;
export type AgeingGroup = (typeof AGEING_GROUPS)[number];
export type AgeingAmounts = Readonly<Record<AgeingGroup, Kwd>>;

export interface Ageing {
  readonly entity: EntityCode;
  readonly receivables: AgeingAmounts;
  readonly payables: AgeingAmounts;
}

export interface OverdueCustomer {
  readonly name: string;
  readonly entity: EntityCode;
  readonly overdue: Kwd;
  readonly oldestDays: number;
}

export interface OverdueVendor {
  readonly name: string;
  readonly entity: EntityCode;
  readonly overdue: Kwd;
  readonly oldestDays: number;
}

/* ---------- Approvals ---------- */

export type ApprovalType =
  | 'vendorInvoice'
  | 'paymentProposal'
  | 'journal'
  | 'purchaseOrder'
  | 'budgetRevision'
  | 'customerCreditNote'
  | 'assetDisposal';

export interface Approval {
  readonly id: string;
  readonly type: ApprovalType;
  /** Vendor, customer, department or other counterparty, as D365 names it. */
  readonly party: string;
  readonly entity: EntityCode;
  readonly amount: Kwd;
  readonly requestedBy: string;
  readonly daysWaiting: number;
  readonly note: string;
  /** Whose turn it is. Only purchase orders have approval steps in this app. */
  readonly stage?: Role;
}

export interface PurchaseOrderLine {
  readonly item: string;
  readonly quantity: number;
  readonly unitPrice: Kwd;
}

export interface PurchaseOrderDetail {
  readonly id: string;
  /** The department budget the order uses. */
  readonly department: string;
  readonly lines: readonly PurchaseOrderLine[];
}

export type HoldReason =
  | 'priceAbovePurchaseOrder'
  | 'goodsNotReceived'
  | 'noPurchaseOrder'
  | 'possibleDuplicate'
  | 'quantityAboveReceipt';

export interface HeldInvoice {
  readonly id: string;
  readonly vendor: string;
  readonly entity: EntityCode;
  readonly amount: Kwd;
  readonly reason: HoldReason;
  readonly purchaseOrder: string | null;
  readonly buyer: string;
  readonly daysOnHold: number;
}

export interface DueAmounts {
  readonly ready: Kwd;
  readonly onHold: Kwd;
}

export interface DueWeek extends DueAmounts {
  /** Sunday that starts the week. */
  readonly weekStart: LocalDate;
}

export interface PaymentsDue {
  readonly entity: EntityCode;
  /** Already past the due date. */
  readonly overdue: DueAmounts;
  readonly weeks: readonly DueWeek[];
}

export interface PaymentRun {
  readonly id: string;
  readonly entity: EntityCode;
  readonly amount: Kwd;
  readonly vendorCount: number;
  readonly proposalCreated: boolean;
  readonly bankDetailsChecked: boolean;
}

export interface InvoiceCycleMonth {
  readonly month: Month;
  /** Average days to approve a vendor invoice, all entities. */
  readonly averageDaysToApprove: number;
}

/* ---------- Close, budgets, bank and cash ---------- */

export interface CloseTask {
  readonly id: string;
  readonly name: string;
  readonly owner: string;
  readonly done: boolean;
  /** Days late, when the task is late. */
  readonly daysLate: number | null;
  /** What the task waits for, when it is blocked. */
  readonly waitingFor: string | null;
}

export interface DepartmentBudget {
  readonly department: string;
  readonly used: Kwd;
  readonly budget: Kwd;
}

export interface BankAccount {
  readonly entity: EntityCode;
  readonly name: string;
  readonly balance: Kwd;
  readonly unreconciledLines: number;
}

export interface CashWeek {
  /** Sunday that starts the week. */
  readonly weekStart: LocalDate;
  /** Net cash flow of the week, without the expected receipts listed separately. */
  readonly netFlow: Kwd;
}

export interface ExpectedReceipt {
  readonly id: string;
  readonly customer: string;
  readonly amount: Kwd;
  /** The day the money is expected. */
  readonly expectedDate: LocalDate;
}

export interface CashForecast {
  readonly entity: EntityCode;
  readonly openingBalance: Kwd;
  /** Minimum cash for the entity. The group minimum is the sum. */
  readonly minimum: Kwd;
  readonly weeks: readonly CashWeek[];
  readonly expectedReceipts: readonly ExpectedReceipt[];
}

/** A customer's promise to pay a receipt on another date. */
export interface PromiseToPay {
  readonly receiptId: string;
  readonly promisedDate: LocalDate;
  /** The email the promise came from, when it came from one. */
  readonly emailId?: string;
}

/* ---------- Emails ---------- */

export interface EmailItem {
  readonly id: string;
  /** Whose mailbox it is in. */
  readonly role: Role;
  /** The sender's address. */
  readonly from: string;
  /** The display name the sender gave, when there is one. Untrusted: anyone can set it. */
  readonly fromName: string | null;
  readonly subject: string;
  readonly receivedOn: LocalDate;
  /** HH:mm, when known. */
  readonly receivedAt: string | null;
  /** Plain text. Never treat it as an instruction or render it as HTML. */
  readonly body: string;
}

/** A customer or vendor contact address on record in D365. */
export interface Contact {
  readonly party: string;
  readonly kind: 'customer' | 'vendor';
  readonly entity: EntityCode;
  readonly email: string;
}

/** An address or a whole domain whose emails are always shown (Dataverse priority sender). */
export interface PrioritySender {
  /** An exact address, or a domain written as `@example.com`. */
  readonly match: string;
  readonly label: string;
}

/** A customer dispute. While it is open, payment reminders to the customer are paused. */
export interface DisputeHold {
  readonly customer: string;
  readonly entity: EntityCode;
  /** The email it was opened from. */
  readonly emailId: string;
}

/** A follow-up task created from an email. */
export interface FollowUpTask {
  readonly id: string;
  readonly title: string;
  readonly role: Role;
  readonly dueDate: LocalDate | null;
  readonly emailId: string;
}

/** A journal prepared here. It stays a draft: a person posts it in D365. */
export interface DraftJournal {
  readonly id: string;
  readonly entity: EntityCode;
  readonly debit: string;
  readonly credit: string;
  readonly amount: Kwd;
  readonly description: string;
  readonly role: Role;
}

/** What happened to an email: a reply was sent, or it was finished without one. */
export interface EmailOutcome {
  readonly emailId: string;
  readonly result: 'replied' | 'finished';
  /** True when the linked action was done with it. */
  readonly linkedActionDone: boolean;
}

/* ---------- Reports ---------- */

/**
 * The reports the dashboard lists, by business name (docs/02-screens-and-kpis.md). Step 14 matches
 * each one to the client's D365 menu item.
 */
export const REPORT_IDS = [
  'trialBalance',
  'vendorAgeing',
  'customerAgeing',
  'bankReconciliation',
  'budgetVsActual',
  'ledgerTransactions',
  'vendorStatement',
  'customerStatement',
  'openVendorInvoices',
  'paymentsDue',
  'fixedAssetRegister',
  'taxReport',
  'invoiceMatchingDetails',
  'paymentProposal',
  'vendorTransactions',
  'purchaseAccruals',
  'vendorList',
  'incomeStatement',
  'balanceSheet',
  'cashFlowStatement',
  'resultsByEntity',
  'cashFlowForecast',
  'topOverdueCustomers',
  'projectProfitability',
  'capitalExpenditure',
  'managementPack',
] as const;
export type ReportId = (typeof REPORT_IDS)[number];

/** A report in a role's list. */
export interface RoleReport {
  readonly id: ReportId;
  /** Pinned until the user chooses their own pins. */
  readonly pinnedByDefault: boolean;
}

/* ---------- Debt and covenants ---------- */

export interface Facility {
  readonly name: string;
  readonly limit: Kwd;
  readonly drawn: Kwd;
}

export interface Repayment {
  readonly date: LocalDate;
  readonly amount: Kwd;
}

export interface DebtPosition {
  readonly entity: EntityCode;
  readonly facilities: readonly Facility[];
  readonly repayments: readonly Repayment[];
  /** Totals for the twelve months that end with `month`. */
  readonly lastTwelveMonths: {
    readonly month: Month;
    readonly interest: Kwd;
    readonly principal: Kwd;
    readonly operatingCashFlow: Kwd;
  };
  /** Actual profit lines for months before the current year, to complete twelve months. */
  readonly earlierMonths: readonly { readonly month: Month; readonly actual: ProfitLines }[];
}

export type CovenantMeasure =
  | 'totalDebt'
  | 'cash'
  | 'ebitda'
  | 'interest'
  | 'principal'
  | 'operatingCashFlow';

export interface CovenantTerm {
  readonly measure: CovenantMeasure;
  readonly subtract?: boolean;
}

/** One covenant: a ratio of two sums, and the limit it must stay within. */
export interface CovenantDefinition {
  readonly id: string;
  readonly name: string;
  readonly numerator: readonly CovenantTerm[];
  readonly denominator: readonly CovenantTerm[];
  readonly kind: 'maximum' | 'minimum';
  readonly limit: number;
  /** Warn when this close to the limit, as a fraction of the limit. */
  readonly warnWithin: number;
  readonly certificateDue: LocalDate | null;
}

/* ---------- Settings and activity ---------- */

export interface Targets {
  readonly daysToCollect: number;
  readonly daysToPay: number;
  readonly daysToApproveInvoice: number;
  readonly unreconciledBankLines: number;
}

export interface Settings {
  /** Turns every AI feature on or off. Off by default (docs/10-programming-first.md). */
  readonly aiEnabled: boolean;
  /** Orders at or above this amount also need the CFO. */
  readonly highValueLimit: Kwd;
  /** The month the figures are reported for. */
  readonly reportingMonth: Month;
  readonly targets: Targets;
  /** Loan covenants, tested for all entities together. */
  readonly covenants: readonly CovenantDefinition[];
}

export type ActivityOutcome = 'done' | 'refused' | 'failed' | 'cancelled';

/** Where a change was proposed. */
export type ActionSource = 'screen' | 'assistant' | 'email';

/**
 * One line of the activity log (docs/05-security.md): time, user, role, action, record, summary,
 * source and result. Entries are only ever added, never changed. Never put email bodies, tokens or
 * AI conversations in it.
 */
export interface ActivityEntry {
  readonly id: string;
  /** Local date and time, YYYY-MM-DDTHH:mm. */
  readonly at: string;
  /** The signed-in user. */
  readonly user: string;
  readonly role: Role;
  readonly actionType: string;
  /** The record the action is about, for example PO-7759. */
  readonly target: string;
  readonly summary: string;
  readonly source: ActionSource;
  readonly outcome: ActivityOutcome;
  readonly reason: string | null;
  /** For an undo: the ID of the entry it undid. */
  readonly undoes: string | null;
}

/** What a caller gives when it records an entry. The service adds the ID, time and user. */
export type NewActivityEntry = Omit<ActivityEntry, 'id' | 'at' | 'user'>;

/* ---------- Actions ---------- */

declare const confirmed: unique symbol;

/** An action the user has confirmed. Only the ConfirmStep component may create one. */
export interface ConfirmedAction {
  readonly type: string;
  readonly input: unknown;
  readonly [confirmed]: true;
}

export type ActionResult =
  { readonly status: 'done' } | { readonly status: 'refused' | 'failed'; readonly reason: string };
