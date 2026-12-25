import type { PurchaseOrderLine } from '@/domain/types';
import { ratio, sum } from './math';

export type BudgetStatus = 'withinBudget' | 'nearLimit' | 'overBudget';

export const NEAR_LIMIT = 0.95;

/** Used ÷ budget, or null without a budget. */
export const budgetUsed = (used: number, budget: number): number | null => ratio(used, budget);

/** Near limit from 95%, over budget above 100%. Uses the exact ratio, never a rounded one. */
export function budgetStatus(used: number | null): BudgetStatus {
  if (used === null) return 'withinBudget';
  if (used > 1) return 'overBudget';
  if (used >= NEAR_LIMIT) return 'nearLimit';
  return 'withinBudget';
}

/** Budget left. Negative when the budget is already exceeded. */
export const remainingBudget = (used: number, budget: number): number => budget - used;

export const orderTotal = (lines: readonly PurchaseOrderLine[]): number =>
  sum(lines.map((l) => l.quantity * l.unitPrice));

/** Order amount − remaining department budget, if above zero; otherwise 0. */
export const orderOverBudget = (orderAmount: number, remaining: number): number =>
  Math.max(0, orderAmount - remaining);
