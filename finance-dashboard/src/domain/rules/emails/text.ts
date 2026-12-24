// Text helpers for the email rules. Email text is data: these functions only look for words and
// figures in it, and nothing in it is ever followed as an instruction.
import type { EmailItem, Kwd, LocalDate } from '@/domain/types';
import { languageOf, type Language } from '@/i18n/language';

/** Lower case, with runs of white space made single, for keyword checks. */
export const normalise = (text: string): string => text.toLowerCase().replace(/\s+/g, ' ').trim();

/** Subject and body together. */
export const emailText = (email: EmailItem): string => normalise(`${email.subject}\n${email.body}`);

/** The language the sender wrote in. A reply uses the same one. */
export const emailLanguage = (email: EmailItem): Language =>
  languageOf(`${email.subject}\n${email.body}`);

const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const LATIN = /[a-z]/;

/**
 * True when the phrase is in the text. English phrases must be whole words, so "held" does not
 * match "upheld". Arabic phrases match anywhere, because Arabic joins prefixes such as "ال" to
 * the word.
 */
export function hasPhrase(text: string, phrase: string): boolean {
  const p = normalise(phrase);
  if (!LATIN.test(p)) return text.includes(p);
  return new RegExp(`(^|[^\\p{L}\\p{N}])${escapeRegExp(p)}($|[^\\p{L}\\p{N}])`, 'u').test(text);
}

/** How many of the phrases are in the text. Each phrase counts once. */
export const countPhrases = (text: string, phrases: readonly string[]): number =>
  phrases.filter((p) => hasPhrase(text, p)).length;

/** Document numbers such as PO-7748 or PINV-10482, in upper case, each once, in order. */
export function documentNumbers(text: string): string[] {
  const found = text.toUpperCase().match(/\b[A-Z]{2,5}-\d{3,6}\b/g) ?? [];
  return [...new Set(found)];
}

const MONTHS = [
  'january',
  'february',
  'march',
  'april',
  'may',
  'june',
  'july',
  'august',
  'september',
  'october',
  'november',
  'december',
];

const pad = (n: number) => String(n).padStart(2, '0');

/**
 * Full dates written in the email, such as "1 February 2027", each once. A date without a year
 * is left out: the rules never guess the year.
 */
export function datesIn(text: string): LocalDate[] {
  const found: LocalDate[] = [];
  const pattern = new RegExp(`\\b(\\d{1,2}) (${MONTHS.join('|')}) (\\d{4})\\b`, 'g');
  for (const m of normalise(text).matchAll(pattern)) {
    const [, day = '', month = '', year = ''] = m;
    const d = Number(day);
    const mo = MONTHS.indexOf(month) + 1;
    const date = new Date(Number(year), mo - 1, d);
    // 31 February and the like are not dates.
    if (date.getMonth() !== mo - 1 || date.getDate() !== d) continue;
    const value = `${year}-${pad(mo)}-${pad(d)}`;
    if (!found.includes(value)) found.push(value);
  }
  return found;
}

/** KWD amounts written in the email, such as "KWD 138,000", each once. */
export function kwdAmountsIn(text: string): Kwd[] {
  const found: Kwd[] = [];
  for (const m of text.matchAll(/\bKWD ?(\d{1,3}(?:,\d{3})+|\d+)(\.\d{1,3})?\b/gi)) {
    const value = Number(`${(m[1] ?? '').replace(/,/g, '')}${m[2] ?? ''}`);
    if (Number.isFinite(value) && !found.includes(value)) found.push(value);
  }
  return found;
}

/** The only value, or null when there is none or more than one. Never pick one of several. */
export const onlyOne = <T>(values: readonly T[]): T | null =>
  values.length === 1 ? (values[0] ?? null) : null;

/** The address part of a sender, in lower case. */
export const address = (from: string): string => normalise(from);

/** The domain of an address, with its @, such as "@bank.example". */
export const domainOf = (email: string): string => {
  const at = email.lastIndexOf('@');
  return at < 0 ? '' : address(email.slice(at));
};

/** The last few non-empty lines of the body, where a signature usually is. */
export function signature(body: string): string {
  const lines = body
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l !== '');
  return normalise(lines.slice(-2).join(' '));
}
