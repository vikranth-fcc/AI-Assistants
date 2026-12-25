import type { Approval } from '@/domain/types';
import {
  approvalHeat,
  approvalPath,
  approvalSteps,
  canActOn,
  isLate,
  needsCfo,
  nextStep,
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

describe('approval path', () => {
  it('adds the CFO at or above the limit', () => {
    expect(approvalPath(18_400, 'ap', 50_000)).toEqual(['ap', 'fm']);
    expect(approvalPath(72_500, 'ap', 50_000)).toEqual(['ap', 'fm', 'cfo']);
    expect(approvalPath(50_000, 'fm', 50_000)).toEqual(['ap', 'fm', 'cfo']);
  });

  it('keeps the CFO step for an order already with the CFO after the limit rises', () => {
    expect(approvalPath(64_000, 'cfo', 100_000)).toEqual(['ap', 'fm', 'cfo']);
  });

  it('gives the next step, or null at the last one', () => {
    expect(nextStep(72_500, 'ap', 50_000)).toBe('fm');
    expect(nextStep(72_500, 'fm', 50_000)).toBe('cfo');
    expect(nextStep(72_500, 'cfo', 50_000)).toBeNull();
    expect(nextStep(18_400, 'fm', 50_000)).toBeNull();
  });

  it('marks steps before the current one approved and later ones next', () => {
    expect(approvalSteps(72_500, 'fm', 50_000)).toEqual([
      { role: 'ap', status: 'approved' },
      { role: 'fm', status: 'waiting' },
      { role: 'cfo', status: 'next' },
    ]);
  });
});

describe('canActOn', () => {
  it('lets a role act on an order only at its step', () => {
    const po = item('PO', 18_400, 1, 'ap');
    expect(canActOn('ap', po, 50_000)).toBe(true);
    expect(canActOn('cfo', po, 50_000)).toBe(false);
  });

  it('follows who sees other approvals', () => {
    const small = item('J', 10_000, 1);
    const large = item('J', 60_000, 1);
    const invoice: Approval = { ...small, type: 'vendorInvoice' };
    expect(canActOn('fm', small, 50_000)).toBe(true);
    expect(canActOn('cfo', small, 50_000)).toBe(false);
    expect(canActOn('cfo', large, 50_000)).toBe(true);
    expect(canActOn('ap', small, 50_000)).toBe(false);
    expect(canActOn('ap', invoice, 50_000)).toBe(true);
  });
});
