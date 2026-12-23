import { useCallback } from 'react';
import { DataTable } from '@/components/DataTable';
import { t } from '@/i18n';
import { formatPercent } from '@/i18n/format';
import { mix } from '@/theme/contrast';
import { Chart } from './Chart';
import { baseOption, type ChartContext } from './chartParts';

interface Props {
  readonly done: number;
  readonly open: number;
  readonly total: number;
  /** Whole close percentage, from closePercentage(). Null without tasks. */
  readonly percent: number | null;
  readonly surface?: 'panel' | 'hero';
}

/** Share of period close tasks that are done. */
export function CloseRing({ done, open, total, percent: whole, surface = 'panel' }: Props) {
  const percent = whole === null ? '' : formatPercent(whole / 100, { decimals: 0 });
  const build = useCallback(
    (ctx: ChartContext) => ({
      ...baseOption(ctx),
      tooltip: { show: false },
      series: [
        {
          type: 'pie' as const,
          radius: ['72%', '94%'],
          silent: true,
          label: {
            show: true,
            position: 'center' as const,
            formatter: percent,
            fontSize: ctx.narrow ? 28 : 34,
            fontWeight: 700 as const,
            color: ctx.colours.ink,
          },
          labelLine: { show: false },
          data: [
            { value: done, itemStyle: { color: ctx.colours.main, borderRadius: 4 } },
            {
              value: open,
              itemStyle: { color: mix(ctx.colours.background, ctx.colours.ink, 0.18) },
            },
          ],
        },
      ],
    }),
    [done, open, percent],
  );
  const label = t('charts.ring.label', { done: String(done), total: String(total), percent });
  const rows = [
    { id: 'done', status: t('charts.ring.done'), count: done },
    { id: 'open', status: t('charts.ring.open'), count: open },
  ];
  return (
    <Chart
      label={label}
      build={build}
      height={170}
      surface={surface}
      empty={total === 0 ? t('charts.ring.empty') : null}
      table={
        <DataTable
          caption={label}
          captionHidden
          columns={[
            { id: 'status', header: t('charts.ring.status'), cell: (r) => r.status },
            {
              id: 'count',
              header: t('charts.ring.count'),
              numeric: true,
              cell: (r) => String(r.count),
            },
          ]}
          rows={rows}
          rowKey={(r) => r.id}
          empty={t('charts.ring.empty')}
        />
      }
    />
  );
}
