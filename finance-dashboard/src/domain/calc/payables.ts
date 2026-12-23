import type { DueAmounts, HeldInvoice, LocalDate, PaymentsDue } from '@/domain/types';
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
