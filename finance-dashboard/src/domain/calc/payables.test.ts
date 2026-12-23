import type { HeldInvoice, PaymentsDue } from '@/domain/types';
import {
  dueInWeek,
  heldTotal,
  oldestHold,
  overduePayments,
  shareOnHold,
  totalDue,
} from './payables';

const due = (ready: number, onHold: number, week = { ready: 0, onHold: 0 }): PaymentsDue => ({
  entity: 'KW',
  overdue: { ready, onHold },
  weeks: [{ weekStart: '2026-12-27', ...week }],
});

const held = (id: string, amount: number, daysOnHold: number): HeldInvoice => ({
  id,
  vendor: 'V',
  entity: 'KW',
  amount,
  reason: 'goodsNotReceived',
  purchaseOrder: null,
  buyer: 'B',
  daysOnHold,
});

describe('payables', () => {
  it('adds overdue amounts of several entities', () => {
    expect(overduePayments([due(120, 99), due(96, 120)])).toEqual({ ready: 216, onHold: 219 });
  });
  it('is zero for no entities', () => {
    expect(overduePayments([])).toEqual({ ready: 0, onHold: 0 });
    expect(dueInWeek([], '2026-12-27')).toEqual({ ready: 0, onHold: 0 });
  });
  it('finds a week, and nothing for a week outside the list', () => {
    const list = [due(0, 0, { ready: 130, onHold: 22 })];
    expect(totalDue(dueInWeek(list, '2026-12-27'))).toBe(152);
    expect(totalDue(dueInWeek(list, '2027-05-02'))).toBe(0);
  });
  it('gives the share on hold, or null when nothing is overdue', () => {
    expect(shareOnHold({ ready: 335, onHold: 359 })).toBeCloseTo(359 / 694);
    expect(shareOnHold({ ready: 0, onHold: 0 })).toBeNull();
  });
  it('handles negative amounts, such as credit notes', () => {
    expect(heldTotal([held('a', 50, 1), held('b', -10, 1)])).toBe(40);
  });
  it('finds the oldest hold, or null for none', () => {
    expect(oldestHold([held('a', 1, 5), held('b', 1, 21), held('c', 1, 9)])?.id).toBe('b');
    expect(oldestHold([held('a', 1, 5)])?.id).toBe('a');
    expect(oldestHold([])).toBeNull();
  });
});
