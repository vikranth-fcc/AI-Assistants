import { AGEING_GROUPS, type AgeingAmounts } from '@/domain/types';
import { sum } from './math';

export const emptyAgeing = (): AgeingAmounts => ({
  notDue: 0,
  days1to30: 0,
  days31to60: 0,
  days61to90: 0,
  over90: 0,
});

/** Adds ageing groups of several entities. */
export function addAgeing(list: readonly AgeingAmounts[]): AgeingAmounts {
  const total = { ...emptyAgeing() };
  for (const a of list) for (const g of AGEING_GROUPS) total[g] += a[g];
  return total;
}

/** Everything outstanding, due or not. */
export const outstanding = (a: AgeingAmounts): number => sum(AGEING_GROUPS.map((g) => a[g]));

/** Sum of all ageing groups except "not due". */
export const overdue = (a: AgeingAmounts): number => outstanding(a) - a.notDue;
