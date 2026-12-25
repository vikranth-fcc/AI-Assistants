import { useCallback } from 'react';
import { DataTable } from '@/components/DataTable';
import type { DueColumn } from '@/domain/calc/payables';
import { t } from '@/i18n';
import { formatDate } from '@/i18n/format';
import { Chart } from './Chart';
import {
  baseOption,
  tooltip,
  categoryAxis,
  grid,
  money,
  moneyWithUnit,
  valueAxis,
  valueLabel,
  type ChartContext,
} from './chartParts';

interface Props {
  /** From paymentsDueByWeek(): overdue first, then each week. */
  readonly columns: readonly DueColumn[];
  readonly surface?: 'panel' | 'hero';
}

const columnName = (d: DueColumn): string =>
  d.weekStart === null ? t('charts.due.overdue') : formatDate(d.weekStart);

/** Payments due by week, split into ready to pay and on hold. */
export function PaymentsDueChart({ columns, surface = 'panel' }: Props) {
  const build = useCallback(
    (ctx: ChartContext) => {
      const c = ctx.colours;
      const bar = (name: string, data: number[], color: string) => ({
        name,
        type: 'bar' as const,
        stack: 'due',
        barMaxWidth: 64,
        itemStyle: { color, borderColor: c.background, borderWidth: 1, borderRadius: 4 },
        data,
      });
      return {
        ...baseOption(ctx),
        grid: grid({ top: 28 }),
        tooltip: {
          ...tooltip(ctx),
          trigger: 'axis' as const,
          axisPointer: { type: 'shadow' as const },
          valueFormatter: (v: unknown) => moneyWithUnit(Number(v)),
        },
        xAxis: categoryAxis(ctx, columns.map(columnName), { maxWidth: 70 }),
        yAxis: valueAxis(ctx),
        series: [
          bar(
            t('charts.due.ready'),
            columns.map((d) => d.ready),
            c.main,
          ),
          {
            ...bar(
              t('charts.due.onHold'),
              columns.map((d) => d.onHold),
              c.bad,
            ),
            // The total sits on top of the stack.
            label: {
              show: true,
              position: 'top' as const,
              ...valueLabel(ctx),
              formatter: (p: unknown) => {
                const d = columns[(p as { dataIndex: number }).dataIndex];
                return d ? money(d.total) : '';
              },
            },
          },
        ],
      };
    },
    [columns],
  );

  return (
    <Chart
      label={t('charts.due.label')}
      build={build}
      height={310}
      surface={surface}
      legend={[
        { label: t('charts.due.ready'), colour: (c) => c.main },
        { label: t('charts.due.onHold'), colour: (c) => c.bad },
      ]}
      empty={columns.length === 0 ? t('charts.due.empty') : null}
      table={
        <DataTable
          caption={t('charts.due.label')}
          captionHidden
          columns={[
            { id: 'week', header: t('charts.due.week'), cell: columnName },
            {
              id: 'ready',
              header: t('charts.due.ready'),
              numeric: true,
              cell: (d) => money(d.ready),
            },
            {
              id: 'hold',
              header: t('charts.due.onHold'),
              numeric: true,
              cell: (d) => money(d.onHold),
            },
            {
              id: 'total',
              header: t('charts.due.total'),
              numeric: true,
              cell: (d) => money(d.total),
            },
          ]}
          rows={columns}
          rowKey={(d) => d.weekStart ?? 'overdue'}
          empty={t('charts.due.empty')}
        />
      }
    />
  );
}
