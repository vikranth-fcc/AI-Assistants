import type { DataService } from '@/data/DataService';
import type { ActionResult, ConfirmedAction, EntityCode, Role, Scope } from '@/domain/types';
import { createSampleData, type SampleData } from './index';

const inScope = (q: Scope) => (row: { entity: EntityCode }) =>
  q.entity === 'all' || row.entity === q.entity;

/** Returns a copy, so callers can never change the service's state by accident. */
const copy = <T>(value: T): Promise<T> => Promise.resolve(structuredClone(value));

/**
 * DataService over the sample data. Each instance keeps its own copy in memory, so changes
 * made in one instance (or one test) never reach another.
 */
export class SampleDataService implements DataService {
  private readonly data: SampleData;

  constructor(data: SampleData = createSampleData()) {
    this.data = data;
  }

  getUserContext() {
    return copy(this.data.userContext);
  }
  getDataStatus() {
    return copy(this.data.dataStatus);
  }
  getEntities() {
    return copy(this.data.entities);
  }
  getSettings() {
    return copy(this.data.settings);
  }

  getApprovals(q: Scope) {
    return copy(this.data.approvals.filter(inScope(q)));
  }
  getPurchaseOrder(id: string) {
    const order = this.data.purchaseOrders.find((p) => p.id === id);
    return order ? copy(order) : Promise.reject(new Error(`No purchase order ${id}`));
  }
  getHeldInvoices(q: Scope) {
    return copy(this.data.heldInvoices.filter(inScope(q)));
  }
  getPaymentsDue(q: Scope) {
    return copy(this.data.paymentsDue.filter(inScope(q)));
  }
  getPaymentRuns(q: Scope) {
    return copy(this.data.paymentRuns.filter(inScope(q)));
  }
  getInvoiceCycle() {
    return copy(this.data.invoiceCycle);
  }

  /** The close covers every entity, so the scope does not filter it. */
  getCloseTasks() {
    return copy(this.data.closeTasks);
  }
  getResults(q: Scope) {
    return copy(this.data.results.filter(inScope(q)));
  }
  getAgeing(q: Scope) {
    return copy(this.data.ageing.filter(inScope(q)));
  }
  getOverdueCustomers(q: Scope) {
    return copy(this.data.overdueCustomers.filter(inScope(q)));
  }
  getOverdueVendors(q: Scope) {
    return copy(this.data.overdueVendors.filter(inScope(q)));
  }
  getBankAccounts(q: Scope) {
    return copy(this.data.bankAccounts.filter(inScope(q)));
  }
  getCashForecast(q: Scope) {
    return copy(this.data.cashForecasts.filter(inScope(q)));
  }
  getPromisesToPay() {
    return copy(this.data.promisesToPay);
  }
  getBudgets() {
    return copy(this.data.budgets);
  }

  getEmails(role: Role) {
    return copy(this.data.emails.filter((e) => e.role === role));
  }
  getActivity() {
    return copy(this.data.activity);
  }

  /** Actions are added in step 6. Until then every action is refused, and nothing changes. */
  runAction(a: ConfirmedAction): Promise<ActionResult> {
    return Promise.resolve({ status: 'refused', reason: `Unknown action: ${a.type}` });
  }
}
