import type { AgeingAmounts } from '@/domain/types';
import { addAgeing, emptyAgeing, outstanding, overdue } from './ageing';

const a = (notDue: number, d30: number, d60: number, d90: number, over: number): AgeingAmounts => ({
  notDue,
  days1to30: d30,
  days31to60: d60,
  days61to90: d90,
  over90: over,
});

describe('ageing', () => {
  it('overdue is every group except "not due"', () => {
    expect(overdue(a(1120, 310, 140, 72, 58))).toBe(580);
  });
  it('outstanding is every group', () => {
    expect(outstanding(a(1120, 310, 140, 72, 58))).toBe(1700);
  });
  it('is zero for nothing outstanding', () => {
    expect(overdue(emptyAgeing())).toBe(0);
    expect(addAgeing([])).toEqual(emptyAgeing());
  });
  it('adds one entity unchanged', () => {
    expect(addAgeing([a(1, 2, 3, 4, 5)])).toEqual(a(1, 2, 3, 4, 5));
  });
  it('adds groups of several entities', () => {
    expect(addAgeing([a(1, 2, 3, 4, 5), a(10, 20, 30, 40, 50)])).toEqual(a(11, 22, 33, 44, 55));
  });
  it('handles negative balances, such as unapplied credits', () => {
    expect(overdue(a(100, -30, 10, 0, 0))).toBe(-20);
  });
});
