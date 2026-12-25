import {
  formatDate,
  formatDays,
  formatKwd,
  formatKwdWhole,
  formatMillions,
  formatMoney,
  formatMonth,
  formatNumber,
  formatPercent,
  formatPoints,
  formatThousands,
} from './format';

describe('money formatters', () => {
  it('shows KWD with 3 decimals', () => {
    expect(formatKwd(52_000)).toBe('KWD 52,000.000');
    expect(formatKwd(0.125)).toBe('KWD 0.125');
    expect(formatKwd(0)).toBe('KWD 0.000');
    expect(formatKwd(-1234.5)).toBe('KWD −1,234.500');
    expect(formatKwdWhole(52_000)).toBe('KWD 52,000');
  });

  it('shows thousands and millions', () => {
    expect(formatThousands(671_300)).toBe('671K');
    expect(formatThousands(2_157_000)).toBe('2,157K');
    expect(formatThousands(0)).toBe('0K');
    expect(formatThousands(-38_000)).toBe('−38K');
    expect(formatThousands(41_200, 1)).toBe('41.2K');
    expect(formatMillions(1_876_000)).toBe('1.88M');
    expect(formatMillions(-3_015_290)).toBe('−3.02M');
  });

  it('switches to millions from KWD 1M, like the prototype', () => {
    expect(formatMoney(845_000)).toBe('KWD 845K');
    expect(formatMoney(999_400)).toBe('KWD 999K');
    expect(formatMoney(999_600)).toBe('KWD 1.00M');
    expect(formatMoney(2_140_000)).toBe('KWD 2.14M');
    expect(formatMoney(-1_500_000)).toBe('KWD −1.50M');
    expect(formatMoney(0)).toBe('KWD 0K');
  });
});

describe('percentages and points', () => {
  it('formats a fraction as a percentage', () => {
    expect(formatPercent(0.40216)).toBe('40.2%');
    expect(formatPercent(0.517, { decimals: 0 })).toBe('52%');
    expect(formatPercent(0)).toBe('0.0%');
    expect(formatPercent(-0.751)).toBe('−75.1%');
  });
  it('signs against-budget figures, and never shows −0.0%', () => {
    expect(formatPercent(0.039, { signed: true })).toBe('+3.9%');
    expect(formatPercent(-0.017, { signed: true })).toBe('−1.7%');
    expect(formatPercent(-0.0004, { signed: true })).toBe('0.0%');
    expect(formatPercent(-0.0004)).toBe('0.0%');
  });
  it('formats points', () => {
    expect(formatPoints(0.012)).toBe('+1.2 pts');
    expect(formatPoints(-0.045)).toBe('−4.5 pts');
    expect(formatPoints(0)).toBe('0.0 pts');
  });
  it('formats whole days', () => {
    expect(formatDays(65.41)).toBe('65');
    expect(formatDays(0)).toBe('0');
  });
});

describe('dates', () => {
  it('formats local dates', () => {
    expect(formatDate('2027-02-07')).toBe('7 Feb');
    expect(formatDate('2027-02-07', 'dayMonthYear')).toBe('7 Feb 2027');
    expect(formatDate('2027-02-01', 'long')).toBe('1 February 2027');
  });
  it('formats months', () => {
    expect(formatMonth('2026-11')).toBe('November 2026');
    expect(formatMonth('2026-11', false)).toBe('November');
  });
});

describe('formatNumber', () => {
  it('rounds to the given decimals and uses the minus sign', () => {
    expect(formatNumber(9.14)).toBe('9.1');
    expect(formatNumber(5, 1)).toBe('5.0');
    expect(formatNumber(-1234.56, 0)).toBe('−1,235');
  });
});
