import type { CSSProperties } from 'react';
import { SlideChart } from '@/charts/SlideChart';
import { slideColour, type SlideTable } from '@/charts/slideChartData';
import { t } from '@/i18n';
import { SLIDE_FONT } from '@/theme/brands';
import type { SlideColours } from '@/theme/buildTheme';
import { fontStack } from '@/theme/cssVariables';
import {
  BODY,
  bulletSize,
  CELL_END,
  cellStart,
  COVER_FOOTER,
  COVER_LINES,
  COVER_LOGO,
  COVER_TITLE,
  coverTitleSize,
  figureBox,
  FOOTER,
  LINE_HEIGHT,
  NUMBER,
  POINT_GAP,
  POINTS_PER_INCH,
  SIZES,
  SLIDE_WIDTH,
  TABLE_ROW,
  tableColumns,
  tableNote,
  TITLE,
  titleSize,
  type Box,
} from './layout';
import type { Slide } from './slides';

interface Props {
  readonly slide: Slide;
  readonly number: number;
  readonly colours: SlideColours;
  readonly logo: string | undefined;
  /** Show a chart's figures as a table. */
  readonly asTable: boolean;
}

/** Inches on the slide as a share of the preview's width. */
const inches = (n: number): string => `${String((n / SLIDE_WIDTH) * 100)}cqi`;
const points = (n: number): string => inches(n / POINTS_PER_INCH);

const place = (b: Box): CSSProperties => ({
  insetInlineStart: inches(b.x),
  insetBlockStart: inches(b.y),
  inlineSize: inches(b.w),
  blockSize: inches(b.h),
});

/** One slide, drawn from the same content and measurements as the PowerPoint file. */
export function SlidePreview({ slide, number, colours, logo, asTable }: Props) {
  const c = colours.chart;
  const cover = slide.body.kind === 'cover';
  const style = {
    '--fd-slide-page': cover ? colours.brand : c.background,
    '--fd-slide-ink': cover ? colours.onBrand : c.ink,
    '--fd-slide-mute': cover ? colours.onBrand : c.mute,
    '--fd-slide-title': cover ? colours.onBrand : colours.title,
    '--fd-slide-line': c.line,
    fontFamily: fontStack(SLIDE_FONT),
    lineHeight: LINE_HEIGHT,
  } as CSSProperties;
  return (
    <div className="fd-slide" style={style}>
      <h4
        className="fd-slide__title"
        data-cover={cover}
        style={{
          ...place(cover ? COVER_TITLE : TITLE),
          fontSize: points(cover ? coverTitleSize(slide.title) : titleSize(slide.title)),
        }}
      >
        {slide.title}
      </h4>
      {cover && logo !== undefined && (
        <img className="fd-slide__logo" src={logo} alt="" style={place(COVER_LOGO)} />
      )}
      <Body slide={slide} colours={colours} asTable={asTable} />
      <p
        className="fd-slide__footer"
        style={{
          ...place(cover ? COVER_FOOTER : FOOTER),
          fontSize: points(cover ? SIZES.coverFooter : SIZES.footer),
        }}
      >
        {slide.footer}
      </p>
      {!cover && (
        <p
          className="fd-slide__footer fd-slide__number"
          style={{ ...place(NUMBER), fontSize: points(SIZES.footer) }}
        >
          {number}
        </p>
      )}
    </div>
  );
}

function Body({ slide, colours, asTable }: Pick<Props, 'slide' | 'colours' | 'asTable'>) {
  const { body } = slide;
  switch (body.kind) {
    case 'cover':
      return (
        <div
          className="fd-slide__body"
          style={{ ...place(COVER_LINES), fontSize: points(SIZES.coverLine) }}
        >
          {body.lines.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
      );
    case 'points':
      return (
        <ul
          className="fd-slide__body fd-slide__points"
          style={{
            ...place(BODY),
            fontSize: points(bulletSize(body.points)),
            paddingInlineStart: points(18),
          }}
        >
          {body.points.map((p, i) => (
            <li key={i} style={{ marginBlockEnd: points(POINT_GAP) }}>
              {p}
            </li>
          ))}
        </ul>
      );
    case 'figures':
      return body.figures.map((f, i) => (
        <div key={f.label} className="fd-slide__body" style={place(figureBox(i))}>
          <p className="fd-slide__mute" style={{ fontSize: points(SIZES.figureLabel) }}>
            {f.label}
          </p>
          <p className="fd-slide__figure" style={{ fontSize: points(SIZES.figureValue) }}>
            {f.value}
          </p>
          <p className="fd-slide__mute" style={{ fontSize: points(SIZES.figureDetail) }}>
            {f.detail}
          </p>
        </div>
      ));
    case 'table':
      return (
        <>
          <Table table={body.table} rowHeight={TABLE_ROW} caption={slide.title} />
          {body.more !== null && (
            <p
              className="fd-slide__body fd-slide__mute"
              style={{
                ...place(tableNote(body.table.rows.length)),
                fontSize: points(SIZES.figureDetail),
              }}
            >
              {body.more}
            </p>
          )}
        </>
      );
    case 'chart': {
      const { chart } = body;
      if (asTable) {
        // Every row fits, however many weeks the chart has.
        const rowHeight = Math.min(TABLE_ROW, BODY.h / (chart.table.rows.length + 1));
        return <Table table={chart.table} rowHeight={rowHeight} caption={slide.title} />;
      }
      return (
        <div className="fd-slide__body fd-slide__chart" style={place(BODY)}>
          {chart.kind !== 'stacked' && (
            <ul
              className="fd-slide__key"
              aria-label={t('charts.legend')}
              style={{ fontSize: points(SIZES.chart) }}
            >
              {chart.series.map((s) => (
                <li key={s.name}>
                  <span
                    aria-hidden="true"
                    style={{ background: slideColour(s.colour, colours.chart) ?? undefined }}
                  />
                  {s.name}
                </li>
              ))}
            </ul>
          )}
          <div className="fd-slide__canvas">
            <SlideChart label={slide.title} chart={chart} />
          </div>
        </div>
      );
    }
  }
}

function Table({
  table,
  rowHeight,
  caption,
}: {
  readonly table: SlideTable;
  readonly rowHeight: number;
  readonly caption: string;
}) {
  const widths = tableColumns(table.columns.length);
  const scale = rowHeight / TABLE_ROW;
  const padding = (i: number): CSSProperties => ({
    paddingInlineStart: inches(cellStart(i, table.columns[i]?.numeric === true)),
    paddingInlineEnd: inches(CELL_END),
  });
  const end = (i: number) => (table.columns[i]?.numeric === true ? 'fd-slide__end' : undefined);
  return (
    <table
      className="fd-slide__body fd-slide__table"
      style={{
        insetInlineStart: inches(BODY.x),
        insetBlockStart: inches(BODY.y),
        inlineSize: inches(BODY.w),
        fontSize: points(SIZES.tableCell * scale),
      }}
    >
      <caption className="fd-visually-hidden">{caption}</caption>
      <colgroup>
        {table.columns.map((c, i) => (
          <col key={c.header} style={{ inlineSize: inches(widths[i] ?? 0) }} />
        ))}
      </colgroup>
      <thead>
        <tr style={{ blockSize: inches(rowHeight) }}>
          {table.columns.map((c, i) => (
            <th
              key={c.header}
              scope="col"
              className={end(i)}
              style={{ ...padding(i), fontSize: points(SIZES.tableHead * scale) }}
            >
              {c.header}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {table.rows.map((r, n) => (
          <tr key={n} style={{ blockSize: inches(rowHeight) }}>
            {r.map((cell, i) => (
              <td key={i} className={end(i)} style={padding(i)}>
                {cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
