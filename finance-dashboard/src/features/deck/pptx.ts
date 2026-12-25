// Writes the slides to a PowerPoint file. The only file that imports PptxGenJS: load it with
// import(), so the library stays out of the first download.
import PptxGenJS from 'pptxgenjs';
import { slideColour, type SlideChartData, type SlideTable } from '@/charts/slideChartData';
import { SLIDE_FONT } from '@/theme/brands';
import { officeMarks } from '@/i18n/bidi';
import { directionOf, type Language } from '@/i18n/language';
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
  mirrored,
  NUMBER,
  POINT_GAP,
  SIZES,
  TABLE_ROW,
  tableColumns,
  tableNote,
  TITLE,
  titleSize,
  type Box,
} from './layout';
import { t } from '@/i18n';
import type { Slide } from './slides';

export interface DeckFile {
  readonly title: string;
  readonly company: string;
  /** Arabic slides read from right to left. */
  readonly language: Language;
  readonly colours: SlideColours;
  readonly logo: Logo | null;
  readonly slides: readonly Slide[];
}

type PptxSlide = ReturnType<PptxGenJS['addSlide']>;

/** PptxGenJS writes colours without the #. */
const hex = (colour: string): string => colour.slice(1).toUpperCase();

/** Leaves out characters that XML does not allow, which would make the file unreadable. */
const clean = (value: string): string =>
  Array.from(officeMarks(value))
    .filter((c) => {
      const code = c.codePointAt(0) ?? 0;
      if (code < 0x20) return c === '\n' || c === '\t';
      return !(code >= 0xd800 && code <= 0xdfff) && code !== 0xfffe && code !== 0xffff;
    })
    .join('');

/** PptxGenJS puts the company in the file without escaping it. */
const escapeXml = (value: string): string =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** How text and boxes sit in one language. */
interface Side {
  readonly rtl: boolean;
  /** For every text. */
  readonly text: PptxGenJS.TextPropsOptions;
  readonly start: 'left' | 'right';
  readonly end: 'left' | 'right';
  readonly place: <B extends Pick<Box, 'x' | 'w'>>(b: B) => B;
}

function sideOf(language: Language): Side {
  const base = { fontFace: SLIDE_FONT, margin: 0 };
  return directionOf(language) === 'rtl'
    ? {
        rtl: true,
        text: { ...base, rtlMode: true, align: 'right', lang: 'ar-KW' },
        start: 'right',
        end: 'left',
        place: mirrored,
      }
    : { rtl: false, text: base, start: 'left', end: 'right', place: (b) => b };
}

/** Notes have no setting for direction, so each line carries it in the text. */
const RLE = '\u202b';
const PDF = '\u202c';
const notesText = (notes: string, side: Side): string =>
  side.rtl
    ? notes
        .split('\n')
        .map((line) => (line === '' ? line : `${RLE}${line}${PDF}`))
        .join('\n')
    : notes;

export async function writeDeck(file: DeckFile): Promise<ArrayBuffer> {
  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_WIDE';
  pptx.title = clean(file.title);
  pptx.company = escapeXml(clean(file.company));
  pptx.author = clean(file.company);
  pptx.theme = { headFontFace: SLIDE_FONT, bodyFontFace: SLIDE_FONT };

  pptx.rtlMode = directionOf(file.language) === 'rtl';
  const side = sideOf(file.language);

  file.slides.forEach((slide, i) => {
    const s = pptx.addSlide();
    if (slide.body.kind === 'cover') addCover(s, slide, slide.body.lines, file, side);
    else addContent(s, slide, i + 1, file.colours, side);
    if (slide.notes !== null) s.addNotes(notesText(clean(slide.notes), side));
  });
  return (await pptx.write({ outputType: 'arraybuffer' })) as ArrayBuffer;
}

function addCover(
  s: PptxSlide,
  slide: Slide,
  lines: readonly string[],
  file: DeckFile,
  { text, place }: Side,
): void {
  const { brand, onBrand } = file.colours;
  const color = hex(onBrand);
  s.background = { color: hex(brand) };
  if (file.logo) {
    s.addImage({
      data: file.logo.data,
      ...place({ x: COVER_LOGO.x, y: COVER_LOGO.y, w: file.logo.w, h: file.logo.h }),
      altText: clean(file.company),
    });
  }
  s.addText(clean(slide.title), {
    ...text,
    ...place(COVER_TITLE),
    fontSize: coverTitleSize(slide.title),
    bold: true,
    color,
    valign: 'bottom',
  });
  s.addText(clean(lines.join('\n')), {
    ...text,
    ...place(COVER_LINES),
    fontSize: SIZES.coverLine,
    color,
    valign: 'top',
  });
  if (slide.footer !== '') {
    s.addText(clean(slide.footer), {
      ...text,
      ...place(COVER_FOOTER),
      fontSize: SIZES.coverFooter,
      color,
    });
  }
}

function addContent(
  s: PptxSlide,
  slide: Slide,
  number: number,
  colours: SlideColours,
  side: Side,
): void {
  const { text, place } = side;
  const c = colours.chart;
  const { body } = slide;
  s.background = { color: hex(c.background) };
  s.addText(clean(slide.title), {
    ...text,
    ...place(TITLE),
    fontSize: titleSize(slide.title),
    bold: true,
    color: hex(colours.title),
    valign: 'middle',
  });
  const small = { ...text, fontSize: SIZES.footer, color: hex(c.mute) };
  s.addText(clean(slide.footer), { ...small, ...place(FOOTER) });
  s.addText(String(number), { ...small, ...place(NUMBER), align: side.end });

  switch (body.kind) {
    case 'points':
      if (body.points.length > 0) {
        s.addText(
          body.points.map((p) => ({
            text: clean(p),
            options: {
              ...text,
              bullet: { indent: 18 },
              breakLine: true,
              paraSpaceAfter: POINT_GAP,
            },
          })),
          {
            ...text,
            ...place(BODY),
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
              options: { ...text, fontSize: SIZES.figureLabel, color: mute, breakLine: true },
            },
            {
              text: clean(f.value),
              options: {
                ...text,
                fontSize: SIZES.figureValue,
                bold: true,
                color: hex(c.ink),
                breakLine: true,
              },
            },
            {
              text: clean(f.detail),
              options: { ...text, fontSize: SIZES.figureDetail, color: mute },
            },
          ],
          { ...text, ...place(figureBox(i)), valign: 'top' },
        );
      });
      break;
    case 'table':
      addTable(s, body.table, body.more, colours, side);
      break;
    case 'chart':
      addChart(s, body.chart, slide.title, colours, side);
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
  { rtl, text, start, end, place }: Side,
): void {
  // A table has no direction of its own here, so its columns are written in reverse.
  const ordered = <T>(cells: readonly T[]): T[] => (rtl ? [...cells].reverse() : [...cells]);
  const cell = (value: string, i: number, head: boolean) => {
    const numeric = columns[i]?.numeric === true;
    const before = cellStart(i, numeric);
    const margin: [number, number, number, number] = rtl
      ? [0, before, 0, CELL_END]
      : [0, CELL_END, 0, before];
    return {
      text: clean(value),
      options: {
        ...text,
        align: numeric ? end : start,
        fontSize: head ? SIZES.tableHead : SIZES.tableCell,
        color: hex(head ? c.mute : c.ink),
        margin,
      },
    };
  };
  const none = { type: 'none' as const };
  s.addTable(
    [
      ordered(columns.map((col, i) => cell(col.header, i, true))),
      ...rows.map((r) => ordered(r.map((value, i) => cell(value, i, false)))),
    ],
    {
      x: place(BODY).x,
      y: BODY.y,
      w: BODY.w,
      colW: ordered(tableColumns(columns.length)),
      rowH: TABLE_ROW,
      fontFace: SLIDE_FONT,
      valign: 'middle',
      border: [none, none, { type: 'solid', pt: 0.75, color: hex(c.line) }, none],
    },
  );
  if (more !== null) {
    s.addText(clean(more), {
      ...text,
      ...place(tableNote(rows.length)),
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
  { rtl, text, place }: Side,
): void {
  const labels = chart.labels.map(clean);
  const data = chart.series.map((x) => ({ name: clean(x.name), labels, values: [...x.values] }));
  const mute = hex(c.mute);
  const thousands = t('format.slideThousands');
  const line = chart.kind === 'line';
  const lowest = Math.min(0, ...chart.series.flatMap((x) => x.values));
  s.addChart(line ? 'line' : 'bar', data, {
    ...place(BODY),
    ...(rtl ? { lang: text.lang } : {}),
    // Time runs from left to right, everything else from the start side.
    ...(rtl && !line ? { catAxisOrientation: 'maxMin' as 'minMax' } : {}),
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
    valAxisLabelFormatCode: thousands,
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
    dataLabelFormatCode: thousands,
    dataLabelFontFace: SLIDE_FONT,
    dataLabelFontSize: SIZES.chart,
    dataLabelColor: hex(c.ink),
  });
}
