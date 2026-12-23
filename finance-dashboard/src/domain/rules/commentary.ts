// CFO commentary and headline. Rules find the causes; templates write the sentences.
import { firstWeekBelowMinimum, lowestPoint, type Forecast } from '@/domain/calc/cash';
import { netProfit, PROFIT_LINES, profitEffects, type PeriodResults } from '@/domain/calc/profit';
import type { ProfitLine } from '@/domain/types';
import type { TranslationKey } from '@/i18n';
import { date, money, percent, term, text, type Sentence } from './sentence';

const LINE_TERMS: Record<ProfitLine, TranslationKey> = {
  revenue: 'terms.revenue',
  directCost: 'terms.directCost',
  staffCost: 'terms.staffCost',
  otherCost: 'terms.otherCost',
};

/** "Net profit is {amount}, {difference} {above or below} budget." */
export function profitSentence(r: PeriodResults): Sentence {
  const actual = netProfit(r.actual);
  const difference = actual - netProfit(r.budget);
  if (difference === 0) return { key: 'rules.profit.onBudget', values: { amount: money(actual) } };
  return {
    key: difference < 0 ? 'rules.profit.below' : 'rules.profit.above',
    values: { amount: money(actual), difference: money(Math.abs(difference)) },
  };
}

/** "The largest negative effect is {line}, at {amount}." Or that every line is on budget. */
export function largestNegativeEffect(r: PeriodResults): Sentence {
  const effects = profitEffects(r);
  let worst: ProfitLine | null = null;
  for (const line of PROFIT_LINES) {
    if (effects[line] < 0 && (worst === null || effects[line] < effects[worst])) worst = line;
  }
  if (worst === null) return { key: 'rules.cause.none', values: {} };
  return {
    key: 'rules.cause.largest',
    values: { line: term(LINE_TERMS[worst]), amount: money(Math.abs(effects[worst])) },
  };
}

export interface EntityProfit {
  readonly name: string;
  readonly actualProfit: number;
  readonly budgetProfit: number;
  readonly actualMargin: number | null;
  readonly budgetMargin: number | null;
}

/**
 * "{Entity} is furthest behind, {amount} under its profit budget with gross margin at {x}% against {y}%."
 * When no entity is behind, names the one closest to its budget. Null without entities.
 */
export function entityFurthestBehind(entities: readonly EntityProfit[]): Sentence | null {
  let worst: EntityProfit | null = null;
  for (const e of entities) {
    if (worst === null || e.actualProfit - e.budgetProfit < worst.actualProfit - worst.budgetProfit)
      worst = e;
  }
  if (worst === null) return null;
  const difference = worst.actualProfit - worst.budgetProfit;
  const entity = text(worst.name);
  if (difference > 0)
    return { key: 'rules.entity.ahead', values: { entity, amount: money(difference) } };
  if (difference === 0) return { key: 'rules.entity.onBudget', values: { entity } };
  if (worst.actualMargin === null || worst.budgetMargin === null) {
    return { key: 'rules.entity.behindNoMargin', values: { entity, amount: money(-difference) } };
  }
  return {
    key: 'rules.entity.behind',
    values: {
      entity,
      amount: money(-difference),
      actualMargin: percent(worst.actualMargin),
      budgetMargin: percent(worst.budgetMargin),
    },
  };
}

/** "Cash falls below the {minimum} minimum in the week of {date}." Or that it stays above. */
export function cashWarning(f: Forecast): Sentence {
  if (f.weeks.length === 0) return { key: 'rules.cash.noForecast', values: {} };
  const first = firstWeekBelowMinimum(f);
  if (first === null) {
    return {
      key: 'rules.cash.above',
      count: f.weeks.length,
      values: { minimum: money(f.minimum) },
    };
  }
  return {
    key: 'rules.cash.below',
    values: { minimum: money(f.minimum), date: date(first.weekStart) },
  };
}

/** "The lowest point is {amount} in the week of {date}, from {opening} today." Null without weeks. */
export function cashLowestPoint(f: Forecast): Sentence | null {
  const low = lowestPoint(f);
  if (low === null) return null;
  return {
    key: 'rules.cash.lowest',
    values: {
      amount: money(low.balance),
      date: date(low.weekStart),
      opening: money(f.openingBalance),
    },
  };
}
