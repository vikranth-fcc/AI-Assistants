import type {
  ActivityEntry,
  Ageing,
  Approval,
  BankAccount,
  CashForecast,
  CloseTask,
  Contact,
  DataStatus,
  DebtPosition,
  DepartmentBudget,
  DisputeHold,
  DraftJournal,
  EmailItem,
  EmailOutcome,
  Entity,
  EntityResults,
  FollowUpTask,
  HeldInvoice,
  InvoiceCycleMonth,
  OverdueCustomer,
  OverdueVendor,
  PaymentRun,
  PaymentsDue,
  PrioritySender,
  PromiseToPay,
  PurchaseOrderDetail,
  Role,
  RoleReport,
  Settings,
  UserContext,
} from '@/domain/types';
import { ageing } from './ageing';
import { approvals } from './approvals';
import { bankAccounts } from './bankAccounts';
import { budgets } from './budgets';
import { cashForecasts } from './cashForecast';
import { closeTasks } from './closeTasks';
import { contacts, prioritySenders } from './contacts';
import { dataStatus } from './dataStatus';
import { debtPositions } from './debt';
import { emails } from './emails';
import { entities } from './entities';
import { heldInvoices } from './heldInvoices';
import { invoiceCycle } from './invoiceCycle';
import { overdueCustomers, overdueVendors } from './overdueParties';
import { paymentRuns } from './paymentRuns';
import { paymentsDue } from './paymentsDue';
import { purchaseOrders } from './purchaseOrders';
import { reports } from './reports';
import { results } from './results';
import { settings } from './settings';
import { userContext } from './userContext';

export interface SampleData {
  userContext: UserContext;
  dataStatus: DataStatus;
  entities: Entity[];
  settings: Settings;
  results: EntityResults[];
  ageing: Ageing[];
  approvals: Approval[];
  purchaseOrders: PurchaseOrderDetail[];
  heldInvoices: HeldInvoice[];
  paymentsDue: PaymentsDue[];
  paymentRuns: PaymentRun[];
  invoiceCycle: InvoiceCycleMonth[];
  closeTasks: CloseTask[];
  budgets: DepartmentBudget[];
  bankAccounts: BankAccount[];
  debtPositions: DebtPosition[];
  cashForecasts: CashForecast[];
  promisesToPay: PromiseToPay[];
  overdueCustomers: OverdueCustomer[];
  overdueVendors: OverdueVendor[];
  emails: EmailItem[];
  contacts: Contact[];
  prioritySenders: PrioritySender[];
  disputeHolds: DisputeHold[];
  followUpTasks: FollowUpTask[];
  draftJournals: DraftJournal[];
  emailOutcomes: EmailOutcome[];
  reports: Record<Role, RoleReport[]>;
  activity: ActivityEntry[];
}

/** A fresh, independent copy of the sample data. Changes to it never reach the source files. */
export function createSampleData(): SampleData {
  return structuredClone({
    userContext,
    dataStatus,
    entities: [...entities],
    settings,
    results: [...results],
    ageing: [...ageing],
    approvals: [...approvals],
    purchaseOrders: [...purchaseOrders],
    heldInvoices: [...heldInvoices],
    paymentsDue: [...paymentsDue],
    paymentRuns: [...paymentRuns],
    invoiceCycle: [...invoiceCycle],
    closeTasks: [...closeTasks],
    budgets: [...budgets],
    bankAccounts: [...bankAccounts],
    debtPositions: [...debtPositions],
    cashForecasts: [...cashForecasts],
    promisesToPay: [],
    overdueCustomers: [...overdueCustomers],
    overdueVendors: [...overdueVendors],
    emails: [...emails],
    contacts: [...contacts],
    prioritySenders: [...prioritySenders],
    disputeHolds: [],
    followUpTasks: [],
    draftJournals: [],
    emailOutcomes: [],
    reports: { fm: [...reports.fm], ap: [...reports.ap], cfo: [...reports.cfo] },
    activity: [],
  });
}
