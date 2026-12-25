import type { EntityResults, ProfitLines } from '@/domain/types';
import {
  againstBudget,
  floatingBar,
  grossMargin,
  lastQuarterActual,
  marginPoints,
  netProfit,
  periodResults,
  profitBridge,
  profitEffects,
} from './profit';

const lines = (revenue: number, directCost: number, staffCost = 0, otherCost = 0): ProfitLines => ({
  revenue,
  directCost,
  staffCost,
  otherCost,
});

describe('netProfit', () => {
  it('is revenue minus every cost', () => {
    expect(netProfit(lines(1000, 400, 200, 100))).toBe(300);
  });
  it('is 0 with no amounts', () => {
    expect(netProfit(lines(0, 0))).toBe(0);
  });
  it('can be a loss', () => {
    expect(netProfit(lines(100, 150, 20, 5))).toBe(-75);
  });
});

describe('grossMargin', () => {
  it('is (revenue − direct cost) ÷ revenue', () => {
    expect(grossMargin(lines(1000, 600))).toBeCloseTo(0.4);
  });
  it('is null without revenue', () => {
    expect(grossMargin(lines(0, 50))).toBeNull();
  });
  it('is negative when direct cost exceeds revenue', () => {
    expect(grossMargin(lines(100, 130))).toBeCloseTo(-0.3);
  });
});

describe('againstBudget', () => {
  it('is actual ÷ budget − 1', () => {
    expect(againstBudget(110, 100)).toBeCloseTo(0.1);
  });
  it('is 0 on budget', () => {
    expect(againstBudget(100, 100)).toBe(0);
  });
  it('is null without a budget', () => {
    expect(againstBudget(50, 0)).toBeNull();
  });
  it('works for a loss against a profit budget', () => {
    expect(againstBudget(-50, 100)).toBeCloseTo(-1.5);
  });
});

describe('marginPoints', () => {
  it('is actual margin − budget margin', () => {
    expect(marginPoints(0.325, 0.37)).toBeCloseTo(-0.045);
  });
  it('is null when a margin is missing', () => {
    expect(marginPoints(null, 0.3)).toBeNull();
    expect(marginPoints(0.3, null)).toBeNull();
  });
});

const results: EntityResults[] = [
  {
    entity: 'KW',
    months: [
      { month: '2026-09', actual: lines(100, 50), budget: lines(90, 40) },
      { month: '2026-10', actual: lines(200, 100), budget: lines(190, 90) },
      { month: '2026-11', actual: lines(300, 150), budget: lines(310, 140) },
    ],
  },
  {
    entity: 'QA',
    months: [{ month: '2026-11', actual: lines(1000, 400), budget: lines(900, 400) }],
  },
];

describe('periodResults', () => {
  it('adds the reporting month of every entity', () => {
    const r = periodResults(results, 'month', '2026-11');
    expect(r.actual).toEqual(lines(1300, 550));
    expect(r.budget).toEqual(lines(1210, 540));
  });

  it('adds every month of the year to date', () => {
    expect(periodResults(results, 'ytd', '2026-11').actual).toEqual(lines(1600, 700));
  });

  it('is all zero for no entities', () => {
    expect(periodResults([], 'month', '2026-11').actual).toEqual(lines(0, 0));
  });

  it('calculates the group margin from totals, never by averaging', () => {
    const r = periodResults(results, 'month', '2026-11');
    expect(grossMargin(r.actual)).toBeCloseTo(750 / 1300); // the average of 50% and 60% would be 55%
  });

  it('takes the last three months for days to collect and pay', () => {
    expect(lastQuarterActual(results, '2026-11')).toEqual(lines(1600, 700));
  });
});

describe('profitEffects', () => {
  it('is positive for more revenue and less cost than budget', () => {
    const e = profitEffects({ actual: lines(110, 50, 30, 10), budget: lines(100, 60, 20, 10) });
    expect(e).toEqual({ revenue: 10, directCost: 10, staffCost: -10, otherCost: 0 });
  });
});

describe('profitBridge', () => {
  it('runs from budget profit through each line to actual profit', () => {
    const steps = profitBridge({
      actual: lines(1100, 500, 200, 90),
      budget: lines(1000, 400, 210, 100),
    });
    expect(steps).toEqual([
      { key: 'budget', value: 290, from: 0, to: 290 },
      { key: 'revenue', value: 100, from: 290, to: 390 },
      { key: 'directCost', value: -100, from: 390, to: 290 },
      { key: 'staffCost', value: 10, from: 290, to: 300 },
      { key: 'otherCost', value: 10, from: 300, to: 310 },
      { key: 'actual', value: 310, from: 0, to: 310 },
    ]);
  });

  it('ends where actual profit is', () => {
    const steps = profitBridge({ actual: lines(5, 9, 1, 2), budget: lines(7, 3, 4, 1) });
    expect(steps[4]?.to).toBe(steps[5]?.to);
  });
});

describe('floatingBar', () => {
  it.each([
    ['above zero, going up', 10, 30, { base: 10, above: 20, below: 0 }],
    ['above zero, going down', 30, 10, { base: 10, above: 20, below: 0 }],
    ['below zero', -10, -30, { base: -10, above: 0, below: -20 }],
    ['down through zero', 20, -5, { base: 0, above: 20, below: -5 }],
    ['up through zero', -5, 20, { base: 0, above: 20, below: -5 }],
    ['no change', 10, 10, { base: 10, above: 0, below: 0 }],
  ])('%s', (_, from, to, bar) => {
    expect(floatingBar(from, to)).toEqual(bar);
  });
});
