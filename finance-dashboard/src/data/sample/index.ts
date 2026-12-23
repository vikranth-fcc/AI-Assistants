import type {
  ActivityEntry,
  Ageing,
  Approval,
  BankAccount,
  CashForecast,
  CloseTask,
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
  Settings,
  UserContext,
} from '@/domain/types';
import { ageing } from './ageing';
import { approvals } from './approvals';
import { bankAccounts } from './bankAccounts';
import { budgets } from './budgets';
import { cashForecasts } from './cashForecast';
import { closeTasks } from './closeTasks';
import { dataStatus } from './dataStatus';
import { emails } from './emails';
import { entities } from './entities';
import { heldInvoices } from './heldInvoices';
import { invoiceCycle } from './invoiceCycle';
import { overdueCustomers, overdueVendors } from './overdueParties';
import { paymentRuns } from './paymentRuns';
import { paymentsDue } from './paymentsDue';
import { purchaseOrders } from './purchaseOrders';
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
  cashForecasts: CashForecast[];
  promisesToPay: PromiseToPay[];
  overdueCustomers: OverdueCustomer[];
  overdueVendors: OverdueVendor[];
  emails: EmailItem[];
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
    cashForecasts: [...cashForecasts],
    promisesToPay: [],
    overdueCustomers: [...overdueCustomers],
    overdueVendors: [...overdueVendors],
    emails: [...emails],
    activity: [],
  });
}
