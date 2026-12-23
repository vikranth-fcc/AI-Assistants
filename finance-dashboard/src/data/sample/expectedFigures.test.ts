// Every figure in the tables of docs/08-test-plan.md, for every entity and period.
// The expected values are copied from the doc. Never change one to make a test pass.
import { addAgeing, outstanding, overdue } from '@/domain/calc/ageing';
import { summarizeApprovals, waitingFor } from '@/domain/calc/approvals';
import { firstWeekBelowMinimum, forecastCash, lowestPoint } from '@/domain/calc/cash';
import {
  againstBudget,
  grossMargin,
  lastQuarterActual,
  netProfit,
  periodResults,
} from '@/domain/calc/profit';
import { dueInWeek, overduePayments, totalDue } from '@/domain/calc/payables';
import { sum } from '@/domain/calc/math';
import { daysToCollect, daysToPay } from '@/domain/calc/workingCapital';
import type { EntityFilter, Period, Scope } from '@/domain/types';
import {
  formatDate,
  formatDays,
  formatMillions,
  formatMoney,
  formatPercent,
  formatThousands,
} from '@/i18n/format';
import { SampleDataService } from './SampleDataService';

const ENTITIES: Record<string, EntityFilter> = {
  All: 'all',
  Kuwait: 'KW',
  'Saudi Arabia': 'SA',
  UAE: 'AE',
  Qatar: 'QA',
};

const signed = (v: number | null) => (v === null ? 'n/a' : formatPercent(v, { signed: true }));
const pct = (v: number | null) => (v === null ? 'n/a' : formatPercent(v));
const days = (v: number | null) => (v === null ? 'n/a' : formatDays(v));
/** The doc writes zero amounts as "0". */
const thousands = (v: number) => (v === 0 ? '0' : formatThousands(v));
/** The doc writes amounts from 1M in millions and smaller ones in thousands. */
const short = (v: number) => formatMoney(v).replace('KWD ', '');

async function cfo(entity: EntityFilter, period: Period) {
  const service = new SampleDataService();
  const scope: Scope = { entity, period };
  const settings = await service.getSettings();
  const results = await service.getResults(scope);
  const r = periodResults(results, period, settings.reportingMonth);
  const ageing = await service.getAgeing(scope);
  const quarter = lastQuarterActual(results, settings.reportingMonth);
  const forecast = forecastCash(
    await service.getCashForecast(scope),
    await service.getPromisesToPay(),
  );
  const below = firstWeekBelowMinimum(forecast);
  return {
    revenue: r.actual.revenue,
    revenueAgainstBudget: signed(againstBudget(r.actual.revenue, r.budget.revenue)),
    grossMargin: pct(grossMargin(r.actual)),
    netProfit: netProfit(r.actual),
    profitAgainstBudget: signed(againstBudget(netProfit(r.actual), netProfit(r.budget))),
    dso: days(
      daysToCollect(outstanding(addAgeing(ageing.map((a) => a.receivables))), quarter.revenue),
    ),
    dpo: days(daysToPay(outstanding(addAgeing(ageing.map((a) => a.payables))), quarter.directCost)),
    cashBelow: below === null ? 'Never' : `Week of ${formatDate(below.weekStart)}`,
    forecast,
  };
}

async function financeManager(entity: EntityFilter) {
  const service = new SampleDataService();
  const scope: Scope = { entity, period: 'month' };
  const approvals = summarizeApprovals(waitingFor('fm', await service.getApprovals(scope)));
  const ageing = await service.getAgeing(scope);
  const banks = await service.getBankAccounts(scope);
  return {
    approvals: approvals.count,
    late: approvals.late,
    value: thousands(approvals.value),
    overdueReceivables: short(overdue(addAgeing(ageing.map((a) => a.receivables)))),
    overduePayables: short(overdue(addAgeing(ageing.map((a) => a.payables)))),
    bank: short(sum(banks.map((b) => b.balance))),
    unreconciled: sum(banks.map((b) => b.unreconciledLines)),
  };
}

async function apManager(entity: EntityFilter) {
  const service = new SampleDataService();
  const scope: Scope = { entity, period: 'month' };
  const due = await service.getPaymentsDue(scope);
  const od = overduePayments(due);
  const nextWeek = dueInWeek(due, '2026-12-27');
  return {
    overdueOnHold: thousands(od.onHold),
    overduePayables: thousands(totalDue(od)),
    dueNextWeek: thousands(totalDue(nextWeek)),
    ofWhichOnHold: thousands(nextWeek.onHold),
    exceptions: (await service.getHeldInvoices(scope)).length,
  };
}

describe('CFO, November 2026', () => {
  it.each([
    ['All', '2,157K', '−1.7%', '40.2%', '298K', '−13.4%', '65', '53', 'Week of 7 Feb'],
    ['Kuwait', '904K', '+3.9%', '43.5%', '147K', '+0.2%', '58', '50', 'Week of 7 Feb'],
    ['Saudi Arabia', '655K', '+1.6%', '38.2%', '85K', '−14.3%', '67', '53', 'Week of 7 Feb'],
    ['UAE', '340K', '−22.7%', '32.5%', '13K', '−75.1%', '90', '65', 'Week of 10 Jan'],
    ['Qatar', '258K', '+7.5%', '44.0%', '53K', '+14.8%', '52', '41', 'Never'],
  ])('%s', async (name, revenue, revBudget, margin, profit, profitBudget, dso, dpo, cash) => {
    const f = await cfo(ENTITIES[name] ?? 'all', 'month');
    expect(formatThousands(f.revenue)).toBe(revenue);
    expect(f.revenueAgainstBudget).toBe(revBudget);
    expect(f.grossMargin).toBe(margin);
    expect(formatThousands(f.netProfit)).toBe(profit);
    expect(f.profitAgainstBudget).toBe(profitBudget);
    expect(f.dso).toBe(dso);
    expect(f.dpo).toBe(dpo);
    expect(f.cashBelow).toBe(cash);
  });
});

describe('CFO, January to November 2026', () => {
  it.each([
    ['All', '22.37M', '−1.8%', '40.0%', '3.02M', '−15.5%'],
    ['Kuwait', '9.12M', '+0.6%', '43.5%', '1.49M', '−2.9%'],
    ['Saudi Arabia', '6.50M', '−1.2%', '38.2%', '845K', '−16.6%'],
    ['UAE', '4.19M', '−10.4%', '32.5%', '159K', '−71.1%'],
    ['Qatar', '2.56M', '+4.5%', '44.0%', '525K', '+11.6%'],
  ])('%s', async (name, revenue, revBudget, margin, profit, profitBudget) => {
    const f = await cfo(ENTITIES[name] ?? 'all', 'ytd');
    expect(formatMillions(f.revenue)).toBe(revenue);
    expect(f.revenueAgainstBudget).toBe(revBudget);
    expect(f.grossMargin).toBe(margin);
    expect(short(f.netProfit)).toBe(profit);
    expect(f.profitAgainstBudget).toBe(profitBudget);
  });
});

describe('Finance Manager', () => {
  it.each([
    ['All', 11, 4, '671K', '1.88M', '694K', '2.14M', 23],
    ['Kuwait', 4, 1, '428K', '580K', '219K', '980K', 3],
    ['Saudi Arabia', 3, 1, '154K', '580K', '216K', '610K', 7],
    ['UAE', 3, 2, '77K', '609K', '219K', '240K', 12],
    ['Qatar', 1, 0, '13K', '107K', '40K', '310K', 1],
  ])('%s', async (name, approvals, late, value, receivables, payables, bank, unreconciled) => {
    const f = await financeManager(ENTITIES[name] ?? 'all');
    expect(f).toEqual({
      approvals,
      late,
      value,
      overdueReceivables: receivables,
      overduePayables: payables,
      bank,
      unreconciled,
    });
  });
});

describe('Accounts Payable Manager', () => {
  it.each([
    ['All', '359K', '694K', '373K', '65K', 7],
    ['Kuwait', '99K', '219K', '152K', '22K', 2],
    ['Saudi Arabia', '120K', '216K', '108K', '18K', 2],
    ['UAE', '134K', '219K', '85K', '25K', 2],
    ['Qatar', '6K', '40K', '28K', '0', 1],
  ])('%s', async (name, onHold, overduePayables, dueNextWeek, ofWhichOnHold, exceptions) => {
    const f = await apManager(ENTITIES[name] ?? 'all');
    expect(f).toEqual({
      overdueOnHold: onHold,
      overduePayables,
      dueNextWeek,
      ofWhichOnHold,
      exceptions,
    });
  });

  it('overdue payables agree with the payables ageing for every entity', async () => {
    for (const entity of Object.values(ENTITIES)) {
      const ap = await apManager(entity);
      const fm = await financeManager(entity);
      expect(ap.overduePayables).toBe(fm.overduePayables);
    }
  });
});

describe('Group cash forecast', () => {
  it('is lowest at 1,400K in the week of 7 Feb, from 2,140K today', async () => {
    const { forecast } = await cfo('all', 'month');
    const low = lowestPoint(forecast);
    expect(low && formatThousands(low.balance)).toBe('1,400K');
    expect(low && formatDate(low.weekStart)).toBe('7 Feb');
    expect(formatThousands(forecast.openingBalance)).toBe('2,140K');
  });
});
