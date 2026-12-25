import { useCallback } from 'react';
import { DataTable, type Column } from '@/components/DataTable';
import { WAITING_GROUPS, type ApprovalHeatRow } from '@/domain/calc/approvals';
import { listText, t } from '@/i18n';
import { contrast, fitContrast, mix, textOn, TEXT_CONTRAST } from '@/theme/contrast';
import type { ChartColours } from '@/theme/buildTheme';
import { Chart } from './Chart';
import {
  baseOption,
  tooltip,
  categoryAxis,
  sideAxis,
  fromStart,
  fontSize,
  grid,
  money,
  moneyWithUnit,
} from './chartParts';
import type { ChartContext } from './chartParts';

interface Props {
  readonly rows: readonly ApprovalHeatRow[];
  /** Number and value of the approvals shown, for the text label. */
  readonly count: number;
  readonly value: number;
  readonly surface?: 'panel' | 'hero';
}

/** Cell colour: pale for small values, the main colour for the largest. */
function cellColours(c: ChartColours, amount: number, largest: number) {
  const fill =
    amount === 0
      ? mix(c.background, c.ink, 0.07)
      : mix(c.background, c.main, 0.3 + (0.7 * amount) / largest);
  const plain = textOn(fill);
  const text =
    contrast(plain, fill) >= TEXT_CONTRAST ? plain : fitContrast(plain, fill, TEXT_CONTRAST);
  return { fill, text };
}

/** Approval value by type and waiting time. */
export function ApprovalHeatmap({ rows, count, value, surface = 'panel' }: Props) {
  const build = useCallback(
    (ctx: ChartContext) => {
      const amounts = rows.flatMap((r) => WAITING_GROUPS.map((g) => r.amounts[g]));
      const largest = Math.max(1, ...amounts);
      const groupLabels = WAITING_GROUPS.map((g) => t(`waitingGroups.${g}`));
      const types = rows.map((r) => t(`approvalTypes.${r.type}`));
      return {
        ...baseOption(ctx),
        grid: grid({ top: 4, right: 4 }),
        tooltip: {
          ...tooltip(ctx),
          formatter: (p: unknown) => {
            const [x, y, amount] = (p as { value: [number, number, number] }).value;
            return `${listText([types[y] ?? '', groupLabels[x] ?? ''])}: ${moneyWithUnit(amount)}`;
          },
        },
        xAxis: {
          ...categoryAxis(ctx, groupLabels, { maxWidth: 70 }),
          ...fromStart(ctx),
          axisLine: { show: false },
        },
        yAxis: sideAxis(ctx, types, 130),
        visualMap: {
          type: 'continuous' as const,
          show: false,
          min: 0,
          max: largest,
          inRange: { color: [cellColours(ctx.colours, 0, largest).fill, ctx.colours.main] },
        },
        series: [
          {
            type: 'heatmap' as const,
            data: rows.flatMap((r, y) =>
              WAITING_GROUPS.map((g, x) => {
                const amount = r.amounts[g];
                const { fill, text } = cellColours(ctx.colours, amount, largest);
                return {
                  value: [x, y, amount],
                  itemStyle: {
                    color: fill,
                    borderColor: ctx.colours.background,
                    borderWidth: 3,
                    borderRadius: 6,
                  },
                  label: {
                    show: amount !== 0,
                    color: text,
                    fontWeight: 700 as const,
                    fontSize: fontSize(ctx),
                    formatter: money(amount),
                  },
                };
              }),
            ),
          },
        ],
      };
    },
    [rows],
  );

  const columns: Column<ApprovalHeatRow>[] = [
    { id: 'type', header: t('charts.heatmap.type'), cell: (r) => t(`approvalTypes.${r.type}`) },
    ...WAITING_GROUPS.map((g) => ({
      id: g,
      header: t(`waitingGroups.${g}`),
      numeric: true,
      cell: (r: ApprovalHeatRow) => money(r.amounts[g]),
    })),
  ];

  return (
    <Chart
      label={t('charts.heatmap.label', { count: String(count), amount: moneyWithUnit(value) })}
      build={build}
      height={Math.max(160, rows.length * 48 + 40)}
      surface={surface}
      empty={rows.length === 0 ? t('charts.heatmap.empty') : null}
      table={
        <DataTable
          caption={t('charts.heatmap.label', {
            count: String(count),
            amount: moneyWithUnit(value),
          })}
          captionHidden
          columns={columns}
          rows={rows}
          rowKey={(r) => r.type}
          empty={t('charts.heatmap.empty')}
        />
      }
    />
  );
}
