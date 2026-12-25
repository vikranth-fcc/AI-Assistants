import type { CashForecast, LocalDate, PromiseToPay } from '@/domain/types';
import { weekStart } from './dates';
import { sum } from './math';

export interface ForecastWeek {
  readonly weekStart: LocalDate;
  readonly balance: number;
}

export interface Forecast {
  readonly openingBalance: number;
  /** The group minimum is the sum of the entity minimums. */
  readonly minimum: number;
  readonly weeks: readonly ForecastWeek[];
}

/**
 * Forecast balance: opening balance + each week's net cash flow, including expected receipts.
 * A promise to pay moves its receipt to the week of the promised date. A receipt whose week is
 * outside the forecast is left out.
 */
export function forecastCash(
  forecasts: readonly CashForecast[],
  promises: readonly PromiseToPay[] = [],
): Forecast {
  const flows = new Map<LocalDate, number>();
  for (const f of forecasts) {
    for (const w of f.weeks) flows.set(w.weekStart, (flows.get(w.weekStart) ?? 0) + w.netFlow);
  }
  for (const f of forecasts) {
    for (const r of f.expectedReceipts) {
      const promise = promises.find((p) => p.receiptId === r.id);
      const week = weekStart(promise?.promisedDate ?? r.expectedDate);
      const current = flows.get(week);
      if (current !== undefined) flows.set(week, current + r.amount);
    }
  }
  const openingBalance = sum(forecasts.map((f) => f.openingBalance));
  let balance = openingBalance;
  const weeks = [...flows.keys()].sort().map((w) => {
    balance += flows.get(w) ?? 0;
    return { weekStart: w, balance };
  });
  return { openingBalance, minimum: sum(forecasts.map((f) => f.minimum)), weeks };
}

/** First week where the balance is below the minimum, or null if there is none. */
export function firstWeekBelowMinimum(f: Forecast): ForecastWeek | null {
  return f.weeks.find((w) => w.balance < f.minimum) ?? null;
}

/** The week with the lowest balance (the first, if several are equal), or null without weeks. */
export function lowestPoint(f: Forecast): ForecastWeek | null {
  let low: ForecastWeek | null = null;
  for (const w of f.weeks) if (low === null || w.balance < low.balance) low = w;
  return low;
}
