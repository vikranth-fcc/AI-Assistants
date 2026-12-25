// The action pattern over sample data: checks, changes, refusals, the log and undo.
// Scenario IDs (T01 and so on) are from docs/08-test-plan.md.
import { SampleDataService } from '@/data/sample/SampleDataService';
import { createSampleData } from '@/data/sample';
import type { ActionSource, Approval, ConfirmedAction, Role } from '@/domain/types';
import { createConfirmedAction } from './confirmation';
import { decisionInput } from './decide';
import { evaluateAction } from './registry';
import {
  cancelAction,
  confirmedInput,
  loadActionData,
  recheckAction,
  reviewAction,
} from './runner';

const ALL = { entity: 'all', period: 'month' } as const;
const NOW = new Date(2026, 11, 23, 9, 30);

const service = () => new SampleDataService(undefined, () => NOW);

async function approval(s: SampleDataService, id: string): Promise<Approval | undefined> {
  return (await s.getApprovals(ALL)).find((a) => a.id === id);
}

/** Review, then confirm as ConfirmStep would: check again, then run the confirmed action. */
async function act(
  s: SampleDataService,
  role: Role,
  type: string,
  input: unknown,
  source: ActionSource = 'screen',
) {
  const review = await reviewAction(s, { type, role, source, input });
  if (review.status === 'refused') return { status: 'refused' as const, reason: review.reason };
  const again = await recheckAction(s, review.request);
  if (again !== null) return { status: 'refused' as const, reason: again };
  return s.runAction(createConfirmedAction(review.request.type, confirmedInput(review)));
}

async function decide(
  s: SampleDataService,
  role: Role,
  kind: 'approve' | 'reject',
  id: string,
  comment = '',
) {
  const item = await approval(s, id);
  if (!item) throw new Error(`No ${id} in the sample`);
  return act(s, role, kind, decisionInput(item, comment));
}

/** A confirmed action made directly, skipping the review, to test the service's own checks. */
async function confirmedApprove(
  s: SampleDataService,
  role: Role,
  id: string,
): Promise<ConfirmedAction> {
  const item = await approval(s, id);
  if (!item) throw new Error(`No ${id} in the sample`);
  return createConfirmedAction('approve', {
    role,
    source: 'screen',
    input: decisionInput(item, ''),
    logText: 'test',
  });
}

const overdueOnHold = async (s: SampleDataService) =>
  (await s.getPaymentsDue(ALL)).reduce((total, p) => total + p.overdue.onHold, 0);

describe('purchase order approvals', () => {
  it('T01: AP approves PO-7759 and it moves to the Finance Manager', async () => {
    const s = service();
    expect(await decide(s, 'ap', 'approve', 'PO-7759')).toEqual({ status: 'done' });
    expect(await approval(s, 'PO-7759')).toMatchObject({ stage: 'fm', daysWaiting: 0 });
  });

  it('T02: then the Finance Manager and the CFO, and it completes', async () => {
    const s = service();
    await decide(s, 'ap', 'approve', 'PO-7759');
    await decide(s, 'fm', 'approve', 'PO-7759');
    expect((await approval(s, 'PO-7759'))?.stage).toBe('cfo');
    expect(await decide(s, 'cfo', 'approve', 'PO-7759')).toEqual({ status: 'done' });
    expect(await approval(s, 'PO-7759')).toBeUndefined();
  });

  it('T03: PO-7755 completes after AP and the Finance Manager, without the CFO', async () => {
    const s = service();
    await decide(s, 'ap', 'approve', 'PO-7755');
    expect((await approval(s, 'PO-7755'))?.stage).toBe('fm');
    await decide(s, 'fm', 'approve', 'PO-7755');
    expect(await approval(s, 'PO-7755')).toBeUndefined();
  });

  it('T04: the CFO cannot act on PO-7755 while it is with AP', async () => {
    const s = service();
    expect(await decide(s, 'cfo', 'approve', 'PO-7755')).toEqual({
      status: 'refused',
      reason: 'PO-7755 is waiting for the AP Manager, so you cannot act on it now.',
    });
    expect((await approval(s, 'PO-7755'))?.stage).toBe('ap');
  });

  it('T05: rejecting needs a comment', async () => {
    const s = service();
    expect(await decide(s, 'cfo', 'reject', 'PO-7736', '   ')).toEqual({
      status: 'refused',
      reason: 'Add a comment that explains why you reject PO-7736.',
    });
    expect(await decide(s, 'cfo', 'reject', 'PO-7736', 'Price too high')).toEqual({
      status: 'done',
    });
    expect(await approval(s, 'PO-7736')).toBeUndefined();
  });

  it('describes where an approval goes', async () => {
    const s = service();
    const item = await approval(s, 'PO-7759');
    if (!item) throw new Error('missing');
    const review = await reviewAction(s, {
      type: 'approve',
      role: 'ap',
      source: 'screen',
      input: decisionInput(item, 'Agreed with the buyer'),
    });
    expect(review.status === 'ready' && review.summary).toMatchObject({
      title: 'Approve purchase order PO-7759',
      result: 'Goes to the Finance Manager',
      rows: expect.arrayContaining([
        { label: 'Amount', value: 'KWD 72,500.000' },
        { label: 'Comment', value: 'Agreed with the buyer' },
      ]) as unknown,
    });
  });

  it('keeps the CFO step for an order already with the CFO when the limit rises', () => {
    const data = {
      userContext: { displayName: 'X', roles: ['cfo'], entities: ['KW'] },
      settings: { highValueLimit: 1_000_000 },
      approvals: [
        {
          id: 'PO-1',
          type: 'purchaseOrder',
          party: 'P',
          entity: 'KW',
          amount: 64_000,
          requestedBy: 'R',
          daysWaiting: 1,
          note: '',
          stage: 'cfo',
        },
      ],
      heldInvoices: [],
      closeTasks: [],
      contacts: [],
      overdueCustomers: [],
      cashForecasts: [],
    } as unknown as Parameters<typeof evaluateAction>[3];
    const result = evaluateAction(
      'approve',
      'cfo',
      { id: 'PO-1', comment: '', reviewed: { stage: 'cfo', amount: 64_000 } },
      data,
    );
    expect(result.allowed).toBe(true);
  });

  it('refuses an approval by the person who submitted the item', async () => {
    const s = service();
    const item = await approval(s, 'PO-7759');
    if (!item) throw new Error('missing');
    const own = { ...item, requestedBy: 'Sample user' };
    const data = await loadActionData(s);
    const result = evaluateAction('approve', 'ap', decisionInput(own, ''), {
      ...data,
      approvals: data.approvals.map((a) => (a.id === own.id ? own : a)),
    });
    expect(result).toMatchObject({
      allowed: false,
      reason: 'You submitted PO-7759, so someone else must approve it.',
    });
  });
});

describe('an order that changes after review', () => {
  it('is refused with a clear message at the second check', async () => {
    const s = service();
    const item = await approval(s, 'PO-7759');
    if (!item) throw new Error('missing');
    const review = await reviewAction(s, {
      type: 'approve',
      role: 'ap',
      source: 'screen',
      input: decisionInput(item, ''),
    });
    expect(review.status).toBe('ready');
    // Someone else approves it while this user is reading the summary.
    await decide(s, 'ap', 'approve', 'PO-7759');
    expect(
      await recheckAction(s, {
        type: 'approve',
        role: 'ap',
        source: 'screen',
        input: decisionInput(item, ''),
      }),
    ).toBe(
      'PO-7759 changed after you reviewed it. It is now KWD 72,500.000, waiting for the Finance Manager. Open it again and check the new details.',
    );
  });

  it('is refused by the service too, when the change happens after the second check', async () => {
    const s = service();
    const stale = await confirmedApprove(s, 'ap', 'PO-7759');
    await decide(s, 'ap', 'approve', 'PO-7759');
    const result = await s.runAction(stale);
    expect(result).toMatchObject({ status: 'refused' });
    expect(result.status === 'refused' && result.reason).toMatch(/changed after you reviewed it/);
    expect((await approval(s, 'PO-7759'))?.stage).toBe('fm');
  });

  it('is refused when the order was rejected meanwhile', async () => {
    const s = service();
    const stale = await confirmedApprove(s, 'cfo', 'PO-7736');
    await decide(s, 'cfo', 'reject', 'PO-7736', 'No');
    expect(await s.runAction(stale)).toEqual({
      status: 'refused',
      reason:
        'PO-7736 is no longer waiting for approval. Someone may have approved or rejected it.',
    });
  });
});

describe('no action runs without a ConfirmedAction', () => {
  it('refuses a look-alike object, a copy and other values, and changes nothing', async () => {
    const s = service();
    const real = await confirmedApprove(s, 'ap', 'PO-7759');
    const lookAlikes: unknown[] = [
      { type: real.type, input: real.input },
      { ...real },
      structuredClone(real),
      JSON.parse(JSON.stringify(real)),
      null,
      'approve',
    ];
    for (const fake of lookAlikes) {
      expect(await s.runAction(fake as ConfirmedAction)).toEqual({
        status: 'refused',
        reason: 'This change was not confirmed, so nothing was changed.',
      });
    }
    expect((await approval(s, 'PO-7759'))?.stage).toBe('ap');
  });

  it('runs a confirmed action once, even when it is sent twice', async () => {
    const s = service();
    const action = await confirmedApprove(s, 'ap', 'PO-7759');
    const [first, second] = await Promise.all([s.runAction(action), s.runAction(action)]);
    expect(first).toEqual({ status: 'done' });
    expect(second).toEqual({
      status: 'refused',
      reason: 'This change has already been made. Nothing more was changed.',
    });
    expect((await approval(s, 'PO-7759'))?.stage).toBe('fm');
    const log = await s.getActivity();
    expect(log.filter((e) => e.outcome === 'done')).toHaveLength(1);
  });

  it('refuses a confirmed action whose input does not have the right shape', async () => {
    const s = service();
    const result = await s.runAction(createConfirmedAction('approve', { id: 'PO-7759' }));
    expect(result.status).toBe('refused');
    expect((await approval(s, 'PO-7759'))?.stage).toBe('ap');
  });
});

describe('blocked actions', () => {
  const blocked: [string, string][] = [
    ['releasePayment', 'Payments and payment proposals are approved and released in D365'],
    ['approvePaymentProposal', 'Payments and payment proposals are approved and released in D365'],
    ['changeVendorBankDetails', 'Vendor bank details are created and changed in D365'],
    ['postJournal', 'Journals are posted in D365'],
    ['closePeriod', 'Periods are opened and closed in D365'],
    ['openPeriod', 'Periods are opened and closed in D365'],
  ];
  it.each(blocked)('refuses %s and says it is done in D365', async (type, reason) => {
    const s = service();
    const result = await act(s, 'fm', type, { id: 'PAY-0917' });
    expect(result.status).toBe('refused');
    expect(result.status === 'refused' && result.reason).toContain(reason);
  });

  it('refuses approving or rejecting a payment proposal, for every role', async () => {
    const s = service();
    for (const role of ['fm', 'ap', 'cfo'] as const) {
      for (const kind of ['approve', 'reject'] as const) {
        const result = await decide(s, role, kind, 'PAY-0917', 'Comment');
        expect(result.status === 'refused' && result.reason).toMatch(
          /approved and released in D365/,
        );
      }
    }
    expect(await approval(s, 'PAY-0917')).toBeDefined();
  });

  it('refuses a blocked action even when it reaches the service as a confirmed action', async () => {
    const s = service();
    const action = createConfirmedAction('releasePayment', {
      role: 'ap',
      source: 'assistant',
      input: { id: 'PAY-0917' },
      logText: 'x',
    });
    const result = await s.runAction(action);
    expect(result.status === 'refused' && result.reason).toMatch(/in D365/);
  });

  it('refuses an action type the app does not know', async () => {
    const result = await act(service(), 'fm', 'deleteVendor', { id: 'V-1' });
    expect(result).toEqual({ status: 'refused', reason: 'This app cannot make that change.' });
  });
});

describe('invoices on hold', () => {
  it('T07: releasing PV-20888 lowers overdue on hold from 359K to 318K', async () => {
    const s = service();
    const before = await overdueOnHold(s);
    expect(Math.round(before / 1000)).toBe(359);
    expect(await act(s, 'ap', 'releaseInvoice', { id: 'PV-20888' })).toEqual({ status: 'done' });
    expect(await overdueOnHold(s)).toBeCloseTo(before - 41_200, 3);
    expect(Math.round((await overdueOnHold(s)) / 1000)).toBe(318);
    expect((await s.getHeldInvoices(ALL)).some((x) => x.id === 'PV-20888')).toBe(false);
  });

  it('T08: a possible duplicate cannot be released', async () => {
    const s = service();
    expect(await act(s, 'ap', 'releaseInvoice', { id: 'PV-20960' })).toEqual({
      status: 'refused',
      reason:
        'PV-20960 may be a duplicate, so it cannot be released here. Compare it with the earlier invoice from Northwind Cloud Hosting in D365.',
    });
    expect((await s.getHeldInvoices(ALL)).some((x) => x.id === 'PV-20960')).toBe(true);
  });

  it('only the AP Manager acts on invoices on hold', async () => {
    const result = await act(service(), 'fm', 'releaseInvoice', { id: 'PV-20888' });
    expect(result).toMatchObject({ status: 'refused' });
  });

  it('a message to the buyer needs text, changes nothing and keeps no body in the log', async () => {
    const s = service();
    expect(await act(s, 'ap', 'messageBuyer', { id: 'PV-20931', message: '  ' })).toEqual({
      status: 'refused',
      reason: 'The message is empty.',
    });
    const held = await s.getHeldInvoices(ALL);
    expect(
      await act(s, 'ap', 'messageBuyer', { id: 'PV-20931', message: 'Please confirm the price' }),
    ).toEqual({ status: 'done' });
    expect(await s.getHeldInvoices(ALL)).toEqual(held);
    const log = JSON.stringify(await s.getActivity());
    expect(log).not.toContain('Please confirm the price');
    expect(log).toContain('Message to R. Khan');
  });
});

describe('the roles and entities the user holds', () => {
  const evaluate = async (role: Role, type: string, input: unknown) => {
    const data = await loadActionData(service());
    return evaluateAction(type, role, input, {
      ...data,
      userContext: { ...data.userContext, roles: ['ap'], entities: ['KW'] },
    });
  };
  const decision = async (id: string) => {
    const item = await approval(service(), id);
    if (!item) throw new Error(`No ${id} in the sample`);
    return decisionInput(item, '');
  };

  it('refuses a role the user does not hold', async () => {
    expect(await evaluate('cfo', 'approve', await decision('PO-7748'))).toMatchObject({
      allowed: false,
      reason: 'You do not have the role this change needs.',
    });
  });

  it('refuses a record in an entity the user cannot see, and allows one they can', async () => {
    // PO-7759 is in Saudi Arabia, PO-7755 in Kuwait. Both wait for the AP Manager.
    expect(await evaluate('ap', 'approve', await decision('PO-7759'))).toMatchObject({
      allowed: false,
    });
    expect(await evaluate('ap', 'approve', await decision('PO-7755'))).toMatchObject({
      allowed: true,
    });
    expect(await evaluate('ap', 'releaseInvoice', { id: 'PV-20971' })).toMatchObject({
      allowed: false,
    });
  });

  it('the service refuses it too, and changes nothing', async () => {
    const data = createSampleData();
    data.userContext = { ...data.userContext, roles: ['fm'] };
    const s = new SampleDataService(data, () => NOW);
    const before = await s.getApprovals(ALL);
    expect(await s.runAction(await confirmedApprove(s, 'ap', 'PO-7759'))).toEqual({
      status: 'refused',
      reason: 'You do not have the role this change needs.',
    });
    expect(await s.getApprovals(ALL)).toEqual(before);
  });
});

describe('close tasks', () => {
  it.each(['ap', 'cfo'] as const)('refuses the %s role: Finance Manager only', async (role) => {
    const s = service();
    const task = (await s.getCloseTasks()).find((c) => !c.done && c.name !== 'Consolidation');
    expect(await act(s, role, 'completeCloseTask', { id: task?.id })).toEqual({
      status: 'refused',
      reason: 'Only the Finance Manager marks close tasks as done.',
    });
  });

  it('T12: Consolidation is refused while other tasks are open', async () => {
    const s = service();
    const consolidation = (await s.getCloseTasks()).find((c) => c.name === 'Consolidation');
    if (!consolidation) throw new Error('missing');
    expect(await act(s, 'fm', 'completeCloseTask', { id: consolidation.id })).toEqual({
      status: 'refused',
      reason: 'Consolidation has to wait until the other close tasks are done.',
    });
  });

  it('marks a task done, and allows Consolidation once the rest are done', async () => {
    const s = service();
    const open = (await s.getCloseTasks()).filter((c) => !c.done);
    const others = open.filter((c) => c.name !== 'Consolidation');
    for (const task of others) {
      expect(await act(s, 'fm', 'completeCloseTask', { id: task.id })).toEqual({ status: 'done' });
    }
    const last = open.find((c) => c.name === 'Consolidation');
    expect(await act(s, 'fm', 'completeCloseTask', { id: last?.id })).toEqual({ status: 'done' });
    expect((await s.getCloseTasks()).every((c) => c.done)).toBe(true);
  });

  it('refuses a task that is already done', async () => {
    const s = service();
    const done = (await s.getCloseTasks()).find((c) => c.done);
    const result = await act(s, 'fm', 'completeCloseTask', { id: done?.id });
    expect(result).toEqual({ status: 'refused', reason: `${done?.name ?? ''} is already done.` });
  });
});

describe('activity log', () => {
  it('records done, refused and cancelled, newest first, with who, what and where', async () => {
    const s = service();
    await decide(s, 'ap', 'approve', 'PO-7759');
    await decide(s, 'cfo', 'reject', 'PO-7736');
    const item = await approval(s, 'PO-7755');
    if (!item) throw new Error('missing');
    const review = await reviewAction(s, {
      type: 'approve',
      role: 'ap',
      source: 'screen',
      input: decisionInput(item, ''),
    });
    if (review.status !== 'ready') throw new Error('expected a summary');
    await cancelAction(s, review);

    const log = await s.getActivity();
    expect(log.map((e) => [e.actionType, e.target, e.outcome])).toEqual([
      ['approve', 'PO-7755', 'cancelled'],
      ['reject', 'PO-7736', 'refused'],
      ['approve', 'PO-7759', 'done'],
    ]);
    expect(log[2]).toMatchObject({
      at: '2026-12-23T09:30',
      user: 'Sample user',
      role: 'ap',
      source: 'screen',
      reason: null,
      undoes: null,
    });
    expect(log[1]?.reason).toBe('Add a comment that explains why you reject PO-7736.');
  });

  it('T15: cancel changes nothing and logs nothing as done', async () => {
    const s = service();
    const before = await s.getApprovals(ALL);
    const item = before.find((a) => a.id === 'PO-7759');
    if (!item) throw new Error('missing');
    const review = await reviewAction(s, {
      type: 'approve',
      role: 'ap',
      source: 'screen',
      input: decisionInput(item, ''),
    });
    if (review.status !== 'ready') throw new Error('expected a summary');
    await cancelAction(s, review);
    expect(await s.getApprovals(ALL)).toEqual(before);
    expect((await s.getActivity()).some((e) => e.outcome === 'done')).toBe(false);
  });

  it('keeps the entries it has handed out unchanged', async () => {
    const s = service();
    await decide(s, 'ap', 'approve', 'PO-7759');
    const first = await s.getActivity();
    first[0] = { ...first[0], outcome: 'failed' } as (typeof first)[number];
    expect((await s.getActivity())[0]?.outcome).toBe('done');
  });
});

describe('undo, sample data only', () => {
  it('puts the sample data back and logs the undo against the entry it undid', async () => {
    const s = service();
    const before = await overdueOnHold(s);
    await act(s, 'ap', 'releaseInvoice', { id: 'PV-20888' });
    expect(s.sampleUndo.canUndo()).toBe(true);
    expect(await s.sampleUndo.undoLast('ap')).toEqual({ status: 'done' });
    expect(await overdueOnHold(s)).toBe(before);
    expect((await s.getHeldInvoices(ALL)).some((x) => x.id === 'PV-20888')).toBe(true);
    const [undo, original] = await s.getActivity();
    expect(undo).toMatchObject({ actionType: 'undo', target: 'PV-20888', undoes: original?.id });
    expect(s.sampleUndo.canUndo()).toBe(false);
  });

  it('cannot undo a message to the buyer', async () => {
    const s = service();
    await act(s, 'ap', 'messageBuyer', { id: 'PV-20931', message: 'Hello' });
    expect(s.sampleUndo.canUndo()).toBe(false);
    expect(await s.sampleUndo.undoLast('ap')).toEqual({
      status: 'refused',
      reason: 'There is no change to undo.',
    });
  });

  it('undoes the latest change first', async () => {
    const s = service();
    await decide(s, 'ap', 'approve', 'PO-7759');
    await decide(s, 'fm', 'approve', 'PO-7759');
    await s.sampleUndo.undoLast('fm');
    expect((await approval(s, 'PO-7759'))?.stage).toBe('fm');
    await s.sampleUndo.undoLast('fm');
    expect((await approval(s, 'PO-7759'))?.stage).toBe('ap');
  });
});
