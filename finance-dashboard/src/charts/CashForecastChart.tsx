import { useCallback } from 'react';
import { DataTable } from '@/components/DataTable';
import type { ForecastWeek } from '@/domain/calc/cash';
import { t } from '@/i18n';
import { formatDate } from '@/i18n/format';
import { Chart } from './Chart';
import {
  baseOption,
  tooltip,
  categoryAxis,
  fontSize,
  grid,
  money,
  moneyWithUnit,
  valueAxis,
  type ChartContext,
} from './chartParts';

interface Props {
  readonly weeks: readonly ForecastWeek[];
  readonly minimum: number;
  /** From lowestPoint(). */
  readonly lowest: ForecastWeek | null;
  readonly surface?: 'panel' | 'hero';
}

/** Forecast cash balance by week, with the minimum line and the lowest point. */
export function CashForecastChart({ weeks, minimum, lowest, surface = 'panel' }: Props) {
  const build = useCallback(
    (ctx: ChartContext) => {
      const c = ctx.colours;
      const lowIndex = lowest === null ? -1 : weeks.indexOf(lowest);
      return {
        ...baseOption(ctx),
        grid: grid({ top: 34, right: 16 }),
        tooltip: {
          ...tooltip(ctx),
          trigger: 'axis' as const,
          valueFormatter: (v: unknown) => moneyWithUnit(Number(v)),
        },
        xAxis: {
          ...categoryAxis(
            ctx,
            weeks.map((w) => formatDate(w.weekStart)),
          ),
          boundaryGap: false,
        },
        yAxis: { ...valueAxis(ctx), min: 0 },
        series: [
          {
            name: t('charts.cash.balance'),
            type: 'line' as const,
            data: weeks.map((w) => ({
              value: w.balance,
              // Weeks below the minimum are marked in the bad colour; the table says it in words.
              itemStyle: { color: w.balance < minimum ? c.bad : c.main },
            })),
            symbolSize: 9,
            lineStyle: { width: 3, color: c.main },
            itemStyle: { color: c.main, borderColor: c.background, borderWidth: 2 },
            areaStyle: { color: c.main, opacity: 0.16 },
            markLine: {
              silent: true,
              symbol: 'none',
              lineStyle: { color: c.mute, type: 'dashed' as const, width: 1.5 },
              label: {
                // Under the line at its start, clear of the forecast points and the lowest-point label.
                position: 'insideStartBottom' as const,
                color: c.ink,
                fontSize: fontSize(ctx),
                formatter: t('charts.cash.minimum', { amount: money(minimum) }),
              },
              data: [{ yAxis: minimum }],
            },
            ...(lowest === null || lowIndex < 0
              ? {}
              : {
                  markPoint: {
                    symbol: 'circle',
                    symbolSize: 1,
                    silent: true,
                    label: {
                      color: c.ink,
                      fontWeight: 700 as const,
                      fontSize: fontSize(ctx) + 1,
                      position: 'bottom' as const,
                      distance: 12,
                      formatter: t('charts.cash.lowest', { amount: money(lowest.balance) }),
                    },
                    data: [{ name: 'lowest', coord: [lowIndex, lowest.balance] }],
                  },
                }),
          },
        ],
      };
    },
    [weeks, minimum, lowest],
  );

  const label =
    lowest === null
      ? t('charts.cash.empty')
      : t('charts.cash.label', {
          minimum: moneyWithUnit(minimum),
          lowest: moneyWithUnit(lowest.balance),
          date: formatDate(lowest.weekStart),
        });
  return (
    <Chart
      label={label}
      build={build}
      height={320}
      surface={surface}
      empty={weeks.length === 0 ? t('charts.cash.empty') : null}
      table={
        <DataTable
          caption={label}
          captionHidden
          columns={[
            { id: 'week', header: t('charts.cash.week'), cell: (w) => formatDate(w.weekStart) },
            {
              id: 'balance',
              header: t('charts.cash.balance'),
              numeric: true,
              cell: (w) => money(w.balance),
            },
            {
              id: 'status',
              header: t('charts.cash.status'),
              cell: (w) =>
                w.balance < minimum ? t('charts.cash.below') : t('charts.cash.notBelow'),
            },
          ]}
          rows={weeks}
          rowKey={(w) => w.weekStart}
          empty={t('charts.cash.empty')}
        />
      }
    />
  );
}
