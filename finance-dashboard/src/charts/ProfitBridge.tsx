import { useCallback } from 'react';
import { DataTable } from '@/components/DataTable';
import type { BridgeKey, BridgeStep } from '@/domain/calc/profit';
import { listText, t } from '@/i18n';
import { formatThousands, withKwd } from '@/i18n/format';
import { Chart } from './Chart';
import {
  baseOption,
  tooltip,
  categoryAxis,
  atStart,
  fromStart,
  fontSize,
  grid,
  money,
  moneyWithUnit,
  valueAxis,
  type ChartContext,
} from './chartParts';

interface Props {
  /** From profitBridge(): budget, each line's effect, then actual. */
  readonly steps: readonly BridgeStep[];
}

const stepName = (key: BridgeKey): string =>
  key === 'budget'
    ? t('charts.bridge.budget')
    : key === 'actual'
      ? t('charts.bridge.actual')
      : t(`profitLines.${key}`);

const isTotal = (s: BridgeStep): boolean => s.key === 'budget' || s.key === 'actual';

/** A signed amount for a line's effect: "+12K", "−30K". */
const signed = (v: number): string => formatThousands(v, 0, true);
const shown = (s: BridgeStep): string => (isTotal(s) ? money(s.value) : signed(s.value));

function effect(s: BridgeStep): string {
  if (isTotal(s)) return t('charts.bridge.netProfit');
  if (s.value > 0) return t('charts.bridge.helps');
  if (s.value < 0) return t('charts.bridge.reduces');
  return t('charts.bridge.none');
}

/** Budget to actual net profit, as a waterfall. */
export function ProfitBridge({ steps }: Props) {
  const build = useCallback(
    (ctx: ChartContext) => {
      const c = ctx.colours;
      const names = steps.map((s) => stepName(s.key));
      return {
        ...baseOption(ctx),
        grid: grid({ top: 28 }),
        tooltip: {
          ...tooltip(ctx),
          trigger: 'item' as const,
          formatter: (p: unknown) => {
            const i = (p as { dataIndex: number }).dataIndex;
            const s = steps[i];
            return s ? `${names[i] ?? ''}: ${listText([withKwd(shown(s)), effect(s)])}` : '';
          },
        },
        xAxis: { ...categoryAxis(ctx, names, { maxWidth: 68 }), ...fromStart(ctx) },
        yAxis: { ...valueAxis(ctx), ...atStart(ctx) },
        series: [
          {
            // An invisible base lifts each floating bar to where the running total is.
            type: 'bar' as const,
            stack: 'bridge',
            // Adds across signs, so a bar that crosses zero still floats in the right place.
            stackStrategy: 'all' as const,
            silent: true,
            itemStyle: { color: 'transparent' },
            data: steps.map((s) => (isTotal(s) ? 0 : Math.min(s.from, s.to))),
          },
          {
            type: 'bar' as const,
            stack: 'bridge',
            stackStrategy: 'all' as const,
            barMaxWidth: 46,
            data: steps.map((s) => ({
              value: isTotal(s) ? s.value : Math.abs(s.value),
              itemStyle: {
                borderRadius: 3,
                color:
                  s.key === 'budget'
                    ? c.grey
                    : s.key === 'actual'
                      ? c.main
                      : s.value < 0
                        ? c.bad
                        : c.good,
              },
            })),
            label: {
              show: true,
              position: 'top' as const,
              color: c.ink,
              fontSize: fontSize(ctx),
              formatter: (p: unknown) => {
                const s = steps[(p as { dataIndex: number }).dataIndex];
                return s ? shown(s) : '';
              },
            },
            labelLayout: { hideOverlap: true },
          },
        ],
      };
    },
    [steps],
  );

  const budget = steps.find((s) => s.key === 'budget');
  const actual = steps.find((s) => s.key === 'actual');
  const label = t('charts.bridge.label', {
    budget: budget ? moneyWithUnit(budget.value) : '',
    actual: actual ? moneyWithUnit(actual.value) : '',
  });
  return (
    <Chart
      label={label}
      build={build}
      height={300}
      empty={steps.length === 0 ? t('charts.bridge.empty') : null}
      table={
        <DataTable
          caption={label}
          captionHidden
          columns={[
            { id: 'step', header: t('charts.bridge.step'), cell: (s) => stepName(s.key) },
            { id: 'amount', header: t('charts.bridge.amount'), numeric: true, cell: shown },
            { id: 'effect', header: t('charts.bridge.effect'), cell: effect },
          ]}
          rows={steps}
          rowKey={(s) => s.key}
          empty={t('charts.bridge.empty')}
        />
      }
    />
  );
}
