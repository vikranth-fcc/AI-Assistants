import { createSampleData } from '@/data/sample';
import { covenantInputs, debtSummary, testCovenant, type CovenantInputs } from './debt';

const data = createSampleData();
const inputs = covenantInputs({
  positions: data.debtPositions,
  results: data.results,
  bankAccounts: data.bankAccounts,
  month: '2026-11',
});
const results = data.settings.covenants.map((c) => testCovenant(c, inputs));

describe('debt', () => {
  it('totals the debt, the undrawn facilities and the next repayment', () => {
    expect(debtSummary(data.debtPositions, '2026-12-23')).toEqual({
      totalDebt: 5_700_000,
      undrawn: 1_500_000,
      nextRepayment: { date: '2026-12-31', amount: 380_000 },
    });
  });

  it('has no next repayment without debt', () => {
    const qatar = data.debtPositions.filter((p) => p.entity === 'QA');
    expect(debtSummary(qatar, '2026-12-23').nextRepayment).toBeNull();
  });
});

describe('covenants', () => {
  it('tests each sample covenant', () => {
    expect(results.map((r) => [r.covenant.id, r.actual?.toFixed(2), r.status])).toEqual([
      ['netDebtToEbitda', '1.09', 'met'],
      ['interestCover', '9.56', 'met'],
      ['debtServiceCover', '1.34', 'nearLimit'],
    ]);
  });

  it('is not available when a month is missing', () => {
    const short = covenantInputs({
      positions: data.debtPositions.map((p) => ({ ...p, earlierMonths: [] })),
      results: data.results,
      bankAccounts: data.bankAccounts,
      month: '2026-11',
    });
    expect(short.ebitda).toBeNull();
    const [first] = data.settings.covenants;
    expect(first && testCovenant(first, short).status).toBeNull();
  });

  it('marks a breach, and a ratio over zero as not available', () => {
    const [netDebt] = data.settings.covenants;
    if (!netDebt) throw new Error('No covenant');
    const at = (ebitda: number): CovenantInputs => ({ ...inputs, ebitda });
    expect(testCovenant(netDebt, at(1_000_000)).status).toBe('breached');
    expect(testCovenant(netDebt, at(0)).actual).toBeNull();
  });
});
