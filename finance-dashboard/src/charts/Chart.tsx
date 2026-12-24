import { Button } from '@fluentui/react-components';
import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import { useAppearance } from '@/features/appearance/appearanceContext';
import { t } from '@/i18n';
import { directionOf } from '@/i18n/language';
import type { ChartColours } from '@/theme/buildTheme';
import { fontStack } from '@/theme/cssVariables';
import { REDUCED_MOTION_QUERY, useMediaQuery } from '@/theme/media';
import { withRtlText } from './rtlText';
import type { ChartContext } from './chartParts';
import type { ChartInstance, ChartOption } from './echarts';
import './Chart.css';

/** Below this width a chart uses smaller text and wraps its labels. */
const NARROW_WIDTH = 480;

export interface LegendItem {
  readonly label: string;
  readonly colour: (c: ChartColours) => string;
}

interface ChartProps {
  /** What the chart shows, in words. Screen readers read it in place of the drawing. */
  readonly label: string;
  /** Builds the ECharts options from finished figures. Keep it stable while the figures are the same. */
  readonly build: (ctx: ChartContext) => ChartOption;
  /** The same figures as a table, for "Show table". */
  readonly table: ReactNode;
  /** When set, the chart has no data and this message is shown instead. */
  readonly empty?: string | null;
  readonly legend?: readonly LegendItem[];
  /** The headline area has its own tint, so its charts use their own colours. */
  readonly surface?: 'panel' | 'hero' | 'slide';
  readonly height: number;
  /** Fills its container, without the key and the table button. The container offers the table. */
  readonly fill?: boolean;
  /** A small chart, such as a trend line in a key figure. */
  readonly small?: boolean;
  /** Called with the bar or point the user selected. */
  readonly onSelect?: (dataIndex: number) => void;
}

/**
 * The one ECharts wrapper. It loads ECharts on demand, follows theme changes and the chart's
 * size, turns motion off when the device asks, and gives every chart a text label and a table.
 */
export function Chart({
  label,
  build,
  table,
  empty = null,
  legend = [],
  surface = 'panel',
  height,
  fill = false,
  small = false,
  onSelect,
}: ChartProps) {
  const { theme, language } = useAppearance();
  const rtl = directionOf(language) === 'rtl';
  const reducedMotion = useMediaQuery(REDUCED_MOTION_QUERY);
  const [showTable, setShowTable] = useState(false);
  const [width, setWidth] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const tableId = useId();
  const colours =
    surface === 'panel' ? theme.chart : surface === 'hero' ? theme.hero.chart : theme.slide.chart;

  useEffect(() => {
    const el = box.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(([entry]) => {
      // Rounded, so the options are not rebuilt for every pixel.
      if (entry) setWidth(Math.round(entry.contentRect.width / 10) * 10);
    });
    observer.observe(el);
    return () => {
      observer.disconnect();
    };
  }, []);

  const ctx = useMemo<ChartContext>(
    () => ({
      colours,
      font: fontStack(theme.font),
      motion: !reducedMotion,
      narrow: width > 0 && width < NARROW_WIDTH,
      width,
      rtl,
    }),
    [colours, theme.font, reducedMotion, width, rtl],
  );

  const option = useMemo(() => (rtl ? withRtlText(build(ctx)) : build(ctx)), [build, ctx, rtl]);

  const hasData = empty === null;

  return (
    <div ref={box} className="fd-chart" data-small={small} data-surface={surface} data-fill={fill}>
      {!fill && (legend.length > 0 || hasData) && (
        <div className="fd-chart__bar">
          {legend.length > 0 && hasData && (
            <ul className="fd-chart__legend" aria-label={t('charts.legend')}>
              {legend.map((item) => (
                <li key={item.label}>
                  <span
                    className="fd-chart__key"
                    aria-hidden="true"
                    style={{ background: item.colour(colours) }}
                  />
                  {item.label}
                </li>
              ))}
            </ul>
          )}
          {hasData && (
            <Button
              className="fd-chart__toggle fd-touch"
              appearance="transparent"
              size="small"
              aria-controls={tableId}
              aria-expanded={showTable}
              onClick={() => {
                setShowTable((s) => !s);
              }}
            >
              {showTable ? t('charts.showChart') : t('charts.showTable')}
            </Button>
          )}
        </div>
      )}
      {hasData ? (
        <ChartCanvas
          // A new language starts a new drawing: its text and sides are different.
          key={language}
          label={label}
          option={option}
          figures={build}
          // Without ResizeObserver (as in tests) the size is never measured, so draw anyway.
          measured={width > 0 || typeof ResizeObserver === 'undefined'}
          height={fill ? '100%' : height}
          hidden={showTable}
          onSelect={onSelect}
        />
      ) : (
        <p className="fd-sub fd-chart__empty" style={{ minBlockSize: Math.min(height, 120) }}>
          {empty}
        </p>
      )}
      {!fill && hasData && (
        <div id={tableId} className="fd-chart__table" hidden={!showTable}>
          {showTable && table}
        </div>
      )}
    </div>
  );
}

interface CanvasProps {
  readonly label: string;
  readonly option: ChartOption;
  /** Changes when the figures change. */
  readonly figures: unknown;
  /** False until the chart's width is known, so the first draw is not redone at once. */
  readonly measured: boolean;
  readonly height: number | '100%';
  readonly hidden: boolean;
  readonly onSelect: ((dataIndex: number) => void) | undefined;
}

function ChartCanvas({ label, option, figures, measured, height, hidden, onSelect }: CanvasProps) {
  const el = useRef<HTMLDivElement>(null);
  const drawn = useRef<unknown>(null);
  const chart = useRef<ChartInstance | null>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    // Text is measured when drawn, so wait for the brand font before the first draw.
    const fonts = 'fonts' in document ? document.fonts.ready : Promise.resolve();
    Promise.all([import('./echarts'), fonts])
      .then(([{ createChart }]) => {
        if (cancelled || !el.current) return;
        chart.current = createChart(el.current);
        setReady(true);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
      chart.current?.dispose();
      chart.current = null;
    };
  }, []);

  // New figures redraw the chart, so it draws in. Colour or size changes update it in place,
  // so a draw-in that is still running is not cut short.
  useEffect(() => {
    const c = chart.current;
    if (!ready || !c || !measured) return;
    const newFigures = drawn.current !== figures;
    drawn.current = figures;
    c.setOption(option, { notMerge: newFigures });
  }, [ready, option, figures, measured]);

  useEffect(() => {
    const target = el.current;
    if (!ready || !target || typeof ResizeObserver === 'undefined') return;
    // An observer reports the size once when it starts. Resizing stops a running draw-in, so
    // resize only when the size has really changed.
    let last = `${String(target.clientWidth)}x${String(target.clientHeight)}`;
    const observer = new ResizeObserver(() => {
      const size = `${String(target.clientWidth)}x${String(target.clientHeight)}`;
      if (size === last) return;
      last = size;
      chart.current?.resize();
    });
    observer.observe(target);
    return () => {
      observer.disconnect();
    };
  }, [ready]);

  useEffect(() => {
    const c = chart.current;
    if (!ready || !c || !onSelect) return;
    c.on('click', (p) => {
      onSelect(p.dataIndex);
    });
    return () => {
      // The chart may already be gone when the canvas closes.
      if (chart.current === c) c.off('click');
    };
  }, [ready, onSelect]);

  if (failed) return <p className="fd-sub fd-chart__empty">{t('charts.failed')}</p>;
  return (
    <div
      ref={el}
      className="fd-chart__canvas"
      // Positions in a chart are absolute. Arabic text carries its own direction: see rtlText.ts.
      dir="ltr"
      role="img"
      aria-label={label}
      hidden={hidden}
      data-ready={ready}
      style={{ blockSize: height }}
    />
  );
}
