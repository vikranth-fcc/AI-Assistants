import { useCallback } from 'react';
import { DataTable } from '@/components/DataTable';
import type { Month } from '@/domain/types';
import { t } from '@/i18n';
import { formatMonth } from '@/i18n/format';
import { Chart } from './Chart';
import { baseOption, type ChartContext } from './chartParts';

export interface TrendPoint {
  readonly month: Month;
  readonly value: number;
}

interface Props {
  /** What the line shows, such as "Revenue by month". */
  readonly label: string;
  readonly points: readonly TrendPoint[];
  /** Formats a value for the table, such as formatMoney. */
  readonly format: (value: number) => string;
  /** Header of the value column. */
  readonly valueHeader: string;
}

/** A small trend line for a key figure. No axes; the table gives the figures. */
export function TrendLine({ label, points, format, valueHeader }: Props) {
  const build = useCallback(
    (ctx: ChartContext) => ({
      ...baseOption(ctx),
      tooltip: { show: false },
      grid: { top: 4, right: 4, bottom: 4, left: 4 },
      xAxis: {
        type: 'category' as const,
        show: false,
        boundaryGap: false,
        data: points.map((p) => p.month),
      },
      yAxis: { type: 'value' as const, show: false, scale: true },
      series: [
        {
          type: 'line' as const,
          silent: true,
          symbol: 'none',
          lineStyle: { width: 2, color: ctx.colours.main },
          data: points.map((p) => p.value),
        },
      ],
    }),
    [points],
  );

  return (
    <Chart
      label={label}
      build={build}
      height={40}
      small
      empty={points.length === 0 ? t('charts.trend.empty') : null}
      table={
        <DataTable
          caption={label}
          captionHidden
          columns={[
            { id: 'month', header: t('charts.trend.month'), cell: (p) => formatMonth(p.month) },
            { id: 'value', header: valueHeader, numeric: true, cell: (p) => format(p.value) },
          ]}
          rows={points}
          rowKey={(p) => p.month}
          empty={t('charts.trend.empty')}
        />
      }
    />
  );
}
