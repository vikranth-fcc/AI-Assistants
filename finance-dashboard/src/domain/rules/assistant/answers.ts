// Answers to common questions, from the same calculations and sentences the screens use. Each is
// plain text. The figures files under src/screens are pure functions, shared so that an answer
// never differs from the page.
import { overdue, outstanding } from '@/domain/calc/ageing';
import { canActOn, summarizeApprovals } from '@/domain/calc/approvals';
import { remainingBudget } from '@/domain/calc/budget';
import { sum, ratio } from '@/domain/calc/math';
import { oldestHold, overduePayments, paymentsDueByWeek } from '@/domain/calc/payables';
import { periodResults } from '@/domain/calc/profit';
import {
  approvalsHeadline,
  oldestHoldSentence,
  payablesHeadline,
  payablesShare,
} from '@/domain/rules/headlines';
import { revenueSentence } from '@/domain/rules/presentations';
import type {
  Approval,
  CloseTask,
  DepartmentBudget,
  EntityCode,
  EntityFilter,
  HeldInvoice,
  Role,
} from '@/domain/types';
import { t, tPlural } from '@/i18n';
import {
  formatDate,
  formatDays,
  formatKwd,
  formatMoney,
  formatMonth,
  formatPercent,
} from '@/i18n/format';
import { renderSentence } from '@/i18n/sentence';
import { nextRun } from '@/screens/ap/figures';
import { cfoHeadline, cfoKpis, commentary } from '@/screens/cfo/figures';
import { closeFigures } from '@/screens/fm/figures';
import { entityName, periodName, scopeName } from '@/screens/screenProps';
import { ageingTotals, largestFirst } from '@/screens/sharedFigures';
import { entityIn, namedIn, type Message } from './language';
import type { AssistantData } from './types';

/** Rows in one answer. The page has the full list. */
const MAX_ROWS = 5;

const lines = (...parts: readonly (string | null)[]): string =>
  parts.filter((p) => p !== null && p !== '').join('\n');

const days = (n: number): string => tPlural('screen.days', n, { count: String(n) });

function rows<T>(items: readonly T[], row: (item: T) => string, max = MAX_ROWS): string {
  const more = items.length - max;
  return lines(
    ...items.slice(0, max).map(row),
    more > 0 ? t('assistant.more', { count: String(more) }) : null,
  );
}

const inEntity =
  (entity: EntityFilter) =>
  (row: { readonly entity: EntityCode }): boolean =>
    entity === 'all' || row.entity === entity;

/** The entity the question names, or the one the page shows. */
const entityOf = (m: Message, d: AssistantData): EntityFilter => entityIn(m.text) ?? d.scope.entity;

const scopeLine = (d: AssistantData, entity: EntityFilter): string =>
  t('assistant.scope', { scope: scopeName(d.entities, entity) });

/* ---------- Rows ---------- */

export const approvalRow = (a: Approval): string =>
  t('assistant.row', {
    id: a.id,
    party: a.party,
    amount: formatKwd(a.amount),
    days: days(a.daysWaiting),
  });

export const heldRow = (h: HeldInvoice): string =>
  t('assistant.row.held', {
    id: h.id,
    party: h.vendor,
    amount: formatKwd(h.amount),
    reason: t(`holdReasons.${h.reason}`).toLowerCase(),
    days: days(h.daysOnHold),
  });

export const taskRow = (c: CloseTask): string => {
  if (c.daysLate !== null && c.daysLate > 0) {
    return t('assistant.row.taskLate', { task: c.name, days: days(c.daysLate), owner: c.owner });
  }
  return c.waitingFor === null
    ? t('assistant.row.taskOpen', { task: c.name, owner: c.owner })
    : t('assistant.row.taskWaiting', { task: c.name, waiting: c.waitingFor, owner: c.owner });
};

const partyRow = (p: {
  readonly name: string;
  readonly overdue: number;
  readonly oldestDays: number;
}): string =>
  t('assistant.row.party', {
    party: p.name,
    amount: formatKwd(p.overdue),
    days: days(p.oldestDays),
  });

export const listApprovals = (items: readonly Approval[]): string => rows(items, approvalRow);
export const listHeld = (items: readonly HeldInvoice[]): string => rows(items, heldRow);
export const listTasks = (items: readonly CloseTask[]): string => rows(items, taskRow);

/* ---------- Approvals ---------- */

const oldestFirst = (items: readonly Approval[]): Approval[] =>
  [...items].sort((a, b) => b.daysWaiting - a.daysWaiting);

/** What the role in use can act on, oldest first. */
export const myApprovals = (d: AssistantData, entity: EntityFilter = 'all'): Approval[] =>
  oldestFirst(
    d.approvals
      .filter(inEntity(entity))
      .filter((a) => canActOn(d.role, a, d.settings.highValueLimit)),
  );

export function ordersAnswer(m: Message, d: AssistantData): string {
  const entity = entityOf(m, d);
  const mine = myApprovals(d, entity).filter((a) => a.type === 'purchaseOrder');
  const others = d.approvals
    .filter(inEntity(entity))
    .filter((a) => a.type === 'purchaseOrder' && a.stage !== d.role).length;
  return lines(
    mine.length === 0
      ? t('assistant.orders.none')
      : tPlural('assistant.orders.some', mine.length, {
          count: String(mine.length),
          amount: formatMoney(sum(mine.map((a) => a.amount))),
        }),
    listApprovals(mine),
    others > 0 ? tPlural('assistant.orders.others', others, { count: String(others) }) : null,
  );
}

export function approvalsAnswer(m: Message, d: AssistantData): string {
  const mine = myApprovals(d, entityOf(m, d));
  if (mine.length === 0) return t('assistant.approvals.none');
  return lines(
    tPlural('assistant.approvals.some', mine.length, {
      count: String(mine.length),
      amount: formatMoney(sum(mine.map((a) => a.amount))),
    }),
    listApprovals(mine),
  );
}

/** "a journal", with the type in lower case. */
export function approvalFacts(a: Approval): string {
  const values = {
    id: a.id,
    party: a.party,
    amount: formatKwd(a.amount),
    days: days(a.daysWaiting),
    note: a.note,
  };
  return a.stage === undefined
    ? t('assistant.facts.approval', { ...values, type: t(`approvalTypes.${a.type}`).toLowerCase() })
    : t('assistant.facts.order', { ...values, role: t(`roles.${a.stage}`) });
}

export const heldFacts = (h: HeldInvoice): string =>
  t('assistant.facts.held', {
    id: h.id,
    party: h.vendor,
    amount: formatKwd(h.amount),
    days: days(h.daysOnHold),
    reason: t(`holdReasons.${h.reason}`).toLowerCase(),
    next: t(`nextStep.${h.reason}`),
  });

/* ---------- Payables ---------- */

export function holdsAnswer(m: Message, d: AssistantData): string {
  const entity = entityOf(m, d);
  const held = d.heldInvoices.filter(inEntity(entity)).sort((a, b) => b.daysOnHold - a.daysOnHold);
  const vendor = namedIn(held, (h) => h.vendor, m.lower);
  if (vendor.length > 0) return listHeld(vendor);
  const overdueTotals = overduePayments(d.paymentsDue.filter(inEntity(entity)));
  const share = payablesShare(overdueTotals);
  return lines(
    renderSentence(payablesHeadline(overdueTotals)),
    overdueTotals.onHold > 0 && share !== null ? renderSentence(share) : null,
    held.length === 0 ? t('assistant.holds.none') : listHeld(held),
  );
}

export function paymentsDueAnswer(m: Message, d: AssistantData): string {
  const entity = entityOf(m, d);
  const columns = paymentsDueByWeek(d.paymentsDue.filter(inEntity(entity)));
  if (columns.length === 0) return t('assistant.due.none');
  return lines(
    scopeLine(d, entity),
    ...columns.map((c) => {
      const line =
        c.weekStart === null
          ? t('assistant.due.overdue', { amount: formatMoney(c.total) })
          : t('assistant.due.week', {
              date: formatDate(c.weekStart),
              amount: formatMoney(c.total),
            });
      return c.onHold === 0 ? line : t('assistant.due.held', { line, held: formatMoney(c.onHold) });
    }),
  );
}

export function paymentRunAnswer(m: Message, d: AssistantData): string {
  const next = nextRun(d.paymentRuns.filter(inEntity(entityOf(m, d))), d.approvals);
  return next === null
    ? t('assistant.run.none')
    : t('assistant.run.next', {
        id: next.run.id,
        amount: formatKwd(next.run.amount),
        count: String(next.run.vendorCount),
      });
}

export function overdueVendorsAnswer(m: Message, d: AssistantData): string {
  const entity = entityOf(m, d);
  const vendors = d.overdueVendors.filter(inEntity(entity));
  if (vendors.length === 0) return t('assistant.vendors.none');
  const named = namedIn(vendors, (v) => v.name, m.lower);
  if (named.length > 0) return rows(named, partyRow);
  const { payables } = ageingTotals(d.ageing.filter(inEntity(entity)));
  return lines(
    t('assistant.vendors.overdue', { amount: formatMoney(overdue(payables)) }),
    ...largestFirst(vendors, MAX_ROWS).map(partyRow),
  );
}

/* ---------- Receivables ---------- */

export function overdueCustomersAnswer(m: Message, d: AssistantData): string {
  const entity = entityOf(m, d);
  const customers = d.overdueCustomers.filter(inEntity(entity));
  const named = namedIn(customers, (c) => c.name, m.lower);
  if (named.length > 0) return rows(named, partyRow);
  const { receivables } = ageingTotals(d.ageing.filter(inEntity(entity)));
  const amount = overdue(receivables);
  const share = ratio(amount, outstanding(receivables));
  if (customers.length === 0 || share === null) return t('rules.customers.none');
  return lines(
    t('rules.overdue.share', { amount: formatMoney(amount), share: formatPercent(share) }),
    ...largestFirst(customers, MAX_ROWS).map(partyRow),
  );
}

export function paymentDaysAnswer(m: Message, d: AssistantData): string {
  const kpis = cfoKpis({
    results: d.results.filter(inEntity(entityOf(m, d))),
    ageing: d.ageing.filter(inEntity(entityOf(m, d))),
    period: d.scope.period,
    reportingMonth: d.settings.reportingMonth,
  });
  const { targets } = d.settings;
  const collect =
    kpis.daysToCollect === null
      ? null
      : t('rules.collect', {
          days: formatDays(kpis.daysToCollect),
          target: String(targets.daysToCollect),
        });
  const pay =
    kpis.daysToPay === null
      ? null
      : t('assistant.daysToPay', {
          days: formatDays(kpis.daysToPay),
          target: String(targets.daysToPay),
        });
  const text = lines(collect, pay);
  return text === '' ? t('assistant.noFigure') : text;
}

/* ---------- Cash, bank, profit, budgets, close ---------- */

export function cashAnswer(m: Message, d: AssistantData): string {
  const entity = entityOf(m, d);
  const cash = cfoHeadline(d.cashForecasts.filter(inEntity(entity)), d.promisesToPay);
  return lines(
    scopeLine(d, entity),
    renderSentence(cash.title),
    cash.lowestSentence === null ? null : renderSentence(cash.lowestSentence),
  );
}

export function bankAnswer(m: Message, d: AssistantData): string {
  const accounts = d.bankAccounts.filter(inEntity(entityOf(m, d)));
  if (accounts.length === 0) return t('assistant.bank.none');
  return lines(
    t('assistant.bank.total', {
      amount: formatMoney(sum(accounts.map((b) => b.balance))),
      count: String(accounts.length),
    }),
    ...accounts.map((b) =>
      t('assistant.row.bank', {
        bank: b.name,
        entity: entityName(d.entities, b.entity),
        balance: formatKwd(b.balance),
        count: String(b.unreconciledLines),
      }),
    ),
  );
}

export function profitAnswer(m: Message, d: AssistantData): string {
  const entity = entityOf(m, d);
  const period = /\b(ytd|year to date|this year|so far)\b/.test(m.text) ? 'ytd' : d.scope.period;
  const { reportingMonth } = d.settings;
  const results = d.results.filter(inEntity(entity));
  if (results.length === 0) return t('assistant.noFigure');
  const sentences = commentary({
    results,
    entities: d.entities,
    period,
    reportingMonth,
    forecast: cfoHeadline([], []).forecast,
  }).filter((s) => !s.key.startsWith('rules.cash'));
  return lines(
    t('assistant.scopePeriod', {
      scope: scopeName(d.entities, entity),
      period: periodName(period, reportingMonth),
    }),
    ...sentences.map(renderSentence),
    renderSentence(revenueSentence(periodResults(results, period, reportingMonth))),
  );
}

const budgetRow = (b: DepartmentBudget): string => {
  const left = remainingBudget(b.used, b.budget);
  const used = b.budget === 0 ? formatKwd(b.used) : formatPercent(b.used / b.budget);
  return left < 0
    ? t('assistant.row.budgetOver', { department: b.department, used, over: formatKwd(-left) })
    : t('assistant.row.budget', { department: b.department, used, left: formatKwd(left) });
};

/** The department the message names. "IT" only in capitals, because "it" is a common word. */
export const departmentIn = (m: Message, d: AssistantData): DepartmentBudget[] =>
  namedIn(
    d.budgets.filter((b) => b.department.length > 2),
    (b) => b.department,
    m.lower,
  ).concat(
    d.budgets.filter((b) => b.department.length <= 2 && m.raw.split(/\W+/).includes(b.department)),
  );

export function budgetsAnswer(m: Message, d: AssistantData): string {
  if (d.budgets.length === 0) return t('rules.budgets.none');
  const named = departmentIn(m, d);
  return lines(
    ...(named.length > 0 ? named : d.budgets).map(budgetRow),
    t('assistant.budgets.note'),
  );
}

export function closeAnswer(_m: Message, d: AssistantData): string {
  const { reportingMonth } = d.settings;
  const month = formatMonth(reportingMonth, false);
  const close = closeFigures(d.closeTasks, reportingMonth);
  if (close.percent === null) return t('rules.close.noTasks', { month });
  return lines(
    t('rules.close.percent', { month, percent: `${String(close.percent)}%` }),
    renderSentence(close.sentence),
    listTasks(close.openTasks),
  );
}

/** The few things each role should look at first. The same figures as the top of its screen. */
export function attentionAnswer(m: Message, d: AssistantData): string {
  const { entity } = d.scope;
  const mine = myApprovals(d, entity);
  const approvals = renderSentence(approvalsHeadline(summarizeApprovals(mine)));
  const oldest = mine[0] === undefined ? null : approvalRow(mine[0]);
  const parts: Readonly<Record<Role, () => string>> = {
    fm: () => closeAnswer(m, d),
    ap: () =>
      lines(
        renderSentence(payablesHeadline(overduePayments(d.paymentsDue.filter(inEntity(entity))))),
        renderSentence(oldestHoldSentence(oldestHold(d.heldInvoices.filter(inEntity(entity))))),
      ),
    cfo: () => lines(cashAnswer(m, d), profitAnswer(m, d)),
  };
  return lines(approvals, oldest, parts[d.role]());
}
