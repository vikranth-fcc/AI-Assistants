// The finished figures each screen shows, from the sample data. Expected values are in
// docs/08-test-plan.md; the calculations underneath have their own tests in src/domain.
import { createSampleData } from '@/data/sample';
import type { Approval } from '@/domain/types';
import { apHeadline, apKpis, invoicesWaiting, nextRun } from './ap/figures';
import {
  bridge,
  cfoHeadline,
  cfoKpis,
  commentary,
  entityResults,
  highValueApprovals,
  provisional,
} from './cfo/figures';
import { budgetRows, closeFigures, fmHeadline, fmKpis } from './fm/figures';
import { ageingTotals, largestFirst, otherApprovals } from './sharedFigures';

const data = createSampleData();
const MONTH = data.settings.reportingMonth;

describe('Finance Manager figures', () => {
  it('counts approvals waiting and late ones', () => {
    const h = fmHeadline(data.approvals);
    expect(h.summary.count).toBe(11);
    expect(h.summary.late).toBe(4);
    expect(h.title.key).toBe('rules.approvals.waiting');
    expect(h.heat.length).toBeGreaterThan(0);
  });

  it('gives the close progress and the open tasks', () => {
    const c = closeFigures(data.closeTasks, MONTH);
    expect([c.done, c.open, c.total, c.percent]).toEqual([9, 3, 12, 75]);
    expect(c.openTasks).toHaveLength(3);
  });

  it('gives the key figures for all entities', () => {
    const k = fmKpis(data.approvals, data.ageing, data.bankAccounts, 10);
    expect(Math.round(k.approvals.value / 1000)).toBe(671);
    expect(Math.round(k.overdueReceivables / 10000) / 100).toBe(1.88);
    expect(Math.round(k.overduePayables / 1000)).toBe(694);
    expect(k.bankBalance).toBe(2140000);
    expect(k.bankAccounts).toBe(5);
    expect(k.unreconciled).toBe(23);
  });

  it('gives no shares when there is nothing outstanding', () => {
    const k = fmKpis([], [], [], 10);
    expect(k.overdueReceivablesShare).toBeNull();
    expect(k.overduePayablesShare).toBeNull();
    expect(k.bankBalance).toBe(0);
  });

  it('marks departments near or over budget', () => {
    const rows = budgetRows([
      { department: 'A', budget: 100, used: 104 },
      { department: 'B', budget: 100, used: 96 },
      { department: 'C', budget: 100, used: 50 },
      { department: 'D', budget: 0, used: 0 },
    ]);
    expect(rows.map((r) => r.status)).toEqual([
      'overBudget',
      'nearLimit',
      'withinBudget',
      'withinBudget',
    ]);
    expect(rows[3]?.used).toBeNull();
  });
});

describe('shared figures', () => {
  it('lists approvals without approval steps, oldest first', () => {
    const rows = otherApprovals('fm', data.approvals);
    expect(rows.every((a) => a.stage === undefined)).toBe(true);
    expect(rows.map((a) => a.daysWaiting)).toEqual(
      [...rows.map((a) => a.daysWaiting)].sort((a, b) => b - a),
    );
    expect(rows[0]?.id).toBe('BUD-0063');
  });

  it('adds ageing and says when there is none', () => {
    expect(ageingTotals(data.ageing).isEmpty).toBe(false);
    expect(ageingTotals([]).isEmpty).toBe(true);
  });

  it('keeps the largest overdue rows', () => {
    const rows = [{ overdue: 1 }, { overdue: 3 }, { overdue: 2 }];
    expect(largestFirst(rows, 2)).toEqual([{ overdue: 3 }, { overdue: 2 }]);
  });
});

describe('AP Manager figures', () => {
  it('says how much overdue is on hold and why', () => {
    const h = apHeadline(data.paymentsDue, data.heldInvoices);
    expect(h.title.key).toBe('rules.payables.onHold');
    expect(h.share).not.toBeNull();
    expect(h.columns).toHaveLength(5);
  });

  it('gives the key figures for the week of 27 Dec', () => {
    const k = apKpis({
      due: data.paymentsDue,
      ageing: data.ageing,
      held: data.heldInvoices,
      cycle: data.invoiceCycle,
      results: data.results,
      asOf: data.dataStatus.asOf,
      reportingMonth: MONTH,
    });
    expect(k.nextWeek).toBe('2026-12-27');
    expect(Math.round(k.overdue / 1000)).toBe(694);
    expect(Math.round(k.dueNextWeekTotal / 1000)).toBe(373);
    expect(Math.round(k.dueNextWeek.onHold / 1000)).toBe(65);
    expect(k.exceptions).toBe(7);
    expect(k.daysToApprove).toBe(6.2);
    expect(Math.round(k.daysToPay ?? 0)).toBe(53);
  });

  it('finds the next payment run and its approval', () => {
    const r = nextRun(data.paymentRuns, data.approvals);
    expect(r?.run.id).toBe('PAY-0917');
    expect(r?.approval?.daysWaiting).toBe(2);
    expect(nextRun([], data.approvals)).toBeNull();
  });

  it('lists vendor invoices waiting for AP, oldest first', () => {
    const rows = invoicesWaiting(data.approvals);
    expect(rows.map((a) => a.id)).toEqual(['PINV-10482', 'PINV-10455', 'PINV-10497']);
  });
});

describe('CFO figures', () => {
  const kpis = cfoKpis({
    results: data.results,
    ageing: data.ageing,
    period: 'month',
    reportingMonth: MONTH,
  });

  it('warns when cash falls below the minimum', () => {
    const h = cfoHeadline(data.cashForecasts, data.promisesToPay);
    expect(h.title.key).toBe('rules.cash.below');
    expect(h.lowest?.balance).toBe(1400000);
    expect(h.forecast.weeks).toHaveLength(13);
  });

  it('gives revenue, margin and profit against budget, with a trend from January', () => {
    expect(Math.round((kpis.revenue.value ?? 0) / 1000)).toBe(2157);
    expect(Math.round((kpis.revenue.againstBudget ?? 0) * 1000) / 10).toBe(-1.7);
    expect(Math.round((kpis.grossMargin.value ?? 0) * 1000) / 10).toBe(40.2);
    expect(Math.round((kpis.netProfit.value ?? 0) / 1000)).toBe(298);
    expect(Math.round((kpis.netProfit.againstBudget ?? 0) * 1000) / 10).toBe(-13.4);
    expect(kpis.revenue.trend.map((p) => p.month)).toHaveLength(11);
    expect(Math.round(kpis.daysToCollect ?? 0)).toBe(65);
    expect(Math.round(kpis.daysToPay ?? 0)).toBe(53);
  });

  it('marks figures provisional while the close is open', () => {
    expect(provisional(data.closeTasks)).toEqual({ provisional: true, percent: 75 });
    const closed = data.closeTasks.map((t) => ({ ...t, done: true }));
    expect(provisional(closed).provisional).toBe(false);
  });

  it('gives a profit bridge, or none without results', () => {
    expect(bridge(data.results, 'month', MONTH).length).toBeGreaterThan(2);
    expect(bridge([], 'month', MONTH)).toEqual([]);
  });

  it('gives each entity’s results in list order', () => {
    const rows = entityResults(data.results, data.entities, 'month', MONTH);
    expect(rows.map((r) => r.entity.code)).toEqual(data.entities.map((e) => e.code));
  });

  it('writes the commentary by rules', () => {
    const { forecast } = cfoHeadline(data.cashForecasts, data.promisesToPay);
    const notes = commentary({
      results: data.results,
      entities: data.entities,
      period: 'month',
      reportingMonth: MONTH,
      forecast,
    });
    expect(notes.map((n) => n.key)).toHaveLength(4);
    expect(notes.at(-1)?.key).toBe('rules.cash.below');
    expect(
      commentary({
        results: [],
        entities: data.entities,
        period: 'month',
        reportingMonth: MONTH,
        forecast,
      }),
    ).toEqual([]);
  });

  it('lists high-value approvals for the CFO, largest first', () => {
    const rows = highValueApprovals(data.approvals, data.settings.highValueLimit);
    expect(rows.map((a) => a.id)).toEqual(['PAY-0917', 'GJ-22109', 'PINV-10482']);
    const small: Approval[] = rows.map((a) => ({ ...a, amount: 1 }));
    expect(highValueApprovals(small, data.settings.highValueLimit)).toEqual([]);
  });
});
