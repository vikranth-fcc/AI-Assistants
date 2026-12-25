import type { OverdueCustomer, ProfitLines } from '@/domain/types';
import { renderSentence } from '@/i18n/sentence';
import {
  AUDIENCE_SECTIONS,
  budgetSentence,
  closeSentence,
  decisionsSentence,
  largestCustomerSentence,
  oldestCustomerSentence,
  overdueSentence,
  revenueSentence,
  SECTIONS,
} from './presentations';

const revenue = (actual: number, budget: number) => {
  const lines = (r: number): ProfitLines => ({
    revenue: r,
    directCost: 0,
    staffCost: 0,
    otherCost: 0,
  });
  return renderSentence(revenueSentence({ actual: lines(actual), budget: lines(budget) }));
};
const customer = (name: string, overdue: number, oldestDays: number): OverdueCustomer => ({
  name,
  entity: 'KW',
  overdue,
  oldestDays,
});
const budgets = (...status: ('withinBudget' | 'nearLimit' | 'overBudget')[]) =>
  renderSentence(
    budgetSentence(status.map((s, i) => ({ department: `D${String(i)}`, status: s }))),
  );

describe('slides for each audience (docs/06-business-rules.md)', () => {
  it('has the documented slides', () => {
    expect(AUDIENCE_SECTIONS).toEqual({
      board: ['summary', 'kpis', 'profit', 'entities', 'cash', 'decisions'],
      month: ['summary', 'kpis', 'profit', 'entities', 'budgets', 'ageing', 'close', 'decisions'],
      lender: ['summary', 'kpis', 'cash', 'ageing'],
      blank: ['summary'],
    });
    expect(SECTIONS).toHaveLength(11);
  });
});

describe('findings', () => {
  it('revenue: below, above, on budget and without a budget', () => {
    expect(revenue(983, 1000)).toBe('Revenue is 1.7% below budget.');
    expect(revenue(1039, 1000)).toBe('Revenue is 3.9% above budget.');
    expect(revenue(1000, 1000)).toBe('Revenue is on budget.');
    expect(revenue(10_002, 10_000)).toBe('Revenue is on budget.');
    expect(revenue(5000, 0)).toBe('Revenue is KWD 5K.');
  });

  it('receivables: some and none overdue', () => {
    expect(renderSentence(overdueSentence(1_876_000))).toBe('KWD 1.88M of receivables is overdue.');
    expect(renderSentence(overdueSentence(0))).toBe('No receivables are overdue.');
  });

  it('customers: largest, oldest and none', () => {
    const list = [customer('A', 200, 5), customer('B', 100, 1)];
    expect(renderSentence(largestCustomerSentence(list))).toMatch(/^A has the largest/);
    const oldest = oldestCustomerSentence([customer('B', 100, 1)]);
    expect(oldest && renderSentence(oldest)).toBe(
      'The oldest overdue balance is from B, at 1 day.',
    );
    expect(oldestCustomerSentence([])).toBeNull();
    expect(renderSentence(largestCustomerSentence([]))).toBe('No customers are overdue.');
  });

  it('budgets: over comes before near, one is named, several are counted', () => {
    expect(budgets('nearLimit', 'overBudget')).toBe('D1 is over its year-to-date budget.');
    expect(budgets('overBudget', 'overBudget')).toBe(
      '2 departments are over their year-to-date budgets.',
    );
    expect(budgets('withinBudget', 'nearLimit')).toBe('D1 is near its year-to-date budget limit.');
    expect(budgets('withinBudget')).toBe('Every department is within its year-to-date budget.');
    expect(budgets()).toBe('No department budgets are set.');
  });

  it('close and decisions', () => {
    expect(renderSentence(closeSentence(75, false, '2026-11'))).toBe(
      'The November close is 75% complete.',
    );
    expect(renderSentence(closeSentence(100, true, '2026-11'))).toBe(
      'All November close tasks are done.',
    );
    expect(renderSentence(closeSentence(null, false, '2026-11'))).toBe(
      'There are no November close tasks.',
    );
    expect(renderSentence(decisionsSentence(1))).toBe('1 item needs a CFO decision.');
    expect(renderSentence(decisionsSentence(0))).toBe('No items need a CFO decision.');
  });
});
