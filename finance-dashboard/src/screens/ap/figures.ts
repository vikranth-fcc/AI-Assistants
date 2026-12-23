// Finished figures for the Accounts Payable Manager screen. Pure functions over loaded data.
import { addAgeing, outstanding } from '@/domain/calc/ageing';
import { waitingFor } from '@/domain/calc/approvals';
import { nextWeekStart } from '@/domain/calc/dates';
import { ratio, sum } from '@/domain/calc/math';
import {
  dueInWeek,
  oldestHold,
  overduePayments,
  paymentsDueByWeek,
  totalDue,
  type DueColumn,
} from '@/domain/calc/payables';
import { lastQuarterActual } from '@/domain/calc/profit';
import { daysToPay } from '@/domain/calc/workingCapital';
import { oldestHoldSentence, payablesHeadline, payablesShare } from '@/domain/rules/headlines';
import type { Sentence } from '@/domain/rules/sentence';
import type {
  Ageing,
  Approval,
  DueAmounts,
  EntityResults,
  HeldInvoice,
  InvoiceCycleMonth,
  LocalDate,
  Month,
  PaymentRun,
  PaymentsDue,
} from '@/domain/types';

export interface ApHeadline {
  readonly title: Sentence;
  readonly share: Sentence | null;
  readonly oldest: Sentence;
  readonly columns: readonly DueColumn[];
}

/** "KWD 359K of overdue payables is on hold", why, and payments due by week. */
export function apHeadline(due: readonly PaymentsDue[], held: readonly HeldInvoice[]): ApHeadline {
  const overdue = overduePayments(due);
  return {
    title: payablesHeadline(overdue),
    share: payablesShare(overdue),
    oldest: oldestHoldSentence(oldestHold(held)),
    columns: paymentsDueByWeek(due),
  };
}

export interface NextRun {
  readonly run: PaymentRun;
  /** The run's approval, while it waits. */
  readonly approval: Approval | null;
}

/** The largest planned payment run, with its approval if it is still waiting. */
export function nextRun(
  runs: readonly PaymentRun[],
  approvals: readonly Approval[],
): NextRun | null {
  const run = [...runs].sort((a, b) => b.amount - a.amount)[0];
  if (run === undefined) return null;
  return { run, approval: approvals.find((a) => a.id === run.id) ?? null };
}

export interface ApKpis {
  readonly overdue: number;
  /** Share of all payables that is overdue, or null without payables. */
  readonly overdueShare: number | null;
  readonly nextWeek: LocalDate;
  readonly dueNextWeek: DueAmounts;
  readonly dueNextWeekTotal: number;
  readonly exceptions: number;
  readonly exceptionsValue: number;
  /** Average days to approve an invoice in the latest month, all entities. */
  readonly daysToApprove: number | null;
  readonly daysToPay: number | null;
}

export function apKpis(input: {
  readonly due: readonly PaymentsDue[];
  readonly ageing: readonly Ageing[];
  readonly held: readonly HeldInvoice[];
  readonly cycle: readonly InvoiceCycleMonth[];
  readonly results: readonly EntityResults[];
  readonly asOf: LocalDate;
  readonly reportingMonth: Month;
}): ApKpis {
  const overdue = totalDue(overduePayments(input.due));
  const payables = outstanding(addAgeing(input.ageing.map((a) => a.payables)));
  const week = nextWeekStart(input.asOf);
  const dueNextWeek = dueInWeek(input.due, week);
  const latest = [...input.cycle].sort((a, b) => a.month.localeCompare(b.month)).at(-1);
  return {
    overdue,
    overdueShare: ratio(overdue, payables),
    nextWeek: week,
    dueNextWeek,
    dueNextWeekTotal: totalDue(dueNextWeek),
    exceptions: input.held.length,
    exceptionsValue: sum(input.held.map((h) => h.amount)),
    daysToApprove: latest?.averageDaysToApprove ?? null,
    daysToPay: daysToPay(
      payables,
      lastQuarterActual(input.results, input.reportingMonth).directCost,
    ),
  };
}

/** Vendor invoices waiting for the AP Manager's approval, oldest first. */
export const invoicesWaiting = (approvals: readonly Approval[]): Approval[] =>
  waitingFor('ap', approvals)
    .filter((a) => a.type === 'vendorInvoice' && a.stage === undefined)
    .sort((a, b) => b.daysWaiting - a.daysWaiting);
