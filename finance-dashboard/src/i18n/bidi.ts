// Mixed text: an English name or order number inside an Arabic sentence. Without marks, the
// punctuation around it moves to the wrong side.

const FSI = '\u2068';
const PDI = '\u2069';
const LRM = '\u200e';
const RLM = '\u200f';

/** Keeps a value with Latin letters together inside a right-to-left sentence. */
export const isolate = (value: string): string =>
  /[A-Za-z]/.test(value) ? `${FSI}${value}${PDI}` : value;

/** Keeps a sign in front of its number: "−38", not "38−". */
export const signedNumber = (value: string): string =>
  /^[+\u2212]/.test(value) ? `${LRM}${value}` : value;

/** Text without any direction marks, for reading what a user pasted. */
export const withoutMarks = (text: string): string =>
  text.replace(/[\u200e\u200f\u061c\u2066-\u2069]/g, '');

/**
 * The same text with the older marks. Office shows these everywhere, but not every version knows
 * isolates.
 */
export function officeMarks(text: string): string {
  const open: string[] = [];
  return Array.from(text)
    .map((c, i, all) => {
      if (c === FSI) {
        const strong = all.slice(i + 1).find((x) => /[\p{L}]/u.test(x)) ?? '';
        const mark = /\p{Script=Arabic}/u.test(strong) ? RLM : LRM;
        open.push(mark);
        return `${RLM}${mark}`;
      }
      return c === PDI ? `${open.pop() ?? ''}${RLM}` : c;
    })
    .join('');
}

/** Arabic-Indic digits and separators as Western ones: "١٬٢٠٠" is "1,200". */
export const westernDigits = (text: string): string =>
  text
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[\u06f0-\u06f9]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/٬/g, ',')
    .replace(/٫/g, '.')
    .replace(/(\d)،(?=\d{3}(?!\d))/g, '$1,');
