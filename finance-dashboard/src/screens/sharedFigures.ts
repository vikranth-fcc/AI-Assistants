// Finished figures that more than one screen uses. Pure functions over loaded data.
import { addAgeing, outstanding } from '@/domain/calc/ageing';
import { waitingFor } from '@/domain/calc/approvals';
import type { Ageing, AgeingAmounts, Approval, Role } from '@/domain/types';

/** Approvals without approval steps that wait for this role, oldest first. */
export const otherApprovals = (role: Role, approvals: readonly Approval[]): Approval[] =>
  waitingFor(role, approvals)
    .filter((a) => a.stage === undefined)
    .sort((a, b) => b.daysWaiting - a.daysWaiting);

export interface AgeingTotals {
  readonly receivables: AgeingAmounts;
  readonly payables: AgeingAmounts;
  readonly isEmpty: boolean;
}

/** Receivables and payables by age, added over the entities shown. */
export function ageingTotals(ageing: readonly Ageing[]): AgeingTotals {
  const receivables = addAgeing(ageing.map((a) => a.receivables));
  const payables = addAgeing(ageing.map((a) => a.payables));
  return {
    receivables,
    payables,
    isEmpty: outstanding(receivables) === 0 && outstanding(payables) === 0,
  };
}

/** Largest first, at most `limit` rows. */
export const largestFirst = <T extends { readonly overdue: number }>(
  rows: readonly T[],
  limit: number,
): T[] => [...rows].sort((a, b) => b.overdue - a.overdue).slice(0, limit);
