import type { EntityResults, Month, Period, ProfitLine, ProfitLines } from '@/domain/types';
import { lastMonths, yearToDate } from './dates';
import { ratio } from './math';

export const PROFIT_LINES: readonly ProfitLine[] = [
  'revenue',
  'directCost',
  'staffCost',
  'otherCost',
];

export const emptyLines = (): ProfitLines => ({
  revenue: 0,
  directCost: 0,
  staffCost: 0,
  otherCost: 0,
});

export const addLines = (a: ProfitLines, b: ProfitLines): ProfitLines => ({
  revenue: a.revenue + b.revenue,
  directCost: a.directCost + b.directCost,
  staffCost: a.staffCost + b.staffCost,
  otherCost: a.otherCost + b.otherCost,
});

/** Revenue − direct cost − staff cost − other cost. */
export const netProfit = (l: ProfitLines): number =>
  l.revenue - l.directCost - l.staffCost - l.otherCost;

/** (Revenue − direct cost) ÷ revenue, or null without revenue. */
export const grossMargin = (l: ProfitLines): number | null =>
  ratio(l.revenue - l.directCost, l.revenue);

/** Actual ÷ budget − 1, or null without a budget. */
export function againstBudget(actual: number, budget: number): number | null {
  const r = ratio(actual, budget);
  return r === null ? null : r - 1;
}

/** Actual margin − budget margin. Both are fractions, so 0.01 is one point. */
export function marginPoints(actual: number | null, budget: number | null): number | null {
  return actual === null || budget === null ? null : actual - budget;
}

export interface PeriodResults {
  readonly actual: ProfitLines;
  readonly budget: ProfitLines;
}

/** The months a period covers. */
export function periodMonths(period: Period, reportingMonth: Month): Month[] {
  return period === 'month' ? [reportingMonth] : yearToDate(reportingMonth);
}

/** Adds the amounts of every entity and month first; ratios are calculated from the totals. */
export function totalsFor(
  results: readonly EntityResults[],
  months: readonly Month[],
): PeriodResults {
  let actual = emptyLines();
  let budget = emptyLines();
  for (const r of results) {
    for (const m of r.months) {
      if (months.includes(m.month)) {
        actual = addLines(actual, m.actual);
        budget = addLines(budget, m.budget);
      }
    }
  }
  return { actual, budget };
}

export function periodResults(
  results: readonly EntityResults[],
  period: Period,
  reportingMonth: Month,
): PeriodResults {
  return totalsFor(results, periodMonths(period, reportingMonth));
}

/** Actual lines of the last three months, used for days to collect and days to pay. */
export const lastQuarterActual = (
  results: readonly EntityResults[],
  reportingMonth: Month,
): ProfitLines => totalsFor(results, lastMonths(reportingMonth, 3)).actual;

/**
 * Effect of each line on net profit against budget. Positive helps profit:
 * more revenue than budget, or less cost than budget.
 */
export function profitEffects(r: PeriodResults): Record<ProfitLine, number> {
  return {
    revenue: r.actual.revenue - r.budget.revenue,
    directCost: r.budget.directCost - r.actual.directCost,
    staffCost: r.budget.staffCost - r.actual.staffCost,
    otherCost: r.budget.otherCost - r.actual.otherCost,
  };
}

export type BridgeKey = 'budget' | ProfitLine | 'actual';

export interface BridgeStep {
  readonly key: BridgeKey;
  /** The amount the step shows: net profit for budget and actual, the effect for a line. */
  readonly value: number;
  /** Running net profit before and after the step. */
  readonly from: number;
  readonly to: number;
}

export interface FloatingBar {
  /** Invisible part that lifts the bar off zero. */
  readonly base: number;
  readonly above: number;
  readonly below: number;
}

/**
 * Splits a bar between two running totals for a stacked chart, which stacks amounts above and
 * below zero separately. A bar that crosses zero has a part on each side.
 */
export function floatingBar(from: number, to: number): FloatingBar {
  const low = Math.min(from, to);
  const high = Math.max(from, to);
  if (low >= 0) return { base: low, above: high - low, below: 0 };
  if (high <= 0) return { base: high, above: 0, below: low - high };
  return { base: 0, above: high, below: low };
}

/** Budget net profit, the effect of each line, then actual net profit, as a running total. */
export function profitBridge(r: PeriodResults): BridgeStep[] {
  const budget = netProfit(r.budget);
  const effects = profitEffects(r);
  const steps: BridgeStep[] = [{ key: 'budget', value: budget, from: 0, to: budget }];
  let running = budget;
  for (const line of PROFIT_LINES) {
    const value = effects[line];
    steps.push({ key: line, value, from: running, to: running + value });
    running += value;
  }
  const actual = netProfit(r.actual);
  steps.push({ key: 'actual', value: actual, from: 0, to: actual });
  return steps;
}
