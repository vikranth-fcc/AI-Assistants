import type { DueAmounts, HeldInvoice, HoldReason, LocalDate, PaymentsDue } from '@/domain/types';
import { ratio, sum } from './math';

const add = (a: DueAmounts, b: DueAmounts): DueAmounts => ({
  ready: a.ready + b.ready,
  onHold: a.onHold + b.onHold,
});
const none: DueAmounts = { ready: 0, onHold: 0 };

export const totalDue = (d: DueAmounts): number => d.ready + d.onHold;

/** Overdue payables of several entities, split into ready and on hold. */
export const overduePayments = (list: readonly PaymentsDue[]): DueAmounts =>
  list.map((p) => p.overdue).reduce(add, none);

/** Payments due in the week that starts on `week`, for several entities. */
export const dueInWeek = (list: readonly PaymentsDue[], week: LocalDate): DueAmounts =>
  list.flatMap((p) => p.weeks.filter((w) => w.weekStart === week)).reduce(add, none);

/** Share of overdue payables that is on hold, or null when nothing is overdue. */
export const shareOnHold = (d: DueAmounts): number | null => ratio(d.onHold, totalDue(d));

export const heldTotal = (invoices: readonly HeldInvoice[]): number =>
  sum(invoices.map((i) => i.amount));

/** The invoice on hold the longest, or null if none. */
export const oldestHold = (invoices: readonly HeldInvoice[]): HeldInvoice | null =>
  invoices.reduce<HeldInvoice | null>(
    (o, i) => (o === null || i.daysOnHold > o.daysOnHold ? i : o),
    null,
  );

export interface DueColumn extends DueAmounts {
  /** Sunday that starts the week, or null for the amounts already overdue. */
  readonly weekStart: LocalDate | null;
  readonly total: number;
}

/** Overdue amounts, then each week in date order, added over several entities. */
export function paymentsDueByWeek(list: readonly PaymentsDue[]): DueColumn[] {
  const column = (weekStart: LocalDate | null, d: DueAmounts): DueColumn => ({
    weekStart,
    ...d,
    total: totalDue(d),
  });
  if (list.length === 0) return [];
  const weeks = [...new Set(list.flatMap((p) => p.weeks.map((w) => w.weekStart)))].sort();
  return [column(null, overduePayments(list)), ...weeks.map((w) => column(w, dueInWeek(list, w)))];
}

export interface HoldReasonTotal {
  readonly reason: HoldReason;
  readonly count: number;
  readonly amount: number;
}

/** Value and number of invoices on hold for each reason, largest value first. */
export function holdsByReason(invoices: readonly HeldInvoice[]): HoldReasonTotal[] {
  const totals = new Map<HoldReason, HoldReasonTotal>();
  for (const i of invoices) {
    const t = totals.get(i.reason) ?? { reason: i.reason, count: 0, amount: 0 };
    totals.set(i.reason, { ...t, count: t.count + 1, amount: t.amount + i.amount });
  }
  return [...totals.values()].sort((a, b) => b.amount - a.amount);
}
