// Shared pieces of chart options. Colours always come from the theme's chart tokens.
import type { ChartColours } from '@/theme/buildTheme';
import { formatThousands, withKwd } from '@/i18n/format';
import type { ChartOption } from './echarts';
import { wrapWords } from './rtlText';

/** What a chart needs to build its options. */
export interface ChartContext {
  readonly colours: ChartColours;
  /** CSS font stack of the brand font. */
  readonly font: string;
  /** False when the device asks for reduced motion. */
  readonly motion: boolean;
  /** True when the chart is narrower than 480 px, as on a phone. */
  readonly narrow: boolean;
  /** Width of the chart in pixels, rounded. 0 before it is measured. */
  readonly width: number;
  /** True in Arabic. Charts read from the right, but time still runs from left to right. */
  readonly rtl: boolean;
}

/** Charts that show money show it in KWD thousands, the same in the chart and its table. */
export const money = (value: number, decimals = 0): string => formatThousands(value, decimals);
export const moneyWithUnit = (value: number, decimals = 0): string =>
  withKwd(formatThousands(value, decimals));

export const fontSize = (ctx: ChartContext): number => (ctx.narrow ? 11 : 13);

/** Options every chart shares: text, tooltip and the draw-in motion. */
export function baseOption(ctx: ChartContext): ChartOption {
  return {
    animation: ctx.motion,
    animationDuration: 900,
    animationDurationUpdate: 500,
    animationEasing: 'cubicOut',
    textStyle: { fontFamily: ctx.font, color: ctx.colours.ink },
    tooltip: tooltip(ctx),
  };
}

/** Tooltip style. Plain text, never HTML: names come from D365 and are data, not markup. */
export const tooltip = (ctx: ChartContext) => ({
  renderMode: 'richText' as const,
  confine: true,
  backgroundColor: ctx.colours.background,
  borderColor: ctx.colours.line,
  textStyle: { color: ctx.colours.ink, fontSize: 14, fontFamily: ctx.font },
});

/** A grid that keeps axis labels inside the chart area. */
export const grid = (
  edges: { top?: number; right?: number; bottom?: number; left?: number } = {},
) => ({
  top: edges.top ?? 16,
  right: edges.right ?? 12,
  bottom: edges.bottom ?? 4,
  left: edges.left ?? 4,
  outerBoundsMode: 'same' as const,
  outerBoundsContain: 'axisLabel' as const,
});

/** Space a value axis and the grid edges take from the width, roughly. */
const AXIS_ALLOWANCE = 70;
/** Average width of a character, as a share of the font size. */
const CHAR_WIDTH = 0.6;

/**
 * A category axis. With `wrap`, every label is shown: wrapped when its longest word fits the
 * space each category has, tilted when it does not. Without it, labels that would overlap are
 * left out, which suits dates and months.
 */
export function categoryAxis(
  ctx: ChartContext,
  labels: readonly string[],
  wrap: false | { readonly maxWidth: number } = false,
) {
  const size = fontSize(ctx);
  const common = {
    color: ctx.colours.mute,
    fontSize: size,
    // Keeps the first label clear of the value axis's zero.
    margin: 12,
  };
  let axisLabel;
  let shown = labels;
  if (wrap === false || labels.length === 0) {
    axisLabel = { ...common, hideOverlap: true };
  } else {
    const slot = ctx.width > 0 ? (ctx.width - AXIS_ALLOWANCE) / labels.length - 6 : wrap.maxWidth;
    const width = Math.min(wrap.maxWidth, slot);
    const longestWord = Math.max(
      ...labels.flatMap((l) => l.split(' ').map((w) => w.length * size * CHAR_WIDTH)),
    );
    const fits = longestWord <= width;
    if (ctx.rtl && fits) shown = labels.map((l) => wrapWords(l, width / (size * CHAR_WIDTH)));
    axisLabel = fits
      ? {
          ...common,
          interval: 0,
          rotate: 0,
          width,
          overflow: ctx.rtl ? ('none' as const) : ('break' as const),
        }
      : // Both forms set the same keys, so an update in place leaves nothing behind.
        { ...common, interval: 0, rotate: 35, width: 0, overflow: 'none' as const };
  }
  return {
    type: 'category' as const,
    data: [...shown],
    axisLine: { lineStyle: { color: ctx.colours.line } },
    axisTick: { show: false },
    axisLabel,
  };
}

/** Category labels down the side of a chart, wrapped to a width that suits the chart's size. */
export function sideAxis(ctx: ChartContext, labels: readonly string[], maxWidth: number) {
  const size = fontSize(ctx);
  const width = ctx.narrow ? Math.round(maxWidth * 0.65) : maxWidth;
  return {
    type: 'category' as const,
    data: ctx.rtl ? labels.map((l) => wrapWords(l, width / (size * CHAR_WIDTH))) : [...labels],
    inverse: true,
    position: ctx.rtl ? ('right' as const) : ('left' as const),
    axisLine: { show: false },
    axisTick: { show: false },
    axisLabel: {
      color: ctx.colours.ink,
      fontSize: size,
      interval: 0,
      width,
      overflow: ctx.rtl ? ('none' as const) : ('break' as const),
    },
  };
}

/** Turns a sideways axis to run from the right in Arabic. Never used for time. */
export const fromStart = (ctx: ChartContext) => ({ inverse: ctx.rtl });
/** Puts a value axis on the side where the categories start. Never used beside time. */
export const atStart = (ctx: ChartContext) => ({
  position: ctx.rtl ? ('right' as const) : ('left' as const),
});

export function valueAxis(ctx: ChartContext, format: (v: number) => string = money) {
  return {
    type: 'value' as const,
    axisLine: { show: false },
    axisTick: { show: false },
    splitLine: { lineStyle: { color: ctx.colours.line } },
    axisLabel: {
      color: ctx.colours.mute,
      fontSize: fontSize(ctx),
      hideOverlap: true,
      formatter: (v: number) => format(v),
    },
  };
}

/** Label style for figures printed on a chart. */
export const valueLabel = (ctx: ChartContext) => ({
  color: ctx.colours.ink,
  fontSize: fontSize(ctx),
  fontWeight: 700 as const,
});
