// Loads what the assistant's rules read, again for each message, so an answer is never out of date.
import type { DataService } from '@/data/DataService';
import type { AssistantData } from '@/domain/rules/assistant';
import type { DataStatus, Entity, EntityCode, Role, Scope, Settings } from '@/domain/types';
import { loadMailbox, mailRows, type Mailbox } from '@/features/emails/mailbox';

const ALL = { entity: 'all', period: 'month' } as const;

export interface AssistantView {
  readonly role: Role;
  readonly roles: readonly Role[];
  readonly scope: Scope;
  /** The entities this user can see. */
  readonly entities: readonly Entity[];
  readonly settings: Settings;
  readonly status: DataStatus;
}

export interface Loaded {
  readonly data: AssistantData;
  readonly mailbox: Mailbox;
}

export async function loadAssistantData(
  service: DataService,
  view: AssistantView,
): Promise<Loaded> {
  const visible = new Set<EntityCode>(view.entities.map((e) => e.code));
  const mine = <T extends { readonly entity: EntityCode }>(rows: readonly T[]) =>
    rows.filter((r) => visible.has(r.entity));
  const [approvals, heldInvoices, closeTasks, paymentsDue, paymentRuns, results, ageing] =
    await Promise.all([
      service.getApprovals(ALL),
      service.getHeldInvoices(ALL),
      service.getCloseTasks(ALL),
      service.getPaymentsDue(ALL),
      service.getPaymentRuns(ALL),
      service.getResults(ALL),
      service.getAgeing(ALL),
    ]);
  const [bankAccounts, cashForecasts, promisesToPay, budgets, overdueCustomers, overdueVendors] =
    await Promise.all([
      service.getBankAccounts(ALL),
      service.getCashForecast(ALL),
      service.getPromisesToPay(),
      service.getBudgets(ALL),
      service.getOverdueCustomers(ALL),
      service.getOverdueVendors(ALL),
    ]);
  const [mailbox, ...reports] = await Promise.all([
    loadMailbox(service, view.role),
    ...view.roles.map((r) => service.getReports(r)),
  ]);
  return {
    mailbox,
    data: {
      ...view,
      approvals: mine(approvals),
      heldInvoices: mine(heldInvoices),
      closeTasks,
      paymentsDue: mine(paymentsDue),
      paymentRuns: mine(paymentRuns),
      results: mine(results),
      ageing: mine(ageing),
      bankAccounts: mine(bankAccounts),
      cashForecasts: mine(cashForecasts),
      promisesToPay,
      budgets,
      overdueCustomers: mine(overdueCustomers),
      overdueVendors: mine(overdueVendors),
      emails: mailRows(mailbox, () => undefined).map(({ analysis: a }) => ({
        id: a.email.id,
        from: a.email.from,
        fromName: a.email.fromName,
        subject: a.email.subject,
        canReply: a.canReply,
      })),
      reports: [...new Set(reports.flat().map((r) => r.id))],
    },
  };
}
