import {
  addDays,
  nextWeekStart,
  lastMonths,
  parseLocalDate,
  toLocalDate,
  weekStart,
  yearToDate,
} from './dates';

describe('dates', () => {
  it('parses a local date without a time zone shift', () => {
    const d = parseLocalDate('2027-02-01');
    expect([d.getFullYear(), d.getMonth(), d.getDate()]).toEqual([2027, 1, 1]);
    expect(toLocalDate(d)).toBe('2027-02-01');
  });
  it('rejects text that is not a date', () => {
    expect(() => parseLocalDate('soon')).toThrow();
  });

  it('starts weeks on Sunday', () => {
    expect(weekStart('2027-02-01')).toBe('2027-01-31'); // Monday → Sunday before
    expect(weekStart('2027-01-31')).toBe('2027-01-31'); // Sunday stays
    expect(weekStart('2027-01-02')).toBe('2026-12-27'); // across a year end
  });

  it('lists year-to-date months', () => {
    expect(yearToDate('2026-01')).toEqual(['2026-01']);
    expect(yearToDate('2026-03')).toEqual(['2026-01', '2026-02', '2026-03']);
  });

  it('lists the last months across a year end', () => {
    expect(lastMonths('2026-11', 3)).toEqual(['2026-09', '2026-10', '2026-11']);
    expect(lastMonths('2027-01', 3)).toEqual(['2026-11', '2026-12', '2027-01']);
    expect(lastMonths('2026-11', 0)).toEqual([]);
  });
});

describe('addDays and nextWeekStart', () => {
  it('moves across months and years', () => {
    expect(addDays('2026-12-30', 3)).toBe('2027-01-02');
    expect(addDays('2027-03-01', -1)).toBe('2027-02-28');
  });
  it('finds the Sunday of the next week', () => {
    expect(nextWeekStart('2026-12-23')).toBe('2026-12-27');
    expect(nextWeekStart('2026-12-27')).toBe('2027-01-03');
    expect(nextWeekStart('2026-12-26')).toBe('2026-12-27');
  });
});
