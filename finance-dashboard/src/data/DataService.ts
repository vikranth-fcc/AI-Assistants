import type {
  ActionResult,
  ActivityEntry,
  Ageing,
  Approval,
  BankAccount,
  CashForecast,
  CloseTask,
  ConfirmedAction,
  Contact,
  DisputeHold,
  DraftJournal,
  EmailOutcome,
  FollowUpTask,
  PrioritySender,
  DataStatus,
  DebtPosition,
  DepartmentBudget,
  EmailItem,
  Entity,
  EntityResults,
  HeldInvoice,
  InvoiceCycleMonth,
  NewActivityEntry,
  OverdueCustomer,
  OverdueVendor,
  PaymentRun,
  PaymentsDue,
  PromiseToPay,
  PurchaseOrderDetail,
  Role,
  RoleReport,
  Scope,
  Settings,
  UserContext,
} from '@/domain/types';

/**
 * The one way screens read data. Sample and live services both implement it, so screens
 * never know where data comes from. Keep connector types out of it.
 * Methods that take a `Scope` filter by its entity; the period is applied by calculations.
 */
export interface DataService {
  getUserContext(): Promise<UserContext>;
  getDataStatus(): Promise<DataStatus>;
  getEntities(): Promise<Entity[]>;
  getSettings(): Promise<Settings>;

  getApprovals(q: Scope): Promise<Approval[]>;
  /** Rejects when no purchase order has this ID. */
  getPurchaseOrder(id: string): Promise<PurchaseOrderDetail>;
  getHeldInvoices(q: Scope): Promise<HeldInvoice[]>;
  getPaymentsDue(q: Scope): Promise<PaymentsDue[]>;
  getPaymentRuns(q: Scope): Promise<PaymentRun[]>;
  getInvoiceCycle(): Promise<InvoiceCycleMonth[]>;

  getCloseTasks(q: Scope): Promise<CloseTask[]>;
  getResults(q: Scope): Promise<EntityResults[]>;
  getAgeing(q: Scope): Promise<Ageing[]>;
  getOverdueCustomers(q: Scope): Promise<OverdueCustomer[]>;
  getOverdueVendors(q: Scope): Promise<OverdueVendor[]>;
  getBankAccounts(q: Scope): Promise<BankAccount[]>;
  getDebt(q: Scope): Promise<DebtPosition[]>;
  getCashForecast(q: Scope): Promise<CashForecast[]>;
  getPromisesToPay(): Promise<PromiseToPay[]>;
  /** Department budgets are for all entities together. */
  getBudgets(q: Scope): Promise<DepartmentBudget[]>;

  /** Only the emails that need action: matched or from a priority sender (docs/04). */
  getEmails(role: Role): Promise<EmailItem[]>;
  /** Customer and vendor contact addresses on record. */
  getContacts(): Promise<Contact[]>;
  getPrioritySenders(): Promise<PrioritySender[]>;
  getDisputeHolds(): Promise<DisputeHold[]>;
  getFollowUpTasks(): Promise<FollowUpTask[]>;
  /** Journals prepared in this app. They are drafts: nothing here can post one. */
  getDraftJournals(): Promise<DraftJournal[]>;
  /** Emails that were replied to or finished. */
  getEmailOutcomes(): Promise<EmailOutcome[]>;
  /** The role's reports, in the order to list them. */
  getReports(role: Role): Promise<RoleReport[]>;
  /** Newest first. */
  getActivity(): Promise<ActivityEntry[]>;
  /** Adds an entry. The service sets the ID, the time and the signed-in user. */
  recordActivity(entry: NewActivityEntry): Promise<void>;

  /**
   * Makes a confirmed change and logs the result. Refuses anything that is not a ConfirmedAction,
   * and an action that has already run. Checks the action again over its own data.
   */
  runAction(a: ConfirmedAction): Promise<ActionResult>;

  /** Sample data only. A live service never has it: D365 steps and sent emails cannot be undone. */
  readonly sampleUndo?: SampleUndo;
}

export interface SampleUndo {
  /** True when there is a change to undo. */
  canUndo(): boolean;
  /** Undoes the latest change that can be undone, and logs it. */
  undoLast(role: Role): Promise<ActionResult>;
}
