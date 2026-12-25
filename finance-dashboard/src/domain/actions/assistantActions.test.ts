// The two actions the assistant adds: draft a journal, and change the high-value limit.
import { SampleDataService } from '@/data/sample/SampleDataService';
import type { Role } from '@/domain/types';
import { createConfirmedAction } from './confirmation';
import { evaluateAction } from './registry';
import { confirmedInput, loadActionData, reviewAction } from './runner';

const ALL = { entity: 'all', period: 'month' } as const;
const JOURNAL = {
  entity: 'KW',
  debit: 'Rent expense',
  credit: 'Accruals',
  amount: 1200.5,
  description: 'December rent',
};

async function act(s: SampleDataService, role: Role, type: string, input: unknown) {
  const review = await reviewAction(s, { type, role, source: 'assistant', input });
  if (review.status === 'refused') return review;
  return s.runAction(createConfirmedAction(type, confirmedInput(review)));
}

describe('draft a journal', () => {
  it('saves a draft, logs it and posts nothing', async () => {
    const s = new SampleDataService();
    const approvals = await s.getApprovals(ALL);
    const results = await s.getResults(ALL);
    expect(await act(s, 'fm', 'draftJournal', JOURNAL)).toEqual({ status: 'done' });
    expect(await s.getDraftJournals()).toEqual([{ ...JOURNAL, id: 'DRAFT-1', role: 'fm' }]);
    expect(await s.getApprovals(ALL)).toEqual(approvals);
    expect(await s.getResults(ALL)).toEqual(results);
    expect((await s.getActivity())[0]).toMatchObject({
      actionType: 'draftJournal',
      source: 'assistant',
      outcome: 'done',
      summary:
        'KW: debit Rent expense, credit Accruals, KWD 1,200.500. Saved as a draft only. A person checks and posts it in D365',
    });
  });

  it.each([
    [{ ...JOURNAL, amount: 0 }, 'The amount of a journal must be more than zero.'],
    [{ ...JOURNAL, amount: -5 }, 'The amount of a journal must be more than zero.'],
    [{ ...JOURNAL, debit: ' ' }, /needs an account to debit/],
    [{ ...JOURNAL, credit: 'rent EXPENSE' }, /are the same/],
    [{ ...JOURNAL, credit: 'x'.repeat(81) }, /80 characters/],
    [{ ...JOURNAL, description: 'x'.repeat(201) }, /200 characters/],
    [{ ...JOURNAL, entity: 'XX' }, /not complete/],
    [{ ...JOURNAL, amount: '1200' }, /not complete/],
  ])('refuses %o', async (input, reason) => {
    const s = new SampleDataService();
    const result = await act(s, 'fm', 'draftJournal', input);
    expect('reason' in result && result.reason).toMatch(reason);
    expect(await s.getDraftJournals()).toEqual([]);
  });

  it('is not for the AP Manager, or for an entity the user cannot see', async () => {
    const s = new SampleDataService();
    expect(await act(s, 'ap', 'draftJournal', JOURNAL)).toMatchObject({ status: 'refused' });
    const data = await loadActionData(s);
    expect(
      evaluateAction('draftJournal', 'fm', JOURNAL, {
        ...data,
        userContext: { ...data.userContext, entities: ['QA'] },
      }),
    ).toMatchObject({ reason: 'You do not have access to that legal entity.' });
  });
});

describe('change the high-value limit', () => {
  it('changes the setting and the approval path of the next approval, and can be undone', async () => {
    const s = new SampleDataService();
    const { highValueLimit } = await s.getSettings();
    expect(await act(s, 'cfo', 'setLimit', { amount: 30_000 })).toEqual({ status: 'done' });
    expect((await s.getSettings()).highValueLimit).toBe(30_000);
    const order = (await s.getApprovals(ALL)).find((a) => a.id === 'PO-7731');
    await act(s, 'fm', 'approve', {
      id: 'PO-7731',
      comment: '',
      reviewed: { stage: 'fm', amount: order?.amount },
    });
    expect((await s.getApprovals(ALL)).find((a) => a.id === 'PO-7731')?.stage).toBe('cfo');
    await s.sampleUndo.undoLast('fm');
    await s.sampleUndo.undoLast('cfo');
    expect((await s.getSettings()).highValueLimit).toBe(highValueLimit);
  });

  it('is refused on live data, and for an amount that is not a new limit', async () => {
    const data = await loadActionData(new SampleDataService());
    const check = (amount: unknown, source: 'sample' | 'live' = 'sample') =>
      evaluateAction(
        'setLimit',
        'cfo',
        { amount },
        {
          ...data,
          dataStatus: { ...data.dataStatus, source },
        },
      );
    expect(check(75_000, 'live')).toMatchObject({
      allowed: false,
      reason: expect.stringContaining('D365 workflow') as unknown,
    });
    expect(check(0).allowed).toBe(false);
    expect(check(Number.NaN).allowed).toBe(false);
    expect(check(data.settings.highValueLimit).allowed).toBe(false);
    expect(check(75_000).allowed).toBe(true);
  });
});
