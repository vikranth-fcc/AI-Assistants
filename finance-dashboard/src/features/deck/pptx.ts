// Writes the slides to a PowerPoint file. The only file that imports PptxGenJS: load it with
// import(), so the library stays out of the first download.
import PptxGenJS from 'pptxgenjs';
import { slideColour, type SlideChartData, type SlideTable } from '@/charts/slideChartData';
import { SLIDE_FONT } from '@/theme/brands';
import type { SlideColours } from '@/theme/buildTheme';
import type { Logo } from './logo';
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
  NUMBER,
  POINT_GAP,
  SIZES,
  TABLE_ROW,
  tableColumns,
  tableNote,
  TITLE,
  titleSize,
} from './layout';
import type { Slide } from './slides';

export interface DeckFile {
  readonly title: string;
  readonly company: string;
  readonly colours: SlideColours;
  readonly logo: Logo | null;
  readonly slides: readonly Slide[];
}

type PptxSlide = ReturnType<PptxGenJS['addSlide']>;

/** PptxGenJS writes colours without the #. */
const hex = (colour: string): string => colour.slice(1).toUpperCase();

/** Leaves out characters that XML does not allow, which would make the file unreadable. */
const clean = (value: string): string =>
  Array.from(value)
    .filter((c) => {
      const code = c.codePointAt(0) ?? 0;
      if (code < 0x20) return c === '\n' || c === '\t';
      return !(code >= 0xd800 && code <= 0xdfff) && code !== 0xfffe && code !== 0xffff;
    })
    .join('');

/** PptxGenJS puts the company in the file without escaping it. */
const escapeXml = (value: string): string =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const text = { fontFace: SLIDE_FONT, margin: 0 } as const;

export async function writeDeck(file: DeckFile): Promise<ArrayBuffer> {
  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_WIDE';
  pptx.title = clean(file.title);
  pptx.company = escapeXml(clean(file.company));
  pptx.author = clean(file.company);
  pptx.theme = { headFontFace: SLIDE_FONT, bodyFontFace: SLIDE_FONT };

  file.slides.forEach((slide, i) => {
    const s = pptx.addSlide();
    if (slide.body.kind === 'cover') addCover(s, slide, slide.body.lines, file);
    else addContent(s, slide, i + 1, file.colours);
    if (slide.notes !== null) s.addNotes(clean(slide.notes));
  });
  return (await pptx.write({ outputType: 'arraybuffer' })) as ArrayBuffer;
}

function addCover(s: PptxSlide, slide: Slide, lines: readonly string[], file: DeckFile): void {
  const { brand, onBrand } = file.colours;
  const color = hex(onBrand);
  s.background = { color: hex(brand) };
  if (file.logo) {
    s.addImage({
      data: file.logo.data,
      x: COVER_LOGO.x,
      y: COVER_LOGO.y,
      w: file.logo.w,
      h: file.logo.h,
      altText: clean(file.company),
    });
  }
  s.addText(clean(slide.title), {
    ...text,
    ...COVER_TITLE,
    fontSize: coverTitleSize(slide.title),
    bold: true,
    color,
    valign: 'bottom',
  });
  s.addText(clean(lines.join('\n')), {
    ...text,
    ...COVER_LINES,
    fontSize: SIZES.coverLine,
    color,
    valign: 'top',
  });
  if (slide.footer !== '') {
    s.addText(clean(slide.footer), {
      ...text,
      ...COVER_FOOTER,
      fontSize: SIZES.coverFooter,
      color,
    });
  }
}

function addContent(s: PptxSlide, slide: Slide, number: number, colours: SlideColours): void {
  const c = colours.chart;
  const { body } = slide;
  s.background = { color: hex(c.background) };
  s.addText(clean(slide.title), {
    ...text,
    ...TITLE,
    fontSize: titleSize(slide.title),
    bold: true,
    color: hex(colours.title),
    valign: 'middle',
  });
  const small = { ...text, fontSize: SIZES.footer, color: hex(c.mute) };
  s.addText(clean(slide.footer), { ...small, ...FOOTER });
  s.addText(String(number), { ...small, ...NUMBER, align: 'right' });

  switch (body.kind) {
    case 'points':
      if (body.points.length > 0) {
        s.addText(
          body.points.map((p) => ({
            text: clean(p),
            options: { bullet: { indent: 18 }, breakLine: true, paraSpaceAfter: POINT_GAP },
          })),
          {
            ...text,
            ...BODY,
            fontSize: bulletSize(body.points),
            color: hex(c.ink),
            valign: 'top',
          },
        );
      }
      break;
    case 'figures':
      body.figures.forEach((f, i) => {
        const mute = hex(c.mute);
        s.addText(
          [
            {
              text: clean(f.label),
              options: { fontSize: SIZES.figureLabel, color: mute, breakLine: true },
            },
            {
              text: clean(f.value),
              options: {
                fontSize: SIZES.figureValue,
                bold: true,
                color: hex(c.ink),
                breakLine: true,
              },
            },
            { text: clean(f.detail), options: { fontSize: SIZES.figureDetail, color: mute } },
          ],
          { ...text, ...figureBox(i), valign: 'top' },
        );
      });
      break;
    case 'table':
      addTable(s, body.table, body.more, colours);
      break;
    case 'chart':
      addChart(s, body.chart, slide.title, colours);
      break;
    case 'cover':
      break;
  }
}

function addTable(
  s: PptxSlide,
  { columns, rows }: SlideTable,
  more: string | null,
  { chart: c }: SlideColours,
): void {
  const cell = (value: string, i: number, head: boolean) => ({
    text: clean(value),
    options: {
      align: columns[i]?.numeric === true ? ('right' as const) : ('left' as const),
      fontSize: head ? SIZES.tableHead : SIZES.tableCell,
      color: hex(head ? c.mute : c.ink),
      margin: [0, CELL_END, 0, cellStart(i, columns[i]?.numeric === true)] as [
        number,
        number,
        number,
        number,
      ],
    },
  });
  const none = { type: 'none' as const };
  s.addTable(
    [
      columns.map((col, i) => cell(col.header, i, true)),
      ...rows.map((r) => r.map((value, i) => cell(value, i, false))),
    ],
    {
      x: BODY.x,
      y: BODY.y,
      w: BODY.w,
      colW: [...tableColumns(columns.length)],
      rowH: TABLE_ROW,
      fontFace: SLIDE_FONT,
      valign: 'middle',
      border: [none, none, { type: 'solid', pt: 0.75, color: hex(c.line) }, none],
    },
  );
  if (more !== null) {
    s.addText(more, {
      ...text,
      ...tableNote(rows.length),
      fontSize: SIZES.figureDetail,
      color: hex(c.mute),
    });
  }
}

/** A native chart: in PowerPoint, "Edit data" opens its figures. */
function addChart(
  s: PptxSlide,
  chart: SlideChartData,
  altText: string,
  { chart: c }: SlideColours,
): void {
  const labels = chart.labels.map(clean);
  const data = chart.series.map((x) => ({ name: clean(x.name), labels, values: [...x.values] }));
  const mute = hex(c.mute);
  const line = chart.kind === 'line';
  const lowest = Math.min(0, ...chart.series.flatMap((x) => x.values));
  s.addChart(line ? 'line' : 'bar', data, {
    ...BODY,
    altText: clean(altText),
    chartColors: chart.series.map((x) => {
      const colour = slideColour(x.colour, c);
      return colour === null ? 'transparent' : hex(colour);
    }),
    catAxisLabelFontFace: SLIDE_FONT,
    catAxisLabelFontSize: SIZES.chart,
    catAxisLabelColor: mute,
    catAxisLabelPos: 'low',
    valAxisLabelFontFace: SLIDE_FONT,
    valAxisLabelFontSize: SIZES.chart,
    valAxisLabelColor: mute,
    // Full KWD in the data, shown in thousands: 1400000 → 1,400K.
    valAxisLabelFormatCode: '#,##0,"K"',
    valAxisLineShow: false,
    valGridLine: { color: hex(c.line), size: 0.75 },
    catGridLine: { style: 'none' },
    // Bars and balances are only honest from zero.
    ...(lowest < 0 ? {} : { valAxisMinVal: 0 }),
    // The bridge names each step under its bar, so it needs no key.
    showLegend: chart.kind !== 'stacked',
    legendPos: 't',
    legendFontFace: SLIDE_FONT,
    legendFontSize: SIZES.chart,
    legendColor: hex(c.ink),
    ...(line
      ? { lineSize: 3, lineDataSymbol: 'circle' as const, lineDataSymbolSize: 7 }
      : {
          barDir: 'col' as const,
          barGrouping: chart.kind === 'stacked' ? ('stacked' as const) : ('clustered' as const),
          barGapWidthPct: 80,
        }),
    showValue: chart.kind === 'columns',
    dataLabelFormatCode: '#,##0,"K"',
    dataLabelFontFace: SLIDE_FONT,
    dataLabelFontSize: SIZES.chart,
    dataLabelColor: hex(c.ink),
  });
}
