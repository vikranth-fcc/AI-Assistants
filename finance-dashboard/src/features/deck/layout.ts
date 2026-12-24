// Where things sit on a slide. The preview and the PowerPoint file both use these numbers, so they
// match. Positions are in inches on a 13.33 × 7.5 inch slide; text sizes are in points.

import { withoutMarks } from '@/i18n/bidi';

export interface Box {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
}

export const SLIDE_WIDTH = 13.333;

/** The same box counted from the other side, for a right-to-left slide. */
export const mirrored = <B extends { readonly x: number; readonly w: number }>(b: B): B => ({
  ...b,
  x: SLIDE_WIDTH - b.x - b.w,
});

export const TITLE: Box = { x: 0.6, y: 0.4, w: 12.1, h: 0.95 };
export const BODY: Box = { x: 0.6, y: 1.55, w: 12.1, h: 5.15 };
export const FOOTER: Box = { x: 0.6, y: 6.95, w: 11, h: 0.3 };
export const NUMBER: Box = { x: 11.7, y: 6.95, w: 1, h: 0.3 };

export const COVER_LOGO: Box = { x: 0.8, y: 0.6, w: 2.4, h: 0.9 };
export const COVER_TITLE: Box = { x: 0.8, y: 1.9, w: 11.7, h: 1.6 };
export const COVER_LINES: Box = { x: 0.8, y: 3.75, w: 11.7, h: 1.6 };
export const COVER_FOOTER: Box = { x: 0.8, y: 6.8, w: 6, h: 0.35 };

export const SIZES = {
  footer: 11,
  coverLine: 20,
  coverFooter: 12,
  figureLabel: 16,
  figureValue: 36,
  figureDetail: 14,
  tableHead: 14,
  tableCell: 16,
  chart: 12,
} as const;

/** Six key figures, three to a row. */
export const figureBox = (i: number): Box => ({
  x: 0.6 + (i % 3) * 4.1,
  y: 1.8 + Math.floor(i / 3) * 2.4,
  w: 3.8,
  h: 1.9,
});

export const TABLE_ROW = 0.52;
const CELL_PADDING = 0.1;
/** Space before a cell's text. A text column gets more, to stand clear of numbers before it. */
export const cellStart = (column: number, numeric: boolean): number =>
  column > 0 && !numeric ? 0.4 : CELL_PADDING;
export const CELL_END = CELL_PADDING;
/** Rows that fit above the footer, with the heading row and a line for what is left out. */
export const TABLE_ROWS_SHOWN = 8;
export const tableNote = (rows: number): Box => ({
  x: BODY.x,
  y: BODY.y + (rows + 1) * TABLE_ROW,
  w: BODY.w,
  h: 0.4,
});

/** Column widths by number of columns. The first column holds the name. */
export function tableColumns(count: number): readonly number[] {
  if (count === 3) return [5.5, 3.3, 3.3];
  if (count === 4) return [5.3, 2.4, 2.4, 2];
  if (count === 5) return [4.1, 1.8, 1.8, 1.9, 2.5];
  return Array.from({ length: count }, () => BODY.w / count);
}

/** Average width of a character as a share of the text size. On the wide side, to be safe. */
const CHAR_WIDTH = 0.56;
export const LINE_HEIGHT = 1.2;
export const POINTS_PER_INCH = 72;

const charsPerLine = (width: number, size: number): number =>
  Math.max(1, Math.floor((width * POINTS_PER_INCH) / (size * CHAR_WIDTH)));

/**
 * The largest text size, from `max` down to `min`, at which the paragraphs fit the box.
 * PowerPoint shrinks text only once somebody edits it, so the size is chosen here.
 */
export function fitText(
  paragraphs: readonly string[],
  box: Box,
  max: number,
  min: number,
  /** Space after each paragraph, in points. */
  after = 0,
): number {
  for (let size = max; size > min; size -= 2) {
    const perLine = charsPerLine(box.w, size);
    const lines = paragraphs.reduce(
      (n, p) => n + Math.max(1, Math.ceil(withoutMarks(p).length / perLine)),
      0,
    );
    const height = lines * size * LINE_HEIGHT + paragraphs.length * after;
    if (height <= box.h * POINTS_PER_INCH) return size;
  }
  return min;
}

/** Shortens a table text that would not fit on one line of its column. */
export function fitCell(value: string, width: number, padding: number): string {
  const chars = Array.from(value);
  const room = charsPerLine(width - padding, SIZES.tableCell);
  return withoutMarks(value).length <= room
    ? value
    : `${chars
        .slice(0, room - 1)
        .join('')
        .trimEnd()}…`;
}

export const titleSize = (title: string): number => fitText([title], TITLE, 28, 18);
export const coverTitleSize = (title: string): number => fitText([title], COVER_TITLE, 44, 24);
export const POINT_GAP = 10;
export const bulletSize = (points: readonly string[]): number =>
  // The bullet and its indent take a quarter of an inch.
  fitText(points, { ...BODY, w: BODY.w - 0.25 }, 20, 12, POINT_GAP);
