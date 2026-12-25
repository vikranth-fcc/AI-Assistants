// Formatters. Use them only at display: calculations keep full, unrounded values.
import { parseLocalDate } from '@/domain/calc/dates';
import type { LocalDate, Month } from '@/domain/types';
import { signedNumber } from './bidi';
import { t, type TranslationKey } from './index';
import { getLanguage, isRtl, type Language } from './language';

const MINUS = '\u2212';
const NUMBER_LOCALE = 'en-US';
/** Arabic keeps Western digits and the Gregorian calendar, with the month names used in the Gulf. */
const DATE_LOCALE: Readonly<Record<Language, string>> = {
  en: 'en-GB',
  ar: 'ar-KW-u-ca-gregory-nu-latn',
};

/** A finished number with its unit. */
const unit = (key: TranslationKey, n: string): string => t(key, { n });

function number(
  value: number,
  decimals: number,
  sign: 'negative' | 'exceptZero' = 'negative',
): string {
  const text = new Intl.NumberFormat(NUMBER_LOCALE, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
    signDisplay: sign,
  })
    .format(value)
    .replace('-', MINUS);
  return isRtl() ? signedNumber(text) : text;
}

/** Full KWD with its 3 decimals: "KWD 52,000.000". */
export const formatKwd = (value: number): string => unit('format.kwd', number(value, 3));

/** Whole KWD, for amounts that are always whole, such as order totals: "KWD 52,000". */
export const formatKwdWhole = (value: number): string => unit('format.kwd', number(value, 0));

/** KWD thousands: "671K". With `signed`, a positive value has a plus: "+12K". */
export const formatThousands = (value: number, decimals = 0, signed = false): string =>
  unit(
    'format.thousands',
    number(value / 1000, decimals, signed && value > 0 ? 'exceptZero' : 'negative'),
  );

/** KWD millions: "1.88M". */
export const formatMillions = (value: number, decimals = 2): string =>
  unit('format.millions', number(value / 1_000_000, decimals));

/** Adds the currency to a shortened amount: "KWD 671K". */
export const withKwd = (amount: string): string => unit('format.kwd', amount);

/** Short money, as in headlines: millions from KWD 1M, otherwise thousands. "KWD 1.88M", "KWD 671K". */
export function formatMoney(value: number): string {
  const rounded = Math.round(value / 1000) * 1000;
  return withKwd(Math.abs(rounded) >= 1_000_000 ? formatMillions(value) : formatThousands(value));
}

export interface PercentOptions {
  readonly decimals?: number;
  /** Show + for positive values, as in "against budget" figures. */
  readonly signed?: boolean;
}

/** A fraction as a percentage: 0.402 → "40.2%", signed −0.017 → "−1.7%". */
export function formatPercent(fraction: number, options: PercentOptions = {}): string {
  const { decimals = 1, signed = false } = options;
  return `${number(fraction * 100, decimals, signed ? 'exceptZero' : 'negative')}%`;
}

/** A difference of two fractions in points: 0.012 → "+1.2 pts". */
export const formatPoints = (fraction: number, decimals = 1): string =>
  unit('format.points', number(fraction * 100, decimals, 'exceptZero'));

/** A plain number with fixed decimals: 9.14 → "9.1". */
export const formatNumber = (value: number, decimals = 1): string => number(value, decimals);

/** Whole days: "65". */
export const formatDays = (days: number): string => number(days, 0);

export type DateStyle = 'dayMonth' | 'dayMonthYear' | 'long';

const DATE_OPTIONS: Record<DateStyle, Intl.DateTimeFormatOptions> = {
  dayMonth: { day: 'numeric', month: 'short' },
  dayMonthYear: { day: 'numeric', month: 'short', year: 'numeric' },
  long: { day: 'numeric', month: 'long', year: 'numeric' },
};

/** A local date: "7 Feb", "7 Feb 2027" or "7 February 2027". */
export const formatDate = (date: LocalDate, style: DateStyle = 'dayMonth'): string =>
  parseLocalDate(date).toLocaleDateString(DATE_LOCALE[getLanguage()], DATE_OPTIONS[style]);

/** A month: "November 2026", or "November" without the year. */
export function formatMonth(month: Month, withYear = true): string {
  return parseLocalDate(`${month}-01`).toLocaleDateString(DATE_LOCALE[getLanguage()], {
    month: 'long',
    ...(withYear ? { year: 'numeric' } : {}),
  });
}

/** A month in a short axis label: "Nov". Arabic months have no short form. */
export const formatShortMonth = (month: Month): string =>
  parseLocalDate(`${month}-01`).toLocaleDateString(DATE_LOCALE[getLanguage()], { month: 'short' });
