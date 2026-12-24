import { useCallback } from 'react';
import { DataTable } from '@/components/DataTable';
import { AGEING_GROUPS, type AgeingAmounts, type AgeingGroup } from '@/domain/types';
import { listText, t } from '@/i18n';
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
  type ChartContext,
} from './chartParts';

interface Props {
  /** Added over the entities shown, from addAgeing(). */
  readonly receivables: AgeingAmounts;
  readonly payables: AgeingAmounts;
  /** True when nothing is open. */
  readonly isEmpty: boolean;
}

/** Receivables and payables by age, light to dark steps of one colour. */
export function AgeingChart({ receivables, payables, isEmpty }: Props) {
  const build = useCallback(
    (ctx: ChartContext) => {
      const c = ctx.colours;
      const rows = [t('charts.ageing.payables'), t('charts.ageing.receivables')];
      return {
        ...baseOption(ctx),
        grid: grid(ctx.rtl ? { top: 8, left: 16 } : { top: 8, right: 16 }),
        tooltip: {
          ...tooltip(ctx),
          trigger: 'item' as const,
          formatter: (p: unknown) => {
            const q = p as { name: string; seriesName: string; value: number };
            return `${listText([q.name, q.seriesName])}: ${moneyWithUnit(q.value)}`;
          },
        },
        xAxis: { ...valueAxis(ctx), ...fromStart(ctx) },
        yAxis: {
          ...sideAxis(ctx, rows, 110),
          inverse: false,
        },
        series: AGEING_GROUPS.map((g, i) => ({
          name: t(`ageingGroups.${g}`),
          type: 'bar' as const,
          stack: 'age',
          barMaxWidth: 44,
          itemStyle: { color: c.ageing[i] ?? c.main, borderColor: c.background, borderWidth: 1 },
          data: [payables[g], receivables[g]],
        })),
      };
    },
    [receivables, payables],
  );

  return (
    <Chart
      label={t('charts.ageing.label')}
      build={build}
      height={200}
      legend={AGEING_GROUPS.map((g, i) => ({
        label: t(`ageingGroups.${g}`),
        colour: (c) => c.ageing[i] ?? c.main,
      }))}
      empty={isEmpty ? t('charts.ageing.empty') : null}
      table={
        <DataTable<AgeingGroup>
          caption={t('charts.ageing.label')}
          captionHidden
          columns={[
            { id: 'age', header: t('charts.ageing.age'), cell: (g) => t(`ageingGroups.${g}`) },
            {
              id: 'ar',
              header: t('charts.ageing.receivables'),
              numeric: true,
              cell: (g) => money(receivables[g]),
            },
            {
              id: 'ap',
              header: t('charts.ageing.payables'),
              numeric: true,
              cell: (g) => money(payables[g]),
            },
          ]}
          rows={AGEING_GROUPS}
          rowKey={(g) => g}
          empty={t('charts.ageing.empty')}
        />
      }
    />
  );
}
