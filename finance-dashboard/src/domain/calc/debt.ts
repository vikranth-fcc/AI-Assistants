// Debt, facilities and covenant tests. Pure functions over loaded data.
import type {
  BankAccount,
  CovenantDefinition,
  CovenantMeasure,
  CovenantTerm,
  DebtPosition,
  EntityResults,
  Kwd,
  LocalDate,
  Month,
  Repayment,
} from '@/domain/types';
import { lastMonths } from './dates';
import { ratio, sum } from './math';

export interface DebtSummary {
  readonly totalDebt: Kwd;
  readonly undrawn: Kwd;
  /** The earliest repayment date on or after `today`, with everything due that day. */
  readonly nextRepayment: Repayment | null;
}

export function debtSummary(positions: readonly DebtPosition[], today: LocalDate): DebtSummary {
  const facilities = positions.flatMap((p) => p.facilities);
  const due = positions.flatMap((p) => p.repayments).filter((r) => r.date >= today);
  const date = due.map((r) => r.date).sort()[0];
  return {
    totalDebt: sum(facilities.map((f) => f.drawn)),
    undrawn: sum(facilities.map((f) => Math.max(0, f.limit - f.drawn))),
    nextRepayment:
      date === undefined
        ? null
        : { date, amount: sum(due.filter((r) => r.date === date).map((r) => r.amount)) },
  };
}

/** A measure is null when the data for it is missing or does not cover the period. */
export type CovenantInputs = Readonly<Record<CovenantMeasure, number | null>>;

/** EBITDA for the twelve months to `month`, or null unless every entity has all twelve. */
function twelveMonthEbitda(
  positions: readonly DebtPosition[],
  results: readonly EntityResults[],
  month: Month,
): number | null {
  const months = lastMonths(month, 12);
  const values: number[] = [];
  for (const p of positions) {
    const own = results.filter((r) => r.entity === p.entity).flatMap((r) => r.months);
    for (const m of months) {
      const lines = (own.find((x) => x.month === m) ?? p.earlierMonths.find((x) => x.month === m))
        ?.actual;
      if (!lines) return null;
      values.push(lines.revenue - lines.directCost - lines.staffCost - lines.otherCost);
    }
  }
  return sum(values);
}

export function covenantInputs(input: {
  readonly positions: readonly DebtPosition[];
  readonly results: readonly EntityResults[];
  readonly bankAccounts: readonly BankAccount[];
  readonly month: Month;
}): CovenantInputs {
  const { positions, results, bankAccounts, month } = input;
  // Every entity with results must have debt data, even if it has no loans.
  const complete =
    positions.length > 0 && results.every((r) => positions.some((p) => p.entity === r.entity));
  const current = complete && positions.every((p) => p.lastTwelveMonths.month === month);
  const total = (key: 'interest' | 'principal' | 'operatingCashFlow') =>
    current ? sum(positions.map((p) => p.lastTwelveMonths[key])) : null;
  return {
    totalDebt: complete ? sum(positions.flatMap((p) => p.facilities.map((f) => f.drawn))) : null,
    cash: bankAccounts.length > 0 ? sum(bankAccounts.map((a) => a.balance)) : null,
    ebitda: complete ? twelveMonthEbitda(positions, results, month) : null,
    interest: total('interest'),
    principal: total('principal'),
    operatingCashFlow: total('operatingCashFlow'),
  };
}

export type CovenantStatus = 'met' | 'nearLimit' | 'breached';

export interface CovenantResult {
  readonly covenant: CovenantDefinition;
  readonly actual: number | null;
  /** Room left before the limit, in the same unit; negative when breached. */
  readonly headroom: number | null;
  readonly status: CovenantStatus | null;
}

function total(terms: readonly CovenantTerm[], inputs: CovenantInputs): number | null {
  let value = 0;
  for (const term of terms) {
    const measure = inputs[term.measure];
    if (measure === null) return null;
    value += term.subtract === true ? -measure : measure;
  }
  return value;
}

export function testCovenant(covenant: CovenantDefinition, inputs: CovenantInputs): CovenantResult {
  const top = total(covenant.numerator, inputs);
  const bottom = total(covenant.denominator, inputs);
  // A ratio over zero or a loss has no meaning, so it is not shown.
  const actual = top === null || bottom === null || bottom <= 0 ? null : ratio(top, bottom);
  if (actual === null) return { covenant, actual, headroom: null, status: null };
  const headroom = covenant.kind === 'maximum' ? covenant.limit - actual : actual - covenant.limit;
  const status =
    headroom < 0
      ? 'breached'
      : headroom <= covenant.limit * covenant.warnWithin
        ? 'nearLimit'
        : 'met';
  return { covenant, actual, headroom, status };
}
