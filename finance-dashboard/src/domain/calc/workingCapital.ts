import { ratio } from './math';

/** Days in the September to November 2026 quarter. In live use, pass the actual number of days. */
export const QUARTER_DAYS = 91;

/** Days to collect (DSO): total receivables ÷ revenue of the last 3 months × days. */
export function daysToCollect(
  receivables: number,
  revenueLast3Months: number,
  days = QUARTER_DAYS,
): number | null {
  const r = ratio(receivables, revenueLast3Months);
  return r === null ? null : r * days;
}

/** Days to pay (DPO): total payables ÷ direct cost of the last 3 months × days. */
export function daysToPay(
  payables: number,
  directCostLast3Months: number,
  days = QUARTER_DAYS,
): number | null {
  const r = ratio(payables, directCostLast3Months);
  return r === null ? null : r * days;
}
