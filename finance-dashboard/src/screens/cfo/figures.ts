// Finished figures for the CFO screen. Pure functions over loaded data.
import { addAgeing, outstanding } from '@/domain/calc/ageing';
import { waitingFor } from '@/domain/calc/approvals';
import { forecastCash, lowestPoint, type Forecast, type ForecastWeek } from '@/domain/calc/cash';
import { closePercentage, isPeriodClosed } from '@/domain/calc/close';
import { yearToDate } from '@/domain/calc/dates';
import {
  againstBudget,
  grossMargin,
  lastQuarterActual,
  marginPoints,
  netProfit,
  periodResults,
  profitBridge,
  totalsFor,
  type BridgeStep,
  type PeriodResults,
} from '@/domain/calc/profit';
import { daysToCollect, daysToPay } from '@/domain/calc/workingCapital';
import {
  cashLowestPoint,
  cashWarning,
  entityFurthestBehind,
  largestNegativeEffect,
  profitSentence,
} from '@/domain/rules/commentary';
import type { Sentence } from '@/domain/rules/sentence';
import type {
  Ageing,
  Approval,
  CashForecast,
  CloseTask,
  Entity,
  EntityResults,
  Month,
  Period,
  PromiseToPay,
} from '@/domain/types';

export interface CfoHeadline {
  readonly title: Sentence;
  readonly lowestSentence: Sentence | null;
  readonly forecast: Forecast;
  readonly lowest: ForecastWeek | null;
}

/** "Cash falls below the minimum in the week of …", the lowest point, and the forecast. */
export function cfoHeadline(
  forecasts: readonly CashForecast[],
  promises: readonly PromiseToPay[],
): CfoHeadline {
  const forecast = forecastCash(forecasts, promises);
  return {
    title: cashWarning(forecast),
    lowestSentence: cashLowestPoint(forecast),
    forecast,
    lowest: lowestPoint(forecast),
  };
}

export interface TrendPoint {
  readonly month: Month;
  readonly value: number;
}

export interface Measure {
  readonly value: number | null;
  /** Against budget: a fraction for amounts, a difference of fractions for the margin. */
  readonly againstBudget: number | null;
  /** The measure for each month of the year, for the trend line. */
  readonly trend: readonly TrendPoint[];
}

export interface CfoKpis {
  readonly revenue: Measure;
  readonly grossMargin: Measure;
  readonly netProfit: Measure;
  readonly daysToCollect: number | null;
  readonly daysToPay: number | null;
}

export function cfoKpis(input: {
  readonly results: readonly EntityResults[];
  readonly ageing: readonly Ageing[];
  readonly period: Period;
  readonly reportingMonth: Month;
}): CfoKpis {
  const r = periodResults(input.results, input.period, input.reportingMonth);
  const months = yearToDate(input.reportingMonth).map((m) => ({
    month: m,
    lines: totalsFor(input.results, [m]).actual,
  }));
  const trend = (f: (l: (typeof months)[number]['lines']) => number | null): TrendPoint[] =>
    months.flatMap(({ month, lines }) => {
      const value = f(lines);
      return value === null ? [] : [{ month, value }];
    });
  const quarter = lastQuarterActual(input.results, input.reportingMonth);
  return {
    revenue: {
      value: r.actual.revenue,
      againstBudget: againstBudget(r.actual.revenue, r.budget.revenue),
      trend: trend((l) => l.revenue),
    },
    grossMargin: {
      value: grossMargin(r.actual),
      againstBudget: marginPoints(grossMargin(r.actual), grossMargin(r.budget)),
      trend: trend(grossMargin),
    },
    netProfit: {
      value: netProfit(r.actual),
      againstBudget: againstBudget(netProfit(r.actual), netProfit(r.budget)),
      trend: trend(netProfit),
    },
    daysToCollect: daysToCollect(
      outstanding(addAgeing(input.ageing.map((a) => a.receivables))),
      quarter.revenue,
    ),
    daysToPay: daysToPay(
      outstanding(addAgeing(input.ageing.map((a) => a.payables))),
      quarter.directCost,
    ),
  };
}

export interface Provisional {
  readonly provisional: boolean;
  readonly percent: number | null;
}

/** Figures are provisional while the period's close is not finished. */
export const provisional = (tasks: readonly CloseTask[]): Provisional => ({
  provisional: !isPeriodClosed(tasks),
  percent: closePercentage(tasks),
});

export const bridge = (
  results: readonly EntityResults[],
  period: Period,
  month: Month,
): BridgeStep[] =>
  results.length === 0 ? [] : profitBridge(periodResults(results, period, month));

export interface EntityRow {
  readonly entity: Entity;
  readonly results: PeriodResults;
}

/** Each entity's results for the period, in the order of the entity list. */
export function entityResults(
  results: readonly EntityResults[],
  entities: readonly Entity[],
  period: Period,
  month: Month,
): EntityRow[] {
  return entities
    .filter((e) => results.some((r) => r.entity === e.code))
    .map((e) => ({
      entity: e,
      results: periodResults(
        results.filter((r) => r.entity === e.code),
        period,
        month,
      ),
    }));
}

/** The commentary for review, written by rules: profit, its cause, the entity behind, cash. */
export function commentary(input: {
  readonly results: readonly EntityResults[];
  readonly entities: readonly Entity[];
  readonly period: Period;
  readonly reportingMonth: Month;
  readonly forecast: Forecast;
}): Sentence[] {
  if (input.results.length === 0) return [];
  const r = periodResults(input.results, input.period, input.reportingMonth);
  const behind = entityFurthestBehind(
    entityResults(input.results, input.entities, input.period, input.reportingMonth).map(
      ({ entity, results }) => ({
        name: entity.name,
        actualProfit: netProfit(results.actual),
        budgetProfit: netProfit(results.budget),
        actualMargin: grossMargin(results.actual),
        budgetMargin: grossMargin(results.budget),
      }),
    ),
  );
  return [
    profitSentence(r),
    largestNegativeEffect(r),
    ...(behind ? [behind] : []),
    cashWarning(input.forecast),
  ];
}

/** Approvals at or above the high-value limit that wait for the CFO, largest first. */
export const highValueApprovals = (approvals: readonly Approval[], limit: number): Approval[] =>
  waitingFor('cfo', approvals)
    .filter((a) => a.stage === undefined && a.amount >= limit)
    .sort((a, b) => b.amount - a.amount);
