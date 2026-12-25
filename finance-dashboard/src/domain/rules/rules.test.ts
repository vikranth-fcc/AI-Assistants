import { forecastCash } from '@/domain/calc/cash';
import { summarizeApprovals, waitingFor } from '@/domain/calc/approvals';
import { grossMargin, netProfit, periodResults, type PeriodResults } from '@/domain/calc/profit';
import { oldestHold, overduePayments } from '@/domain/calc/payables';
import { createSampleData } from '@/data/sample';
import type { CashForecast, CloseTask, ProfitLines } from '@/domain/types';
import { renderSentence } from '@/i18n/sentence';
import {
  cashLowestPoint,
  cashWarning,
  entityFurthestBehind,
  largestNegativeEffect,
  profitSentence,
} from './commentary';
import {
  approvalsHeadline,
  closeHeadline,
  oldestHoldSentence,
  payablesHeadline,
  payablesShare,
} from './headlines';

const data = createSampleData();
const november = periodResults(data.results, 'month', '2026-11');
const lines = (revenue: number, directCost = 0, staffCost = 0, otherCost = 0): ProfitLines => ({
  revenue,
  directCost,
  staffCost,
  otherCost,
});
const pr = (actual: ProfitLines, budget: ProfitLines): PeriodResults => ({ actual, budget });

describe('rules return keys and values, not finished text', () => {
  it('passes raw amounts', () => {
    const s = profitSentence(november);
    expect(s.key).toBe('rules.profit.below');
    expect(s.values['amount']).toEqual({ kind: 'money', value: netProfit(november.actual) });
  });
});

describe('CFO commentary, all entities, November 2026', () => {
  it('writes the profit sentence', () => {
    expect(renderSentence(profitSentence(november))).toBe(
      'Net profit is KWD 298K, KWD 46K below budget.',
    );
  });

  it('names the largest negative effect', () => {
    expect(renderSentence(largestNegativeEffect(november))).toBe(
      'The largest negative effect is revenue, at KWD 38K.',
    );
  });

  it('names the entity furthest behind', () => {
    const entities = data.entities.map((e) => {
      const r = periodResults(
        data.results.filter((x) => x.entity === e.code),
        'month',
        '2026-11',
      );
      return {
        name: e.name,
        actualProfit: netProfit(r.actual),
        budgetProfit: netProfit(r.budget),
        actualMargin: grossMargin(r.actual),
        budgetMargin: grossMargin(r.budget),
      };
    });
    const s = entityFurthestBehind(entities);
    expect(s && renderSentence(s)).toBe(
      'UAE is furthest behind, KWD 39K under its profit budget with gross margin at 32.5% against 37.0%.',
    );
  });

  it('warns when cash falls below the minimum', () => {
    const f = forecastCash(data.cashForecasts);
    expect(renderSentence(cashWarning(f))).toBe(
      'Cash falls below the KWD 1.50M minimum in the week of 7 Feb.',
    );
    const low = cashLowestPoint(f);
    expect(low && renderSentence(low)).toBe(
      'The lowest point is KWD 1.40M in the week of 7 Feb, from KWD 2.14M today.',
    );
  });

  it('says when cash stays above the minimum (Qatar)', () => {
    const f = forecastCash(data.cashForecasts.filter((c) => c.entity === 'QA'));
    expect(renderSentence(cashWarning(f))).toBe(
      'Cash stays above the KWD 200K minimum for 13 weeks.',
    );
  });
});

describe('commentary edge cases', () => {
  it('handles profit on budget and above budget', () => {
    expect(renderSentence(profitSentence(pr(lines(100), lines(100))))).toBe(
      'Net profit is KWD 0K, on budget.',
    );
    expect(renderSentence(profitSentence(pr(lines(50_000), lines(20_000))))).toBe(
      'Net profit is KWD 50K, KWD 30K above budget.',
    );
  });

  it('handles a loss', () => {
    expect(renderSentence(profitSentence(pr(lines(10_000, 40_000), lines(0))))).toBe(
      'Net profit is KWD −30K, KWD 30K below budget.',
    );
  });

  it('says when nothing is wrong', () => {
    expect(renderSentence(largestNegativeEffect(pr(lines(100), lines(100))))).toBe(
      'Every line is at or better than budget.',
    );
  });

  it('handles one entity ahead, one on budget, none, and one without revenue', () => {
    const e = (actualProfit: number, budgetProfit: number, margin: number | null = 0.3) => ({
      name: 'Qatar',
      actualProfit,
      budgetProfit,
      actualMargin: margin,
      budgetMargin: margin,
    });
    expect(
      renderSentence(entityFurthestBehind([e(60_000, 50_000)]) ?? profitSentence(november)),
    ).toBe('Qatar is KWD 10K ahead of its profit budget.');
    expect(renderSentence(entityFurthestBehind([e(5, 5)]) ?? profitSentence(november))).toBe(
      'Qatar is on its profit budget.',
    );
    expect(entityFurthestBehind([])).toBeNull();
    expect(
      renderSentence(entityFurthestBehind([e(-20_000, 10_000, null)]) ?? profitSentence(november)),
    ).toBe('Qatar is furthest behind, KWD 30K under its profit budget.');
  });

  it('uses the singular for one week, and handles no forecast', () => {
    const one: CashForecast = {
      entity: 'KW',
      openingBalance: 500_000,
      minimum: 100_000,
      weeks: [{ weekStart: '2027-01-03', netFlow: 0 }],
      expectedReceipts: [],
    };
    expect(renderSentence(cashWarning(forecastCash([one])))).toBe(
      'Cash stays above the KWD 100K minimum for 1 week.',
    );
    expect(renderSentence(cashWarning(forecastCash([])))).toBe(
      'There is no cash forecast for this selection.',
    );
    expect(cashLowestPoint(forecastCash([]))).toBeNull();
  });
});

describe('Finance Manager headline', () => {
  it('counts approvals waiting and late ones', () => {
    const s = summarizeApprovals(waitingFor('fm', data.approvals));
    expect(renderSentence(approvalsHeadline(s))).toBe(
      '11 approvals are waiting, 4 for more than 5 days.',
    );
  });
  it('handles one and none', () => {
    expect(renderSentence(approvalsHeadline({ count: 1, late: 0, value: 5 }))).toBe(
      '1 approval is waiting, 0 for more than 5 days.',
    );
    expect(renderSentence(approvalsHeadline({ count: 0, late: 0, value: 0 }))).toBe(
      'No approvals are waiting.',
    );
  });

  const task = (done: boolean, daysLate: number | null = null): CloseTask => ({
    id: 'x',
    name: 'T',
    owner: 'A',
    done,
    daysLate,
    waitingFor: null,
  });

  it('reports late close tasks', () => {
    expect(renderSentence(closeHeadline(data.closeTasks, '2026-11'))).toBe(
      '2 close tasks are late, which holds up the November consolidation.',
    );
    expect(renderSentence(closeHeadline([task(false, 3)], '2026-11'))).toBe(
      '1 close task is late, which holds up the November consolidation.',
    );
  });
  it('says when nothing is late or all is done', () => {
    expect(renderSentence(closeHeadline([task(true), task(false)], '2026-11'))).toBe(
      'No close tasks are late. Consolidation can start.',
    );
    expect(renderSentence(closeHeadline([task(true)], '2026-11'))).toBe(
      'All November close tasks are done.',
    );
    expect(renderSentence(closeHeadline([], '2026-11'))).toBe(
      'No close tasks are late. Consolidation can start.',
    );
  });
});

describe('AP Manager headline', () => {
  it('reports overdue payables on hold and the oldest hold', () => {
    const od = overduePayments(data.paymentsDue);
    expect(renderSentence(payablesHeadline(od))).toBe('KWD 359K of overdue payables is on hold.');
    const share = payablesShare(od);
    expect(share && renderSentence(share)).toBe('That is 52% of the KWD 694K overdue.');
    expect(renderSentence(oldestHoldSentence(oldestHold(data.heldInvoices)))).toBe(
      'The oldest hold is PV-20888 from Desert Line Logistics, at 21 days.',
    );
  });
  it('handles nothing on hold, nothing overdue, one day and no holds', () => {
    expect(renderSentence(payablesHeadline({ ready: 10, onHold: 0 }))).toBe(
      'No overdue payables are on hold.',
    );
    expect(renderSentence(payablesHeadline({ ready: 0, onHold: 0 }))).toBe(
      'No payables are overdue.',
    );
    expect(payablesShare({ ready: 0, onHold: 0 })).toBeNull();
    const one = { ...data.heldInvoices[0], daysOnHold: 1 } as (typeof data.heldInvoices)[number];
    expect(renderSentence(oldestHoldSentence(one))).toBe(
      'The oldest hold is PV-20931 from Pearl Office Systems, at 1 day.',
    );
    expect(renderSentence(oldestHoldSentence(null))).toBe(
      'No invoices with exceptions are listed.',
    );
  });
});
