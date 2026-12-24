import { useCallback } from 'react';
import { DataTable } from '@/components/DataTable';
import type { HoldReasonTotal } from '@/domain/calc/payables';
import { t } from '@/i18n';
import { Chart } from './Chart';
import {
  baseOption,
  tooltip,
  sideAxis,
  fromStart,
  grid,
  money,
  moneyWithUnit,
  valueAxis,
  valueLabel,
  type ChartContext,
} from './chartParts';

interface Props {
  /** From holdsByReason(): largest value first. */
  readonly reasons: readonly HoldReasonTotal[];
}

/** Hold amounts are small, so they keep one decimal of thousands. */
const amount = (v: number): string => money(v, 1);

/** Value of invoices on hold by reason. */
export function HoldReasonsChart({ reasons }: Props) {
  const build = useCallback(
    (ctx: ChartContext) => {
      const names = reasons.map((r) => t(`holdReasons.${r.reason}`));
      return {
        ...baseOption(ctx),
        grid: grid(ctx.rtl ? { top: 4, left: 70 } : { top: 4, right: 52 }),
        tooltip: {
          ...tooltip(ctx),
          valueFormatter: (v: unknown) => moneyWithUnit(Number(v), 1),
        },
        xAxis: { ...valueAxis(ctx), ...fromStart(ctx) },
        yAxis: sideAxis(ctx, names, 140),
        series: [
          {
            type: 'bar' as const,
            barMaxWidth: 24,
            itemStyle: {
              color: ctx.colours.main,
              borderRadius: ctx.rtl ? [4, 0, 0, 4] : [0, 4, 4, 0],
            },
            label: {
              show: true,
              position: ctx.rtl ? ('left' as const) : ('right' as const),
              ...valueLabel(ctx),
              formatter: (p: unknown) => amount((p as { value: number }).value),
            },
            data: reasons.map((r) => r.amount),
          },
        ],
      };
    },
    [reasons],
  );

  return (
    <Chart
      label={t('charts.holds.label')}
      build={build}
      height={Math.max(160, reasons.length * 44 + 24)}
      empty={reasons.length === 0 ? t('charts.holds.empty') : null}
      table={
        <DataTable
          caption={t('charts.holds.label')}
          captionHidden
          columns={[
            {
              id: 'reason',
              header: t('charts.holds.reason'),
              cell: (r) => t(`holdReasons.${r.reason}`),
            },
            {
              id: 'count',
              header: t('charts.holds.count'),
              numeric: true,
              cell: (r) => String(r.count),
            },
            {
              id: 'amount',
              header: t('charts.holds.amount'),
              numeric: true,
              cell: (r) => amount(r.amount),
            },
          ]}
          rows={reasons}
          rowKey={(r) => r.reason}
          empty={t('charts.holds.empty')}
        />
      }
    />
  );
}
