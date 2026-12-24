// The slide content, created once as data. The preview and the PowerPoint file both draw it, so
// they always say the same. Figures come from the functions the screens use.
import type { SlideChartData, SlideSeries, SlideTable } from '@/charts/slideChartData';
import { outstanding, overdue } from '@/domain/calc/ageing';
import { canActOn } from '@/domain/calc/approvals';
import { closePercentage, isPeriodClosed, openTasks } from '@/domain/calc/close';
import { ratio, sum } from '@/domain/calc/math';
import {
  floatingBar,
  grossMargin,
  netProfit,
  periodResults,
  type BridgeStep,
} from '@/domain/calc/profit';
import { entityFurthestBehind, profitSentence } from '@/domain/rules/commentary';
import { closeHeadline } from '@/domain/rules/headlines';
import {
  budgetSentence,
  closeSentence,
  collectSentence,
  decisionsSentence,
  decisionsWorth,
  largestCustomerSentence,
  oldestCustomerSentence,
  overdueSentence,
  overdueShareSentence,
  revenueSentence,
  type SectionId,
} from '@/domain/rules/presentations';
import type { Sentence } from '@/domain/rules/sentence';
import {
  AGEING_GROUPS,
  type CloseTask,
  type DataStatus,
  type Entity,
  type Settings,
} from '@/domain/types';
import { dataText, listText, t, tPlural } from '@/i18n';
import {
  formatDate,
  formatDays,
  formatMoney,
  formatPercent,
  formatPoints,
  formatThousands,
} from '@/i18n/format';
import { renderSentence } from '@/i18n/sentence';
import {
  bridge,
  cfoHeadline,
  cfoKpis,
  commentary,
  entityResults,
  type EntityRow,
} from '@/screens/cfo/figures';
import { budgetRows } from '@/screens/fm/figures';
import { entityName, periodName, scopeName } from '@/screens/screenProps';
import { ageingTotals, largestFirst } from '@/screens/sharedFigures';
import type { DeckData } from './data';
import { fitCell, TABLE_ROWS_SHOWN, tableColumns, CELL_END, cellStart } from './layout';
import { OWN_POINTS_SHOWN, ownPoints, slideOrder, type DeckOptions } from './options';

export interface Figure {
  readonly label: string;
  readonly value: string;
  readonly detail: string;
}

export type SlideBody =
  | { readonly kind: 'cover'; readonly lines: readonly string[] }
  | { readonly kind: 'points'; readonly points: readonly string[] }
  | { readonly kind: 'figures'; readonly figures: readonly Figure[] }
  | { readonly kind: 'chart'; readonly chart: SlideChartData }
  | {
      readonly kind: 'table';
      readonly table: SlideTable;
      /** Says how many rows did not fit, or null. */
      readonly more: string | null;
    };

export interface Slide {
  readonly id: 'cover' | SectionId;
  readonly title: string;
  readonly body: SlideBody;
  /** The slide's period, scope and unit. */
  readonly footer: string;
  /** Speaker notes, or null when the slide has none. */
  readonly notes: string | null;
}

export interface DeckContext {
  readonly entities: readonly Entity[];
  readonly settings: Settings;
  readonly status: DataStatus;
  readonly brandName: string;
}

const CUSTOMERS_SHOWN = 6;

/** A title is a finding without its full stop. */
const asTitle = (s: Sentence): string => renderSentence(s).replace(/\.$/, '');
const say = (...sentences: readonly (Sentence | null)[]): string =>
  sentences.flatMap((s) => (s ? [renderSentence(s)] : [])).join(' ');
const signed = (v: number): string => formatThousands(v, 0, true);

export function buildSlides(d: DeckOptions, data: DeckData, ctx: DeckContext): Slide[] {
  const { entities, settings, status } = ctx;
  const { reportingMonth, targets, highValueLimit } = settings;
  const sample = status.source === 'sample';
  const scope = scopeName(entities, d.entity);
  const everyone = scopeName(entities, 'all');
  const period = periodName(d.period, reportingMonth);
  const today = t('deck.asAt', { date: formatDate(status.asOf, 'dayMonthYear') });
  const kwd = t('deck.unitKwd');
  const thousands = t('deck.unitThousands');

  const results = data.results.filter((r) => d.entity === 'all' || r.entity === d.entity);
  const closePercent = closePercentage(data.closeTasks);
  const closed = isPeriodClosed(data.closeTasks);
  const provisional =
    closePercent === null || closed
      ? null
      : t('deck.provisional', { percent: formatPercent(closePercent / 100, { decimals: 0 }) });

  const footer = (p: string, s: string, unit: string, usesResults = false): string => {
    const text = t(sample ? 'deck.footerSample' : 'deck.footer', { period: p, scope: s, unit });
    return usesResults && provisional !== null ? `${text}. ${provisional}` : text;
  };
  const source = t(sample ? 'deck.sourceSample' : 'deck.source', {
    date: formatDate(status.asOf, 'long'),
  });
  const notes = (...sentences: readonly (Sentence | null)[]): string | null =>
    d.notes ? [say(...sentences), source].filter((x) => x !== '').join(' ') : null;

  const totals = periodResults(results, d.period, reportingMonth);
  const headline = cfoHeadline(data.forecasts, data.promises);
  const ageing = ageingTotals(data.ageing);
  const late = overdue(ageing.receivables);
  const kpis = cfoKpis({ results, ageing: data.ageing, period: d.period, reportingMonth });
  const collect =
    kpis.daysToCollect === null ? null : collectSentence(kpis.daysToCollect, targets.daysToCollect);
  const [, cause = null, behind = null] = commentary({
    results,
    entities,
    period: d.period,
    reportingMonth,
    forecast: headline.forecast,
  });
  const noResults: SlideBody = { kind: 'points', points: [t('charts.bridge.empty')] };

  const make: Record<SectionId, () => Omit<Slide, 'id'>> = {
    summary: () => ({
      title: results.length === 0 ? t('charts.bridge.empty') : asTitle(profitSentence(totals)),
      body: {
        kind: 'points',
        points: [
          say(cause),
          say(behind),
          say(headline.title, headline.lowestSentence),
          say(overdueShareSentence(late, ratio(late, outstanding(ageing.receivables)))),
        ].filter((p) => p !== ''),
      },
      footer: footer(period, scope, kwd, true),
      notes: notes(collect),
    }),

    kpis: () => {
      const noData = t('kpi.noData');
      const show = (v: number | null, format: (n: number) => string) =>
        v === null ? noData : format(v);
      const against = (v: number | null, format: (n: number) => string) =>
        v === null ? '' : t('screen.cfo.againstBudget', { value: format(v) });
      const percent = (v: number) => formatPercent(v, { signed: true });
      const days = (v: number) => tPlural('screen.days', Math.round(v), { count: formatDays(v) });
      return {
        title: asTitle(revenueSentence(totals)),
        body: {
          kind: 'figures',
          figures: [
            {
              label: t('screen.cfo.revenue'),
              value: show(kpis.revenue.value, formatMoney),
              detail: against(kpis.revenue.againstBudget, percent),
            },
            {
              label: t('screen.cfo.grossMargin'),
              value: show(kpis.grossMargin.value, (v) => formatPercent(v)),
              detail: against(kpis.grossMargin.againstBudget, formatPoints),
            },
            {
              label: t('screen.cfo.netProfit'),
              value: show(kpis.netProfit.value, formatMoney),
              detail: against(kpis.netProfit.againstBudget, percent),
            },
            {
              label: t('deck.cashToday'),
              value: formatMoney(headline.forecast.openingBalance),
              detail: t('deck.cashMinimum', { amount: formatMoney(headline.forecast.minimum) }),
            },
            {
              label: t('screen.cfo.daysToCollect'),
              value: show(kpis.daysToCollect, days),
              detail: t('screen.target', { target: String(targets.daysToCollect) }),
            },
            {
              label: t('screen.daysToPay'),
              value: show(kpis.daysToPay, days),
              detail: t('screen.target', { target: String(targets.daysToPay) }),
            },
          ],
        },
        footer: footer(period, scope, kwd, true),
        notes: notes(cause, behind),
      };
    },

    cash: () => ({
      title: asTitle(headline.title),
      body:
        headline.forecast.weeks.length === 0
          ? { kind: 'points', points: [t('charts.cash.empty')] }
          : { kind: 'chart', chart: cashChart(headline.forecast) },
      footer: footer(today, scope, thousands),
      notes: notes(headline.lowestSentence),
    }),

    profit: () => ({
      title: results.length === 0 ? t('charts.bridge.empty') : asTitle(profitSentence(totals)),
      body:
        results.length === 0
          ? noResults
          : { kind: 'chart', chart: bridgeChart(bridge(results, d.period, reportingMonth)) },
      footer: footer(period, scope, thousands, true),
      notes: notes(cause, behind),
    }),

    entities: () => {
      const rows = entityResults(data.results, entities, d.period, reportingMonth);
      const profits = rows.map(({ entity, results: r }) => ({
        name: entity.name,
        actualProfit: netProfit(r.actual),
        budgetProfit: netProfit(r.budget),
        actualMargin: grossMargin(r.actual),
        budgetMargin: grossMargin(r.budget),
      }));
      // Without margins the sentence is short enough for a title. The notes give the margins.
      const finding = entityFurthestBehind(
        profits.map((p) => ({ ...p, actualMargin: null, budgetMargin: null })),
      );
      return {
        title: finding ? asTitle(finding) : t('charts.entity.empty'),
        body: rows.length === 0 ? noResults : { kind: 'chart', chart: entityChart(rows) },
        footer: footer(period, everyone, thousands, true),
        notes: notes(entityFurthestBehind(profits)),
      };
    },

    ageing: () => ({
      title: asTitle(overdueSentence(late)),
      body: ageing.isEmpty
        ? { kind: 'points', points: [t('charts.ageing.empty')] }
        : {
            kind: 'chart',
            chart: columns(
              t('charts.ageing.age'),
              AGEING_GROUPS.map((g) => t(`ageingGroups.${g}`)),
              [
                {
                  name: t('charts.ageing.receivables'),
                  values: AGEING_GROUPS.map((g) => ageing.receivables[g]),
                  colour: 'main',
                },
                {
                  name: t('charts.ageing.payables'),
                  values: AGEING_GROUPS.map((g) => ageing.payables[g]),
                  colour: 'dark',
                },
              ],
            ),
          },
      footer: footer(today, scope, thousands),
      notes: notes(collect),
    }),

    overdue: () => {
      const customers = largestFirst(data.customers, CUSTOMERS_SHOWN);
      return {
        title: asTitle(largestCustomerSentence(customers)),
        body: table(
          [
            [t('screen.cfo.customer'), false],
            [t('screen.entity'), false],
            [t('screen.overdue'), true],
            [t('screen.oldest'), true],
          ],
          customers.map((c) => [
            c.name,
            entityName(entities, c.entity),
            formatThousands(c.overdue),
            tPlural('screen.days', c.oldestDays, { count: String(c.oldestDays) }),
          ]),
          data.customers.length,
          t('screen.cfo.noOverdueCustomers'),
        ),
        footer: footer(today, scope, thousands),
        notes: notes(oldestCustomerSentence(data.customers)),
      };
    },

    budgets: () => {
      const rows = budgetRows(data.budgets);
      const statusText = {
        withinBudget: t('deck.withinBudget'),
        nearLimit: t('screen.fm.nearLimit'),
        overBudget: t('screen.fm.overBudget'),
      };
      return {
        title: asTitle(budgetSentence(rows)),
        body: table(
          [
            [t('deck.department'), false],
            [t('deck.used'), true],
            [t('deck.budget'), true],
            [t('deck.percentUsed'), true],
            [t('deck.status'), false],
          ],
          data.budgets.map((b, i) => {
            const row = rows[i];
            const used = row?.used ?? null;
            return [
              dataText(b.department),
              formatThousands(b.used),
              formatThousands(b.budget),
              used === null ? t('kpi.noData') : formatPercent(used, { decimals: 0 }),
              statusText[row?.status ?? 'withinBudget'],
            ];
          }),
          data.budgets.length,
          t('screen.fm.noBudgets'),
        ),
        // Department budgets are year to date and for every entity, whatever the user chose.
        footer: footer(periodName('ytd', reportingMonth), everyone, thousands),
        notes: notes(),
      };
    },

    close: () => {
      const open = openTasks(data.closeTasks);
      return {
        title: asTitle(closeSentence(closePercent, closed, reportingMonth)),
        body: table(
          [
            [t('deck.openTask'), false],
            [t('deck.owner'), false],
            [t('deck.status'), false],
          ],
          open.map((task) => [dataText(task.name), task.owner, taskStatus(task)]),
          open.length,
          asTitle(closeHeadline(data.closeTasks, reportingMonth)),
        ),
        // The close covers every entity.
        footer: footer(periodName('month', reportingMonth), everyone, t('deck.unitTasks')),
        notes: notes(closeHeadline(data.closeTasks, reportingMonth)),
      };
    },

    decisions: () => {
      const items = data.approvals
        .filter((a) => canActOn('cfo', a, highValueLimit))
        .sort((a, b) => b.amount - a.amount);
      return {
        title: asTitle(decisionsSentence(items.length)),
        body: table(
          [
            [t('deck.item'), false],
            [t('screen.entity'), false],
            [t('deck.amount'), true],
            [t('deck.waiting'), true],
          ],
          items.map((a) => [
            t('screen.approvalName', { type: t(`approvalTypes.${a.type}`), party: a.party }),
            entityName(entities, a.entity),
            formatThousands(a.amount, 1),
            tPlural('screen.days', a.daysWaiting, { count: String(a.daysWaiting) }),
          ]),
          items.length,
          t('screen.nothingWaiting'),
        ),
        footer: footer(today, scope, thousands),
        notes: notes(items.length > 0 ? decisionsWorth(sum(items.map((a) => a.amount))) : null),
      };
    },

    own: () => ({
      title: d.ownTitle.trim() || t('deck.ownPlaceholder'),
      body: { kind: 'points', points: ownPoints(d).slice(0, OWN_POINTS_SHOWN) },
      footer: footer(period, scope, kwd),
      // The user's own words: the app has nothing to add.
      notes: null,
    }),
  };

  const cover: Slide = {
    id: 'cover',
    title: d.title.trim() || t('deck.defaultTitle'),
    body: {
      kind: 'cover',
      lines: [
        listText([period, scope]),
        dataText(ctx.brandName),
        ...(provisional === null ? [] : [provisional]),
      ],
    },
    footer: sample ? t('deck.sample') : '',
    notes: null,
  };
  return [cover, ...slideOrder(d).map((id) => ({ id, ...make[id]() }))];
}

function taskStatus(task: CloseTask): string {
  if (task.daysLate !== null && task.daysLate > 0) {
    return tPlural('deck.late', task.daysLate, { count: String(task.daysLate) });
  }
  return task.waitingFor === null
    ? t('deck.open')
    : t('deck.waitingFor', { what: task.waitingFor });
}

/** A table, or its empty message as a point. `total` is the number of rows there really are. */
function table(
  columns: readonly (readonly [header: string, numeric: boolean])[],
  rows: readonly (readonly string[])[],
  total: number,
  empty: string,
): SlideBody {
  if (rows.length === 0) return { kind: 'points', points: [empty] };
  const widths = tableColumns(columns.length);
  const shown = rows.slice(0, TABLE_ROWS_SHOWN);
  const hidden = total - shown.length;
  return {
    kind: 'table',
    table: {
      columns: columns.map(([header, numeric]) => ({ header, numeric })),
      rows: shown.map((r) =>
        r.map((cell, i) =>
          fitCell(cell, widths[i] ?? 0, cellStart(i, columns[i]?.[1] === true) + CELL_END),
        ),
      ),
    },
    more: hidden > 0 ? tPlural('deck.more', hidden, { count: String(hidden) }) : null,
  };
}

/** Columns side by side, with the same figures as a table. */
function columns(
  labelHeader: string,
  labels: readonly string[],
  series: readonly SlideSeries[],
  kind: SlideChartData['kind'] = 'columns',
): SlideChartData {
  return {
    kind,
    labels,
    series,
    table: {
      columns: [
        { header: labelHeader, numeric: false },
        ...series.map((s) => ({ header: s.name, numeric: true })),
      ],
      rows: labels.map((label, i) => [
        label,
        ...series.map((s) => formatThousands(s.values[i] ?? 0)),
      ]),
    },
  };
}

const cashChart = (f: ReturnType<typeof cfoHeadline>['forecast']): SlideChartData =>
  columns(
    t('charts.cash.week'),
    f.weeks.map((w) => formatDate(w.weekStart)),
    [
      { name: t('charts.cash.balance'), values: f.weeks.map((w) => w.balance), colour: 'main' },
      { name: t('deck.minimumBalance'), values: f.weeks.map(() => f.minimum), colour: 'grey' },
    ],
    'line',
  );

const entityChart = (rows: readonly EntityRow[]): SlideChartData =>
  columns(
    t('charts.entity.entity'),
    rows.map((r) => dataText(r.entity.name)),
    [
      {
        name: t('charts.entity.budget'),
        values: rows.map((r) => netProfit(r.results.budget)),
        colour: 'grey',
      },
      {
        name: t('charts.entity.actual'),
        values: rows.map((r) => netProfit(r.results.actual)),
        colour: 'main',
      },
    ],
  );

/** Budget to actual as stacked columns, which PowerPoint can edit. Labels carry the amounts. */
function bridgeChart(steps: readonly BridgeStep[]): SlideChartData {
  const isTotal = (s: BridgeStep) => s.key === 'budget' || s.key === 'actual';
  const name = (s: BridgeStep) =>
    s.key === 'budget' || s.key === 'actual'
      ? t(`charts.bridge.${s.key}`)
      : t(`profitLines.${s.key}`);
  const amount = (s: BridgeStep) => (isTotal(s) ? formatThousands(s.value) : signed(s.value));
  const bars = steps.map((s) => floatingBar(s.from, s.to));
  const pick = (use: (s: BridgeStep) => boolean, part: 'above' | 'below') =>
    steps.map((s, i) => (use(s) ? (bars[i]?.[part] ?? 0) : 0));
  const total = (key: 'budget' | 'actual') => steps.map((s) => (s.key === key ? s.value : 0));
  const better = (s: BridgeStep) => !isTotal(s) && s.value > 0;
  const worse = (s: BridgeStep) => !isTotal(s) && s.value < 0;
  const below: SlideSeries[] = [
    { name: t('deck.bridge.betterBelow'), values: pick(better, 'below'), colour: 'good' },
    { name: t('deck.bridge.worseBelow'), values: pick(worse, 'below'), colour: 'bad' },
  ];
  return {
    kind: 'stacked',
    labels: steps.map((s) => `${name(s)} ${amount(s)}`),
    series: [
      {
        name: t('deck.bridge.base'),
        values: steps.map((s, i) => (isTotal(s) ? 0 : (bars[i]?.base ?? 0))),
        colour: 'none',
      },
      { name: t('charts.bridge.budget'), values: total('budget'), colour: 'grey' },
      { name: t('charts.bridge.actual'), values: total('actual'), colour: 'main' },
      { name: t('deck.bridge.better'), values: pick(better, 'above'), colour: 'good' },
      { name: t('deck.bridge.worse'), values: pick(worse, 'above'), colour: 'bad' },
      // Only when the running profit goes below zero.
      ...below.filter((s) => s.values.some((v) => v !== 0)),
    ],
    table: {
      columns: [
        { header: t('charts.bridge.step'), numeric: false },
        { header: t('charts.bridge.amount'), numeric: true },
      ],
      rows: steps.map((s) => [name(s), amount(s)]),
    },
  };
}
