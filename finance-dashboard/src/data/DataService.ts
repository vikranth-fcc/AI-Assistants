import type {
  ActionResult,
  ActivityEntry,
  Ageing,
  Approval,
  BankAccount,
  CashForecast,
  CloseTask,
  ConfirmedAction,
  DataStatus,
  DepartmentBudget,
  EmailItem,
  Entity,
  EntityResults,
  HeldInvoice,
  InvoiceCycleMonth,
  OverdueCustomer,
  OverdueVendor,
  PaymentRun,
  PaymentsDue,
  PromiseToPay,
  PurchaseOrderDetail,
  Role,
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
  getCashForecast(q: Scope): Promise<CashForecast[]>;
  getPromisesToPay(): Promise<PromiseToPay[]>;
  /** Department budgets are for all entities together. */
  getBudgets(q: Scope): Promise<DepartmentBudget[]>;

  getEmails(role: Role): Promise<EmailItem[]>;
  getActivity(): Promise<ActivityEntry[]>;

  runAction(a: ConfirmedAction): Promise<ActionResult>;
}
