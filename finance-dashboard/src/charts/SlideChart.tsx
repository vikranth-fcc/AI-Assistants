import { useCallback } from 'react';
import { BODY, POINTS_PER_INCH, SIZES } from '@/features/deck/layout';
import { SLIDE_FONT } from '@/theme/brands';
import { fontStack } from '@/theme/cssVariables';
import { Chart } from './Chart';
import { money, type ChartContext } from './chartParts';
import { wrapWords } from './rtlText';
import { slideColour, type SlideChartData } from './slideChartData';

interface Props {
  readonly label: string;
  readonly chart: SlideChartData;
}

/** A slide's chart in the preview, drawn to look like the native chart in the file. */
export function SlideChart({ label, chart }: Props) {
  const build = useCallback(
    (ctx: ChartContext) => {
      const c = ctx.colours;
      // The same text size as in the file, scaled to the size of the preview.
      const size = Math.max(6, (SIZES.chart / POINTS_PER_INCH) * (ctx.width / BODY.w));
      const line = chart.kind === 'line';
      // Time runs from left to right, everything else from the start side.
      const mirrored = ctx.rtl && !line;
      const slot = ((ctx.width * 0.92) / Math.max(1, chart.labels.length)) * 0.95;
      const text = { color: c.mute, fontSize: size };
      return {
        animation: ctx.motion,
        animationDuration: 600,
        textStyle: { fontFamily: fontStack(SLIDE_FONT) },
        grid: {
          top: size * 1.6,
          right: size,
          bottom: 2,
          left: 2,
          outerBoundsMode: 'same' as const,
          outerBoundsContain: 'axisLabel' as const,
        },
        xAxis: {
          type: 'category' as const,
          data: ctx.rtl
            ? chart.labels.map((l) => wrapWords(l, slot / (size * 0.5)))
            : [...chart.labels],
          inverse: mirrored,
          axisTick: { show: false },
          axisLine: { onZero: false, lineStyle: { color: c.line } },
          axisLabel: {
            ...text,
            interval: 0,
            width: slot,
            overflow: ctx.rtl ? ('none' as const) : ('break' as const),
          },
        },
        yAxis: {
          type: 'value' as const,
          position: mirrored ? ('right' as const) : ('left' as const),
          axisLine: { show: false },
          splitLine: { lineStyle: { color: c.line } },
          axisLabel: { ...text, formatter: (v: number) => money(v) },
        },
        series: chart.series.map((s) => {
          const color = slideColour(s.colour, c) ?? 'transparent';
          return line
            ? {
                type: 'line' as const,
                name: s.name,
                data: [...s.values],
                symbol: 'circle',
                symbolSize: size * 0.55,
                lineStyle: { color, width: size * 0.25 },
                itemStyle: { color },
              }
            : {
                type: 'bar' as const,
                name: s.name,
                data: [...s.values],
                itemStyle: { color },
                barCategoryGap: '44%',
                barGap: '0%',
                ...(chart.kind === 'stacked' ? { stack: 'all' } : {}),
                label: {
                  show: chart.kind === 'columns',
                  position: 'top' as const,
                  color: c.ink,
                  fontSize: size,
                  formatter: (p: unknown) => money((p as { value: number }).value),
                },
              };
        }),
      };
    },
    [chart],
  );
  return <Chart label={label} build={build} table={null} surface="slide" height={0} fill />;
}
