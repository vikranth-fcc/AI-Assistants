// The steps a screen, the assistant or an email goes through to make a change:
// propose, show what will change, confirm, check again, write, log.
// ConfirmStep creates the ConfirmedAction between recheck and DataService.runAction, which checks
// once more over its own data, makes the change and logs the result.
import type { DataService } from '@/data/DataService';
import type { NewActivityEntry, Role } from '@/domain/types';
import { t } from '@/i18n';
import { asFields, asRole, asText } from './parse';
import { evaluateAction } from './registry';
import type { ActionData, ActionRequest, ChangeSummary, ConfirmedInput } from './types';

const ALL = { entity: 'all', period: 'month' } as const;
const ROLES: readonly Role[] = ['fm', 'ap', 'cfo'];

/** Fresh data for a check. Read each time, so a check never uses what the screen loaded earlier. */
export async function loadActionData(service: DataService): Promise<ActionData> {
  const [userContext, dataStatus, settings, approvals, heldInvoices, closeTasks] =
    await Promise.all([
      service.getUserContext(),
      service.getDataStatus(),
      service.getSettings(),
      service.getApprovals(ALL),
      service.getHeldInvoices(ALL),
      service.getCloseTasks(ALL),
    ]);
  const [contacts, prioritySenders, overdueCustomers, cashForecasts, promisesToPay] =
    await Promise.all([
      service.getContacts(),
      service.getPrioritySenders(),
      service.getOverdueCustomers(ALL),
      service.getCashForecast(ALL),
      service.getPromisesToPay(),
    ]);
  const [disputeHolds, emailOutcomes, followUpTasks, ...mailboxes] = await Promise.all([
    service.getDisputeHolds(),
    service.getEmailOutcomes(),
    service.getFollowUpTasks(),
    ...ROLES.map((r) => service.getEmails(r)),
  ]);
  return {
    userContext,
    dataStatus,
    settings,
    approvals,
    heldInvoices,
    closeTasks,
    contacts,
    prioritySenders,
    overdueCustomers,
    cashForecasts,
    promisesToPay,
    disputeHolds,
    emailOutcomes,
    followUpTasks,
    emails: mailboxes.flat(),
  };
}

export type Review =
  | {
      readonly status: 'ready';
      readonly request: ActionRequest;
      /** The record the change is about, for the log. */
      readonly target: string;
      readonly summary: ChangeSummary;
      readonly undoable: boolean;
    }
  | { readonly status: 'refused'; readonly reason: string };

/** Records a log entry. A log failure never stops the user, so it is only reported. */
async function record(service: DataService, entry: NewActivityEntry): Promise<void> {
  try {
    await service.recordActivity(entry);
  } catch (error) {
    console.error('Could not record activity', error);
  }
}

const entryFor = (
  request: ActionRequest,
  target: string,
  fields: Pick<NewActivityEntry, 'summary' | 'outcome' | 'reason'>,
): NewActivityEntry => ({
  role: request.role,
  actionType: request.type,
  target,
  source: request.source,
  undoes: null,
  ...fields,
});

/** Check a proposed change, the first time. A refusal is logged and nothing changes. */
async function check(service: DataService, request: ActionRequest) {
  let data: ActionData;
  try {
    data = await loadActionData(service);
  } catch {
    const reason = t('actions.noData');
    await record(service, entryFor(request, '', { summary: '', outcome: 'failed', reason }));
    return { allowed: false as const, reason };
  }
  const evaluation = evaluateAction(request.type, request.role, request.input, data);
  if (!evaluation.allowed) {
    await record(
      service,
      entryFor(request, evaluation.target, {
        summary: '',
        outcome: 'refused',
        reason: evaluation.reason,
      }),
    );
  }
  return evaluation;
}

/** Step 1 and 2: check the proposal and describe what will change. */
export async function reviewAction(service: DataService, request: ActionRequest): Promise<Review> {
  const evaluation = await check(service, request);
  return evaluation.allowed
    ? {
        status: 'ready',
        request,
        target: evaluation.target,
        summary: evaluation.summary,
        undoable: evaluation.undoable,
      }
    : { status: 'refused', reason: evaluation.reason };
}

/** Step 4: after the user confirms, check again over fresh data. Returns a reason, or null. */
export async function recheckAction(
  service: DataService,
  request: ActionRequest,
): Promise<string | null> {
  const evaluation = await check(service, request);
  return evaluation.allowed ? null : evaluation.reason;
}

/** The user cancelled: nothing changes, and the log says so. */
export async function cancelAction(
  service: DataService,
  review: Extract<Review, { status: 'ready' }>,
): Promise<void> {
  await record(
    service,
    entryFor(review.request, review.target, {
      summary: review.summary.logText,
      outcome: 'cancelled',
      reason: null,
    }),
  );
}

/** What ConfirmStep puts in the ConfirmedAction. */
export const confirmedInput = (review: Extract<Review, { status: 'ready' }>): ConfirmedInput => ({
  role: review.request.role,
  source: review.request.source,
  input: review.request.input,
  logText: review.summary.logText,
});

const SOURCES: readonly string[] = ['screen', 'assistant', 'email'];

/** Reads a ConfirmedAction's input back. Null when it does not have the right shape. */
export function readConfirmedInput(value: unknown): ConfirmedInput | null {
  const f = asFields(value);
  const role = asRole(f?.role);
  const source = asText(f?.source);
  const logText = asText(f?.logText);
  if (!f || role === null || source === null || !SOURCES.includes(source) || logText === null) {
    return null;
  }
  return {
    role,
    source: source as ConfirmedInput['source'],
    input: f.input,
    logText,
  };
}
