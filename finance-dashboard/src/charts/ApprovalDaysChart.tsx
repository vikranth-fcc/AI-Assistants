import { useCallback } from 'react';
import { DataTable } from '@/components/DataTable';
import type { InvoiceCycleMonth } from '@/domain/types';
import { t } from '@/i18n';
import { formatMonth, formatNumber } from '@/i18n/format';
import { Chart } from './Chart';
import {
  baseOption,
  tooltip,
  categoryAxis,
  fontSize,
  grid,
  valueAxis,
  valueLabel,
  type ChartContext,
} from './chartParts';

interface Props {
  readonly months: readonly InvoiceCycleMonth[];
  /** Target days to approve an invoice, from settings. */
  readonly target: number;
}

const shortMonth = (m: string): string =>
  new Date(`${m}-01T00:00:00`).toLocaleDateString('en-GB', { month: 'short' });
const days = (v: number): string => formatNumber(v, 1);

/** Average days to approve a vendor invoice by month, with the target line. */
export function ApprovalDaysChart({ months, target }: Props) {
  const build = useCallback(
    (ctx: ChartContext) => {
      const c = ctx.colours;
      const last = months.length - 1;
      return {
        ...baseOption(ctx),
        grid: grid({ top: 28, right: 20 }),
        tooltip: {
          ...tooltip(ctx),
          trigger: 'axis' as const,
          valueFormatter: (v: unknown) => days(Number(v)),
        },
        xAxis: {
          ...categoryAxis(
            ctx,
            months.map((m) => shortMonth(m.month)),
          ),
          boundaryGap: false,
        },
        yAxis: { ...valueAxis(ctx, (v) => formatNumber(v, 0)), min: 0 },
        series: [
          {
            name: t('charts.cycle.average'),
            type: 'line' as const,
            data: months.map((m) => m.averageDaysToApprove),
            symbolSize: 8,
            lineStyle: { width: 3, color: c.main },
            itemStyle: { color: c.main, borderColor: c.background, borderWidth: 2 },
            areaStyle: { color: c.main, opacity: 0.14 },
            // Only the latest month is labelled, so labels never crowd.
            label: {
              show: true,
              position: 'top' as const,
              ...valueLabel(ctx),
              formatter: (p: unknown) => {
                const q = p as { dataIndex: number; value: number };
                return q.dataIndex === last ? days(q.value) : '';
              },
            },
            markLine: {
              silent: true,
              symbol: 'none',
              lineStyle: { color: c.mute, type: 'dashed' as const, width: 1.5 },
              label: {
                position: 'insideStartTop' as const,
                color: c.ink,
                fontSize: fontSize(ctx),
                formatter: t('charts.cycle.target', { target: formatNumber(target, 0) }),
              },
              data: [{ yAxis: target }],
            },
          },
        ],
      };
    },
    [months, target],
  );

  const label = t('charts.cycle.label', { target: formatNumber(target, 0) });
  return (
    <Chart
      label={label}
      build={build}
      height={260}
      empty={months.length === 0 ? t('charts.cycle.empty') : null}
      table={
        <DataTable
          caption={label}
          captionHidden
          columns={[
            { id: 'month', header: t('charts.cycle.month'), cell: (m) => formatMonth(m.month) },
            {
              id: 'days',
              header: t('charts.cycle.average'),
              numeric: true,
              cell: (m) => days(m.averageDaysToApprove),
            },
          ]}
          rows={months}
          rowKey={(m) => m.month}
          empty={t('charts.cycle.empty')}
        />
      }
    />
  );
}
