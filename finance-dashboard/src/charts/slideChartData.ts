// A chart on a slide, as data. The preview draws it with ECharts and the PowerPoint file gets a
// native, editable chart, both from this one description.
import type { ChartColours } from '@/theme/buildTheme';

export type SlideColour = 'main' | 'dark' | 'grey' | 'good' | 'bad' | 'none';

export interface SlideSeries {
  readonly name: string;
  /** Full KWD, not thousands. Charts scale it for display only. */
  readonly values: readonly number[];
  /** `none` draws nothing: it only lifts the bars stacked on it. */
  readonly colour: SlideColour;
}

export interface SlideTable {
  readonly columns: readonly { readonly header: string; readonly numeric: boolean }[];
  readonly rows: readonly (readonly string[])[];
}

export interface SlideChartData {
  readonly kind: 'line' | 'columns' | 'stacked';
  readonly labels: readonly string[];
  readonly series: readonly SlideSeries[];
  /** The figures in words and numbers, for the "Show table" option. */
  readonly table: SlideTable;
}

/** Null for a series that draws nothing. */
export function slideColour(colour: SlideColour, c: ChartColours): string | null {
  switch (colour) {
    case 'main':
      return c.main;
    case 'dark':
      return c.ageing.at(-1) ?? c.main;
    case 'grey':
      return c.grey;
    case 'good':
      return c.good;
    case 'bad':
      return c.bad;
    case 'none':
      return null;
  }
}
