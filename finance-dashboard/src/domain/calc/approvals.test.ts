import type { Approval } from '@/domain/types';
import {
  approvalHeat,
  isLate,
  needsCfo,
  summarizeApprovals,
  waitingFor,
  waitingGroup,
} from './approvals';

const item = (
  id: string,
  amount: number,
  daysWaiting: number,
  stage?: Approval['stage'],
): Approval => ({
  id,
  type: stage ? 'purchaseOrder' : 'journal',
  party: 'P',
  entity: 'KW',
  amount,
  requestedBy: 'A',
  daysWaiting,
  note: '',
  ...(stage ? { stage } : {}),
});

describe('approvals', () => {
  const list = [
    item('J1', 100, 6),
    item('PO1', 200, 2, 'ap'),
    item('PO2', 300, 9, 'fm'),
    item('PO3', 50, 1, 'cfo'),
  ];

  it('shows purchase orders at the role’s step and items without steps', () => {
    expect(waitingFor('fm', list).map((a) => a.id)).toEqual(['J1', 'PO2']);
  });

  it('counts, late items and value', () => {
    expect(summarizeApprovals(waitingFor('fm', list))).toEqual({ count: 2, late: 2, value: 400 });
  });

  it('is all zero for no items', () => {
    expect(summarizeApprovals([])).toEqual({ count: 0, late: 0, value: 0 });
  });

  it('is late after more than 5 days', () => {
    expect(isLate(item('a', 1, 5))).toBe(false);
    expect(isLate(item('a', 1, 6))).toBe(true);
  });

  it('adds negative amounts, such as credit notes', () => {
    expect(summarizeApprovals([item('a', 100, 0), item('b', -40, 0)]).value).toBe(60);
  });

  it('groups waiting time as 0–2, 3–5, 6–8 and 9+ days', () => {
    expect([0, 2, 3, 5, 6, 8, 9, 30].map(waitingGroup)).toEqual([
      '0-2',
      '0-2',
      '3-5',
      '3-5',
      '6-8',
      '6-8',
      '9+',
      '9+',
    ]);
  });

  it('needs the CFO at or above the limit', () => {
    expect(needsCfo(49_999.999, 50_000)).toBe(false);
    expect(needsCfo(50_000, 50_000)).toBe(true);
  });
});

describe('approvalHeat', () => {
  it('adds value by type and waiting group, in the fixed type order', () => {
    const rows = approvalHeat([
      item('PO1', 200, 2, 'ap'),
      item('J1', 100, 6),
      item('J2', 40, 7),
      item('PO2', 300, 9, 'fm'),
    ]);
    expect(rows).toEqual([
      { type: 'journal', amounts: { '0-2': 0, '3-5': 0, '6-8': 140, '9+': 0 } },
      { type: 'purchaseOrder', amounts: { '0-2': 200, '3-5': 0, '6-8': 0, '9+': 300 } },
    ]);
  });

  it('has no rows for no items', () => {
    expect(approvalHeat([])).toEqual([]);
  });
});
