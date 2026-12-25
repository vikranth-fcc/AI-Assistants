import { budgetStatus, budgetUsed, orderOverBudget, orderTotal, remainingBudget } from './budget';

describe('budget used', () => {
  it('is used ÷ budget', () => {
    expect(budgetUsed(288_000, 300_000)).toBeCloseTo(0.96);
  });
  it('is null without a budget', () => {
    expect(budgetUsed(10, 0)).toBeNull();
  });
  it('is 0 when nothing is used', () => {
    expect(budgetUsed(0, 100)).toBe(0);
  });

  it('is near the limit from 95% and over budget above 100%', () => {
    expect(budgetStatus(0.9499)).toBe('withinBudget');
    expect(budgetStatus(0.95)).toBe('nearLimit');
    expect(budgetStatus(1)).toBe('nearLimit');
    expect(budgetStatus(1.0001)).toBe('overBudget');
    expect(budgetStatus(null)).toBe('withinBudget');
    expect(budgetStatus(-0.1)).toBe('withinBudget');
  });

  it('never rounds before comparing: 94.6% is not near the limit', () => {
    expect(budgetStatus(budgetUsed(946, 1000))).toBe('withinBudget');
  });
});

describe('over budget on an order', () => {
  it('is the order amount above the remaining budget (T06: PO-7748, IT)', () => {
    const total = orderTotal([
      { item: 'Cloud hosting, months', quantity: 12, unitPrice: 4500 },
      { item: 'Backup storage', quantity: 1, unitPrice: 10000 },
    ]);
    expect(total).toBe(64_000);
    expect(orderOverBudget(total, remainingBudget(288_000, 300_000))).toBe(52_000);
  });
  it('is 0 within the budget', () => {
    expect(orderOverBudget(18_400, 120_000)).toBe(0);
  });
  it('is the whole order when the budget is already exceeded', () => {
    expect(orderOverBudget(10_000, remainingBudget(312_000, 300_000))).toBe(22_000);
  });
  it('is 0 for an order with no lines', () => {
    expect(orderOverBudget(orderTotal([]), 0)).toBe(0);
  });
});
