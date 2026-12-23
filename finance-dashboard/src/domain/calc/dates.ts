import type { LocalDate, Month } from '@/domain/types';

/** Parses YYYY-MM-DD as a local date (never as UTC). */
export function parseLocalDate(date: LocalDate): Date {
  const [y, m, d] = date.split('-').map(Number);
  if (y === undefined || m === undefined || d === undefined || Number.isNaN(y + m + d)) {
    throw new Error(`Not a local date: ${date}`);
  }
  return new Date(y, m - 1, d);
}

export function toLocalDate(date: Date): LocalDate {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${String(date.getFullYear())}-${p(date.getMonth() + 1)}-${p(date.getDate())}`;
}

/** The Sunday that starts the week holding this date. Weeks start on Sunday. */
export function weekStart(date: LocalDate): LocalDate {
  const d = parseLocalDate(date);
  d.setDate(d.getDate() - d.getDay());
  return toLocalDate(d);
}

/** Months of the year up to and including `month`, oldest first. */
export function yearToDate(month: Month): Month[] {
  const [year, last] = month.split('-').map(Number);
  if (year === undefined || last === undefined) throw new Error(`Not a month: ${month}`);
  return Array.from(
    { length: last },
    (_, i) => `${String(year)}-${String(i + 1).padStart(2, '0')}`,
  );
}

/** The `count` months ending with `month`, oldest first. */
export function lastMonths(month: Month, count: number): Month[] {
  const [year, m] = month.split('-').map(Number);
  if (year === undefined || m === undefined) throw new Error(`Not a month: ${month}`);
  return Array.from({ length: count }, (_, i) => {
    const d = new Date(year, m - count + i, 1);
    return `${String(d.getFullYear())}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  });
}

/** The date `days` days after `date` (before it when negative). */
export function addDays(date: LocalDate, days: number): LocalDate {
  const d = parseLocalDate(date);
  d.setDate(d.getDate() + days);
  return toLocalDate(d);
}

/** The Sunday that starts the week after the one holding this date. */
export const nextWeekStart = (date: LocalDate): LocalDate => addDays(weekStart(date), 7);
