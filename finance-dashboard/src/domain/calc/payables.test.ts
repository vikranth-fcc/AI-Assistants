import type { HeldInvoice, PaymentsDue } from '@/domain/types';
import {
  dueInWeek,
  heldTotal,
  holdsByReason,
  oldestHold,
  overduePayments,
  paymentsDueByWeek,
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

describe('paymentsDueByWeek', () => {
  const entity = (code: PaymentsDue['entity'], weeks: PaymentsDue['weeks']): PaymentsDue => ({
    entity: code,
    overdue: { ready: 10, onHold: 5 },
    weeks,
  });

  it('starts with overdue, then adds each week of every entity in date order', () => {
    const cols = paymentsDueByWeek([
      entity('KW', [
        { weekStart: '2027-01-03', ready: 1, onHold: 2 },
        { weekStart: '2026-12-27', ready: 3, onHold: 0 },
      ]),
      entity('SA', [{ weekStart: '2026-12-27', ready: 4, onHold: 6 }]),
    ]);
    expect(cols).toEqual([
      { weekStart: null, ready: 20, onHold: 10, total: 30 },
      { weekStart: '2026-12-27', ready: 7, onHold: 6, total: 13 },
      { weekStart: '2027-01-03', ready: 1, onHold: 2, total: 3 },
    ]);
  });

  it('is empty with no entities', () => {
    expect(paymentsDueByWeek([])).toEqual([]);
  });
});

describe('holdsByReason', () => {
  it('adds value and count per reason, largest value first', () => {
    const list: HeldInvoice[] = [
      held('A', 100, 1),
      { ...held('B', 500, 2), reason: 'possibleDuplicate' },
      held('C', 50, 3),
    ];
    expect(holdsByReason(list)).toEqual([
      { reason: 'possibleDuplicate', count: 1, amount: 500 },
      { reason: 'goodsNotReceived', count: 2, amount: 150 },
    ]);
  });

  it('is empty with no invoices', () => {
    expect(holdsByReason([])).toEqual([]);
  });
});
