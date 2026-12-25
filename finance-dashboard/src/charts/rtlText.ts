// Arabic text inside a chart. The chart draws on a left-to-right canvas, where every position is
// exact, so each line of text carries its own direction. The chart library breaks Arabic words in
// the middle, so lines are broken here, between words.
import type { ChartOption } from './echarts';

const RLE = '\u202b';
const PDF = '\u202c';

export const rtlLines = (text: string): string =>
  text
    .split('\n')
    .map((line) => (line === '' ? line : `${RLE}${line}${PDF}`))
    .join('\n');

/** Breaks a label between words, into lines of at most `max` characters where words allow. */
export function wrapWords(label: string, max: number): string {
  const lines: string[] = [];
  for (const word of label.split(' ')) {
    const last = lines.at(-1);
    if (last !== undefined && last.length + 1 + word.length <= max) {
      lines[lines.length - 1] = `${last} ${word}`;
    } else lines.push(word);
  }
  return lines.join('\n');
}

const TEXT_KEYS = new Set(['name', 'formatter', 'valueFormatter']);

function convert(value: unknown, key: string): unknown {
  if (typeof value === 'string') return TEXT_KEYS.has(key) ? rtlLines(value) : value;
  if (typeof value === 'function') {
    if (!TEXT_KEYS.has(key)) return value;
    return (...args: unknown[]) => {
      const text = (value as (...a: unknown[]) => unknown)(...args);
      return typeof text === 'string' ? rtlLines(text) : text;
    };
  }
  if (Array.isArray(value)) {
    // The labels of a category axis are the only plain texts in a list called `data`.
    return value.map((x: unknown) =>
      typeof x === 'string' && key === 'data' ? rtlLines(x) : convert(x, ''),
    );
  }
  if (
    typeof value === 'object' &&
    value !== null &&
    Object.getPrototypeOf(value) === Object.prototype
  ) {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, convert(v, k)]));
  }
  return value;
}

/** The same chart with every text marked as right to left. */
export const withRtlText = (option: ChartOption): ChartOption => convert(option, '') as ChartOption;
