import { Button } from '@fluentui/react-components';
import { useCallback } from 'react';
import { DataTable } from '@/components/DataTable';
import type { EntityCode, EntityFilter } from '@/domain/types';
import { dataText, t } from '@/i18n';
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

export interface EntityProfit {
  readonly entity: EntityCode;
  readonly name: string;
  readonly actual: number;
  readonly budget: number;
}

interface Props {
  readonly rows: readonly EntityProfit[];
  /** The entity the screen shows now. Other bars are faded. */
  readonly selected: EntityFilter;
  readonly onSelect: (entity: EntityCode) => void;
}

/** Net profit by entity against budget. Selecting a bar filters the screen by that entity. */
export function EntityProfitChart({ rows, selected, onSelect }: Props) {
  const build = useCallback(
    (ctx: ChartContext) => {
      const c = ctx.colours;
      const faded = (e: EntityCode) => (selected === 'all' || selected === e ? 1 : 0.35);
      return {
        ...baseOption(ctx),
        grid: grid({ top: 28 }),
        tooltip: {
          ...tooltip(ctx),
          trigger: 'axis' as const,
          axisPointer: { type: 'shadow' as const },
          valueFormatter: (v: unknown) => moneyWithUnit(Number(v)),
        },
        xAxis: {
          ...categoryAxis(
            ctx,
            rows.map((r) => dataText(r.name)),
            { maxWidth: 90 },
          ),
          ...fromStart(ctx),
        },
        yAxis: { ...valueAxis(ctx), ...atStart(ctx) },
        series: [
          {
            name: t('charts.entity.budget'),
            type: 'bar' as const,
            barMaxWidth: 24,
            cursor: 'pointer',
            data: rows.map((r) => ({
              value: r.budget,
              itemStyle: { color: c.grey, borderRadius: [4, 4, 0, 0], opacity: faded(r.entity) },
            })),
          },
          {
            name: t('charts.entity.actual'),
            type: 'bar' as const,
            barMaxWidth: 24,
            barGap: '8%',
            cursor: 'pointer',
            data: rows.map((r) => ({
              value: r.actual,
              itemStyle: { color: c.main, borderRadius: [4, 4, 0, 0], opacity: faded(r.entity) },
            })),
            label: {
              show: true,
              position: 'top' as const,
              color: c.ink,
              fontSize: fontSize(ctx),
              formatter: (p: unknown) => money((p as { value: number }).value),
            },
            labelLayout: { hideOverlap: true },
          },
        ],
      };
    },
    [rows, selected],
  );

  const select = useCallback(
    (i: number) => {
      const row = rows[i];
      if (row) onSelect(row.entity);
    },
    [rows, onSelect],
  );

  return (
    <Chart
      label={t('charts.entity.label')}
      build={build}
      height={280}
      onSelect={select}
      legend={[
        { label: t('charts.entity.budget'), colour: (c) => c.grey },
        { label: t('charts.entity.actual'), colour: (c) => c.main },
      ]}
      empty={rows.length === 0 ? t('charts.entity.empty') : null}
      table={
        <DataTable
          caption={t('charts.entity.label')}
          captionHidden
          columns={[
            { id: 'entity', header: t('charts.entity.entity'), cell: (r) => dataText(r.name) },
            {
              id: 'actual',
              header: t('charts.entity.actual'),
              numeric: true,
              cell: (r) => money(r.actual),
            },
            {
              id: 'budget',
              header: t('charts.entity.budget'),
              numeric: true,
              cell: (r) => money(r.budget),
            },
            {
              id: 'select',
              header: t('charts.entity.filter'),
              cell: (r) =>
                selected === r.entity ? (
                  t('charts.entity.showing')
                ) : (
                  <Button
                    className="fd-touch"
                    size="small"
                    onClick={() => {
                      onSelect(r.entity);
                    }}
                  >
                    {t('charts.entity.show', { entity: r.name })}
                  </Button>
                ),
            },
          ]}
          rows={rows}
          rowKey={(r) => r.entity}
          empty={t('charts.entity.empty')}
        />
      }
    />
  );
}
