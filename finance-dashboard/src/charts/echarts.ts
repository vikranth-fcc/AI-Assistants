// The only file that imports ECharts. It registers just the parts the dashboard uses, and the
// chart wrapper loads it on demand, so ECharts stays out of the first download.
import { BarChart, HeatmapChart, LineChart, PieChart } from 'echarts/charts';
import type {
  BarSeriesOption,
  HeatmapSeriesOption,
  LineSeriesOption,
  PieSeriesOption,
} from 'echarts/charts';
import {
  GridComponent,
  MarkLineComponent,
  MarkPointComponent,
  TooltipComponent,
  VisualMapContinuousComponent,
} from 'echarts/components';
import type {
  GridComponentOption,
  MarkLineComponentOption,
  MarkPointComponentOption,
  TooltipComponentOption,
  VisualMapComponentOption,
} from 'echarts/components';
import { init, use as register, type ComposeOption } from 'echarts/core';
import { LabelLayout } from 'echarts/features';
import { SVGRenderer } from 'echarts/renderers';

register([
  BarChart,
  HeatmapChart,
  LineChart,
  PieChart,
  GridComponent,
  MarkLineComponent,
  MarkPointComponent,
  TooltipComponent,
  // The heatmap needs a visual map. Each cell still sets its own colour.
  VisualMapContinuousComponent,
  LabelLayout,
  SVGRenderer,
]);

export type ChartOption = ComposeOption<
  | BarSeriesOption
  | HeatmapSeriesOption
  | LineSeriesOption
  | PieSeriesOption
  | GridComponentOption
  | MarkLineComponentOption
  | MarkPointComponentOption
  | TooltipComponentOption
  | VisualMapComponentOption
>;

export interface ChartInstance {
  setOption(option: ChartOption, opts: { notMerge: boolean }): void;
  resize(): void;
  on(event: 'click', handler: (p: { dataIndex: number; seriesIndex?: number }) => void): void;
  off(event: 'click'): void;
  dispose(): void;
}

/** SVG keeps text sharp at any zoom and lets browser tests read the labels. */
export function createChart(element: HTMLElement): ChartInstance {
  return init(element, null, { renderer: 'svg' }) as unknown as ChartInstance;
}
