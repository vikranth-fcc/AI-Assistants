import type { ConfirmedAction } from '@/domain/types';
import { SampleDataService } from './SampleDataService';

describe('SampleDataService', () => {
  it('filters by entity', async () => {
    const s = new SampleDataService();
    const kw = await s.getApprovals({ entity: 'KW', period: 'month' });
    expect(kw.length).toBeGreaterThan(0);
    expect(kw.every((a) => a.entity === 'KW')).toBe(true);
    expect(await s.getApprovals({ entity: 'all', period: 'month' })).toHaveLength(15);
  });

  it('returns copies, so callers cannot change its data', async () => {
    const s = new SampleDataService();
    const [first] = await s.getBankAccounts({ entity: 'KW', period: 'month' });
    if (first) (first as { balance: number }).balance = 1;
    const [again] = await s.getBankAccounts({ entity: 'KW', period: 'month' });
    expect(again?.balance).toBe(760_000);
  });

  it('keeps each instance separate', async () => {
    const a = new SampleDataService();
    const b = new SampleDataService();
    expect(await a.getSettings()).toEqual(await b.getSettings());
  });

  it('says the figures are sample data as at 23 Dec 2026', async () => {
    await expect(new SampleDataService().getDataStatus()).resolves.toEqual({
      source: 'sample',
      asOf: '2026-12-23',
    });
  });

  it('has AI off in its settings', async () => {
    expect((await new SampleDataService().getSettings()).aiEnabled).toBe(false);
  });

  it('returns a purchase order, and rejects an unknown one', async () => {
    const s = new SampleDataService();
    expect((await s.getPurchaseOrder('PO-7748')).department).toBe('IT');
    await expect(s.getPurchaseOrder('PO-0000')).rejects.toThrow('No purchase order PO-0000');
  });

  it('gives each role its own emails', async () => {
    const s = new SampleDataService();
    for (const role of ['fm', 'ap', 'cfo'] as const) {
      const mails = await s.getEmails(role);
      expect(mails).toHaveLength(4);
      expect(mails.every((m) => m.role === role)).toBe(true);
    }
  });

  it('refuses every action until step 6, and changes nothing', async () => {
    const s = new SampleDataService();
    const before = await s.getHeldInvoices({ entity: 'all', period: 'month' });
    const result = await s.runAction({
      type: 'releaseInvoice',
      input: { id: 'PV-20888' },
    } as unknown as ConfirmedAction);
    expect(result.status).toBe('refused');
    expect(await s.getHeldInvoices({ entity: 'all', period: 'month' })).toEqual(before);
    expect(await s.getActivity()).toEqual([]);
  });
});
