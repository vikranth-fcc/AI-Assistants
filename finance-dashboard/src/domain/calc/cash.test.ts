import type { CashForecast } from '@/domain/types';
import { createSampleData } from '@/data/sample';
import { firstWeekBelowMinimum, forecastCash, lowestPoint } from './cash';

const entity = (flows: number[], opening = 100, minimum = 50): CashForecast => ({
  entity: 'KW',
  openingBalance: opening,
  minimum,
  weeks: flows.map((netFlow, i) => ({
    weekStart: `2027-01-${String(3 + i * 7).padStart(2, '0')}`,
    netFlow,
  })),
  expectedReceipts: [],
});

describe('forecastCash', () => {
  it('adds each week to the opening balance', () => {
    const f = forecastCash([entity([-20, 10, -60])]);
    expect(f.weeks.map((w) => w.balance)).toEqual([80, 90, 30]);
  });
  it('adds entities first; the group minimum is the sum', () => {
    const f = forecastCash([entity([10], 100, 50), entity([-30], 200, 70)]);
    expect(f.openingBalance).toBe(300);
    expect(f.minimum).toBe(120);
    expect(f.weeks).toEqual([{ weekStart: '2027-01-03', balance: 280 }]);
  });
  it('is empty without forecasts', () => {
    const f = forecastCash([]);
    expect(f).toEqual({ openingBalance: 0, minimum: 0, weeks: [] });
    expect(firstWeekBelowMinimum(f)).toBeNull();
    expect(lowestPoint(f)).toBeNull();
  });
});

describe('cash warning', () => {
  it('finds the first week below the minimum, not one equal to it', () => {
    const f = forecastCash([entity([-50, -1, 100])]);
    expect(firstWeekBelowMinimum(f)?.weekStart).toBe('2027-01-10');
  });
  it('is null when cash stays above the minimum', () => {
    expect(firstWeekBelowMinimum(forecastCash([entity([5, 5])]))).toBeNull();
  });
  it('finds the lowest point, the first of equal ones', () => {
    expect(lowestPoint(forecastCash([entity([-10, 0, 5, -5])]))).toEqual({
      weekStart: '2027-01-03',
      balance: 90,
    });
  });
  it('finds a negative balance', () => {
    expect(lowestPoint(forecastCash([entity([-150])]))?.balance).toBe(-50);
  });
});

describe('promise to pay', () => {
  const sample = createSampleData().cashForecasts;

  it('moves the receipt to the week of the promised date (T09: first week below changes to 21 Feb)', () => {
    expect(firstWeekBelowMinimum(forecastCash(sample))?.weekStart).toBe('2027-02-07');
    const promised = forecastCash(sample, [
      { receiptId: 'RCPT-GULFSTAR', promisedDate: '2027-02-01' },
    ]);
    expect(firstWeekBelowMinimum(promised)?.weekStart).toBe('2027-02-21');
    expect(promised.weeks.find((w) => w.weekStart === '2027-01-31')?.balance).toBe(1_958_000);
  });

  it('does not change the final balance', () => {
    const before = forecastCash(sample).weeks.at(-1)?.balance;
    const after = forecastCash(sample, [
      { receiptId: 'RCPT-GULFSTAR', promisedDate: '2027-02-01' },
    ]).weeks.at(-1)?.balance;
    expect(after).toBe(before);
  });

  it('ignores a promise for an unknown receipt', () => {
    expect(forecastCash(sample, [{ receiptId: 'nope', promisedDate: '2027-01-01' }])).toEqual(
      forecastCash(sample),
    );
  });
});
