// Presentations: the slides for each audience, and the findings used as slide titles and notes
// (docs/06-business-rules.md). Rules and templates write every sentence, no AI.
import type { BudgetStatus } from '@/domain/calc/budget';
import { againstBudget, type PeriodResults } from '@/domain/calc/profit';
import type { Month, OverdueCustomer } from '@/domain/types';
import { count, money, month, percent, text, type Sentence } from './sentence';

export const SECTIONS = [
  'summary',
  'kpis',
  'cash',
  'profit',
  'entities',
  'ageing',
  'overdue',
  'budgets',
  'close',
  'decisions',
  'own',
] as const;
export type SectionId = (typeof SECTIONS)[number];

export const AUDIENCES = ['board', 'month', 'lender', 'blank'] as const;
export type Audience = (typeof AUDIENCES)[number];

/** The slides each audience starts with, in order. The cover always comes first. */
export const AUDIENCE_SECTIONS: Readonly<Record<Audience, readonly SectionId[]>> = {
  board: ['summary', 'kpis', 'profit', 'entities', 'cash', 'decisions'],
  month: ['summary', 'kpis', 'profit', 'entities', 'budgets', 'ageing', 'close', 'decisions'],
  lender: ['summary', 'kpis', 'cash', 'ageing'],
  blank: ['summary'],
};

/** "Revenue is {difference} below budget." A difference that shows as 0.0% is on budget. */
export function revenueSentence(r: PeriodResults): Sentence {
  const difference = againstBudget(r.actual.revenue, r.budget.revenue);
  if (difference === null) {
    return { key: 'rules.revenue.noBudget', values: { amount: money(r.actual.revenue) } };
  }
  if (Math.abs(difference) < 0.0005) return { key: 'rules.revenue.onBudget', values: {} };
  return {
    key: difference < 0 ? 'rules.revenue.below' : 'rules.revenue.above',
    values: { difference: percent(Math.abs(difference)) },
  };
}

/** "{amount} of receivables is overdue." */
export const overdueSentence = (overdue: number): Sentence =>
  overdue > 0
    ? { key: 'rules.overdue.some', values: { amount: money(overdue) } }
    : { key: 'rules.overdue.none', values: {} };

/** "Customers owe {amount} past the due date, {share} of receivables." */
export const overdueShareSentence = (overdue: number, share: number | null): Sentence =>
  overdue > 0 && share !== null
    ? { key: 'rules.overdue.share', values: { amount: money(overdue), share: percent(share, 0) } }
    : { key: 'rules.overdue.none', values: {} };

/** "Customers take {days} days to pay on average, against a target of {target}." */
export const collectSentence = (days: number, target: number): Sentence => ({
  key: 'rules.collect',
  values: { days: count(days), target: count(target) },
});

/** "{customer} has the largest overdue balance, {amount}." Expects the largest first. */
export function largestCustomerSentence(customers: readonly OverdueCustomer[]): Sentence {
  const first = customers[0];
  if (!first) return { key: 'rules.customers.none', values: {} };
  return {
    key: 'rules.customers.largest',
    values: { customer: text(first.name), amount: money(first.overdue) },
  };
}

/** "The oldest overdue balance is from {customer}, at {n} days." Null without customers. */
export function oldestCustomerSentence(customers: readonly OverdueCustomer[]): Sentence | null {
  let oldest: OverdueCustomer | null = null;
  for (const c of customers) if (oldest === null || c.oldestDays > oldest.oldestDays) oldest = c;
  if (oldest === null) return null;
  return {
    key: 'rules.customers.oldest',
    count: oldest.oldestDays,
    values: { customer: text(oldest.name) },
  };
}

/** Names the department over budget, or counts them. Then those near the limit. */
export function budgetSentence(
  rows: readonly { readonly department: string; readonly status: BudgetStatus }[],
): Sentence {
  if (rows.length === 0) return { key: 'rules.budgets.none', values: {} };
  const over = rows.filter((r) => r.status === 'overBudget');
  const near = rows.filter((r) => r.status === 'nearLimit');
  const [found, one, several] =
    over.length > 0
      ? ([over, 'rules.budgets.overOne', 'rules.budgets.over'] as const)
      : ([near, 'rules.budgets.nearOne', 'rules.budgets.near'] as const);
  const first = found[0];
  if (!first) return { key: 'rules.budgets.within', values: {} };
  return found.length === 1
    ? { key: one, values: { department: text(first.department) } }
    : { key: several, values: { count: count(found.length) } };
}

/** "The {month} close is {percent} complete." Expects a whole percentage. */
export function closeSentence(percentDone: number | null, allDone: boolean, m: Month): Sentence {
  if (percentDone === null) return { key: 'rules.close.noTasks', values: { month: month(m) } };
  if (allDone) return { key: 'rules.close.allDone', values: { month: month(m) } };
  return {
    key: 'rules.close.percent',
    values: { month: month(m), percent: percent(percentDone / 100, 0) },
  };
}

/** "{n} items need a CFO decision." */
export const decisionsSentence = (items: number): Sentence =>
  items === 0
    ? { key: 'rules.decisions.none', values: {} }
    : { key: 'rules.decisions.needed', count: items, values: {} };

export const decisionsWorth = (total: number): Sentence => ({
  key: 'rules.decisions.worth',
  values: { amount: money(total) },
});
