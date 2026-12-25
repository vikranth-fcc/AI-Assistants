// Theme tokens for ECharts. Step 4 registers this with the chart wrapper.
import type { ChartColours } from './buildTheme';
import { fontStack } from './cssVariables';

export interface ChartTheme {
  readonly color: readonly string[];
  readonly backgroundColor: 'transparent';
  readonly textStyle: { readonly color: string; readonly fontFamily: string };
  readonly axisLine: string;
  readonly splitLine: string;
  readonly colours: ChartColours;
}

/** The accent carries actual figures, grey the budget. */
export function chartTheme(colours: ChartColours, font: string): ChartTheme {
  return {
    color: [colours.main, colours.grey, colours.good, colours.bad],
    backgroundColor: 'transparent',
    textStyle: { color: colours.mute, fontFamily: fontStack(font) },
    axisLine: colours.line,
    splitLine: colours.line,
    colours,
  };
}
