import type { DataService, SampleUndo } from '@/data/DataService';
import { actionName } from '@/domain/actions/names';
import { runOnSample } from '@/domain/actions/sample';
import type { ActionState } from '@/domain/actions/types';
import type {
  ActionResult,
  ActivityEntry,
  ConfirmedAction,
  EntityCode,
  NewActivityEntry,
  Role,
  Scope,
} from '@/domain/types';
import { t } from '@/i18n';
import { createSampleData, type SampleData } from './index';

const inScope = (q: Scope) => (row: { entity: EntityCode }) =>
  q.entity === 'all' || row.entity === q.entity;

/** Returns a copy, so callers can never change the service's state by accident. */
const copy = <T>(value: T): Promise<T> => Promise.resolve(structuredClone(value));

const pad = (n: number) => String(n).padStart(2, '0');
/** Local date and time, YYYY-MM-DDTHH:mm. */
const localTime = (d: Date) =>
  `${String(d.getFullYear())}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;

interface UndoStep {
  readonly entry: ActivityEntry;
  readonly before: ActionState;
}

/**
 * DataService over the sample data. Each instance keeps its own copy in memory, so changes
 * made in one instance (or one test) never reach another.
 */
export class SampleDataService implements DataService {
  private readonly data: SampleData;
  private readonly now: () => Date;
  /** Changes that can be undone, latest last. Sample data only. */
  private readonly undoSteps: UndoStep[] = [];
  private nextEntry = 1;

  readonly sampleUndo: SampleUndo = {
    canUndo: () => this.undoSteps.length > 0,
    undoLast: (role) => Promise.resolve(this.undoLast(role)),
  };

  constructor(data: SampleData = createSampleData(), now: () => Date = () => new Date()) {
    this.data = data;
    this.now = now;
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
  getDebt(q: Scope) {
    return copy(this.data.debtPositions.filter(inScope(q)));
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
  getContacts() {
    return copy(this.data.contacts);
  }
  getPrioritySenders() {
    return copy(this.data.prioritySenders);
  }
  getDisputeHolds() {
    return copy(this.data.disputeHolds);
  }
  getFollowUpTasks() {
    return copy(this.data.followUpTasks);
  }
  getDraftJournals() {
    return copy(this.data.draftJournals);
  }
  getEmailOutcomes() {
    return copy(this.data.emailOutcomes);
  }
  getReports(role: Role) {
    return copy(this.data.reports[role]);
  }
  getActivity() {
    return copy([...this.data.activity].reverse());
  }

  recordActivity(entry: NewActivityEntry): Promise<void> {
    this.addEntry(entry);
    return Promise.resolve();
  }

  runAction(a: ConfirmedAction): Promise<ActionResult> {
    const before = this.state();
    const run = runOnSample(a, before);
    if (run.next) this.setState(run.next);
    const entry = run.entry && this.addEntry(run.entry);
    if (run.next && run.undoable && entry) this.undoSteps.push({ entry, before });
    return Promise.resolve(run.result);
  }

  private undoLast(role: Role): ActionResult {
    const step = this.undoSteps.pop();
    if (!step) return { status: 'refused', reason: t('actions.undo.nothing') };
    this.setState(step.before);
    this.addEntry({
      role,
      actionType: 'undo',
      target: step.entry.target,
      summary: t('actions.undo.summary', { action: actionName(step.entry.actionType) }),
      source: 'screen',
      outcome: 'done',
      reason: null,
      undoes: step.entry.id,
    });
    return { status: 'done' };
  }

  private addEntry(entry: NewActivityEntry): ActivityEntry {
    const full: ActivityEntry = {
      ...entry,
      id: `ACT-${String(this.nextEntry++)}`,
      at: localTime(this.now()),
      user: this.data.userContext.displayName,
    };
    this.data.activity.push(full);
    return full;
  }

  private state(): ActionState {
    const d = this.data;
    return structuredClone({
      userContext: d.userContext,
      dataStatus: d.dataStatus,
      settings: d.settings,
      approvals: d.approvals,
      heldInvoices: d.heldInvoices,
      closeTasks: d.closeTasks,
      paymentsDue: d.paymentsDue,
      emails: d.emails,
      contacts: d.contacts,
      prioritySenders: d.prioritySenders,
      overdueCustomers: d.overdueCustomers,
      cashForecasts: d.cashForecasts,
      promisesToPay: d.promisesToPay,
      disputeHolds: d.disputeHolds,
      emailOutcomes: d.emailOutcomes,
      followUpTasks: d.followUpTasks,
      draftJournals: d.draftJournals,
    });
  }

  /** Writes back what an action may change. Everything else in the state is read only. */
  private setState(next: ActionState): void {
    const copied = structuredClone(next);
    this.data.approvals = [...copied.approvals];
    this.data.heldInvoices = [...copied.heldInvoices];
    this.data.closeTasks = [...copied.closeTasks];
    this.data.paymentsDue = [...copied.paymentsDue];
    this.data.promisesToPay = [...copied.promisesToPay];
    this.data.disputeHolds = [...copied.disputeHolds];
    this.data.emailOutcomes = [...copied.emailOutcomes];
    this.data.followUpTasks = [...copied.followUpTasks];
    this.data.draftJournals = [...copied.draftJournals];
    this.data.settings = copied.settings;
  }
}
