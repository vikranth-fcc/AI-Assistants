// Reads a message for the assistant's rules: small spelling mistakes, record numbers, amounts,
// names, and wording that is negative or uncertain. Pure text work, no AI.
import { westernDigits, withoutMarks } from '@/i18n/bidi';
import { hasArabic } from '@/i18n/language';
import { englishWording } from './arabic';
import type { EntityCode, Kwd, LocalDate, Month } from '@/domain/types';

/** Words the rules look for. A word one small mistake away from one of these is read as it. */
const KNOWN_WORDS =
  `approve approved approves approving approval approvals approver approvers authorise authorize
reject rejected rejects decline release released releases remind reminder reminders reminded
complete completed finish finished consolidation journal journals debit credit credits limit limits
buyer buyers invoice invoices order orders older purchase payment payments payable payables
receivable receivables vendor vendors supplier suppliers customer customers overdue profit profits
margin margins revenue budget budgets budgeted department departments close closed closing cash
balance balances hold holds waiting attention urgent priority priorities presentation presentations
powerpoint slides report reports statement statements ageing aging ledger transactions reconciliation
reconciled unreconciled forecast email emails reply respond draft drafts create prepare entity
entities kuwait saudi arabia qatar emirates period month monthly year switch change open show
liquidity exception exceptions blocked collect proposal details dark light mode marketing
trial income sheet`.split(/\s+/);

const KNOWN = new Set(KNOWN_WORDS);

/** Edit distance where swapping two neighbouring letters counts as one mistake. */
function distance(a: string, b: string): number {
  const rows = Array.from({ length: a.length + 1 }, (_, i) => [
    i,
    ...Array.from({ length: b.length }, () => 0),
  ]);
  const at = (i: number, j: number) => rows[i]?.[j] ?? 0;
  for (let j = 0; j <= b.length; j++) (rows[0] ?? [])[j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      let d = Math.min(
        at(i - 1, j) + 1,
        at(i, j - 1) + 1,
        at(i - 1, j - 1) + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        d = Math.min(d, at(i - 2, j - 2) + 1);
      }
      (rows[i] ?? [])[j] = d;
    }
  }
  return at(a.length, b.length);
}

const isSwap = (a: string, b: string) =>
  a.length === b.length && Array.from(a).sort().join('') === Array.from(b).sort().join('');

/** One mistake is accepted, two in words of eight letters or more. The first letter must be right. */
function correctWord(word: string): string {
  if (word.length < 4 || KNOWN.has(word)) return word;
  let best: string | null = null;
  let bestDistance = word.length >= 8 ? 2 : 1;
  for (const known of KNOWN) {
    if (known[0] !== word[0] || Math.abs(known.length - word.length) > bestDistance) continue;
    // Four letters are too few to guess from, unless two of them are only swapped.
    if (Math.min(known.length, word.length) <= 4 && !isSwap(known, word)) continue;
    const d = distance(word, known);
    if (d < bestDistance || (d === bestDistance && best === null)) {
      best = known;
      bestDistance = d;
    }
  }
  return best ?? word;
}

const clean = (text: string): string =>
  westernDigits(withoutMarks(text))
    .replace(/[\u2018\u2019\u02bc`]/g, "'")
    .replace(/[\u2010-\u2015]/g, '-')
    .replace(/\s+/g, ' ')
    .trim();

/** Record numbers: exact digits, with or without the hyphen. Upper case, each once, in order. */
export function recordNumbers(text: string): string[] {
  const found = [
    ...text.toUpperCase().matchAll(/\b(PO|PINV|PAY|GJ|BUD|CRN|FA|PV)[ -]?(\d{3,6})\b/g),
  ];
  return [...new Set(found.map((m) => `${m[1] ?? ''}-${m[2] ?? ''}`))];
}

const NUMBERED = /\b(?:po|pinv|pay|gj|bud|crn|fa|pv)[ -]?\d{3,6}\b/gi;

export interface WrittenAmount {
  readonly value: Kwd;
  /** True with KWD or a unit such as K: then the size cannot be misread. */
  readonly explicit: boolean;
}

const UNITS: Readonly<Record<string, number>> = {
  k: 1000,
  thousand: 1000,
  m: 1_000_000,
  million: 1_000_000,
};

/** Amounts in the message, in full KWD. Record numbers are left out. */
export function amountsIn(text: string): WrittenAmount[] {
  const pattern = /(kwd\s*)?(?<![\d.,])(\d[\d,]*(?:\.\d+)?)\s*(k|thousand|m|million)?\b/gi;
  return [...text.replace(NUMBERED, ' ').matchAll(pattern)].flatMap((m) => {
    const unit = m[3]?.toLowerCase();
    const size = unit === undefined ? 1 : (UNITS[unit] ?? 1);
    const value = Math.round(Number((m[2] ?? '').replace(/,/g, '')) * size * 1000) / 1000;
    return Number.isFinite(value)
      ? [{ value, explicit: m[1] !== undefined || unit !== undefined }]
      : [];
  });
}

const NEGATIVE =
  /\b(not|never|no|don'?t|donot|dnt|cannot|can'?t|won'?t|wouldn'?t|shouldn'?t|mustn'?t|isn'?t|doesn'?t|didn'?t|stop|avoid|without|neither|nor|refrain|hold off)\b/;
const UNDECIDED =
  /\b(should|shall|(?:can|could|may|might|must) (?:i|we)|if|unless|until|whether|maybe|perhaps|might|unsure|thinking|considering|later|tomorrow)\b/;
const QUESTION_WORD = /\b(why|how|when|who|what|which)\b/;
const POLITE =
  /^(?:(?:please|kindly|ok|okay|yes|hi|hello|hey|now|then|and|so|just|(?:can|could|would|will) you|i want you to|i want to|i would like to|i'd like to|i need you to|i need to|let's|go ahead and)\b[ ,.!]*)+/;

export interface Message {
  /** As typed, with quotes, hyphens and spaces made regular. */
  readonly raw: string;
  /** Lower case, before spelling is corrected. Names are looked up here. */
  readonly lower: string;
  /** Lower case, with small spelling mistakes corrected. */
  readonly text: string;
  /** `text` without a polite opening, so a command starts with its verb. */
  readonly command: string;
  readonly ids: readonly string[];
  /** "Do not", "never" and the like. */
  readonly negative: boolean;
  /** "Should I", "what if", "maybe" and the like. */
  readonly undecided: boolean;
  /** Negative, undecided or asked as a question. A change is never prepared from it. */
  readonly guarded: boolean;
}

/** The user's own free text, such as a reason. Its words do not decide what the message means. */
const FREE_TEXT: readonly RegExp[] = [
  /^((?:reject|decline)\b.*?)\b(?:because|reason)\b.*$/,
  /^((?:ask|message|tell|contact)\b.*?\bbuyer\b[^:]*):.*$/,
  /^((?:draft|create|prepare|make|write)\b.*?\bjournal\b.*?)\bdescription\b.*$/,
];

export function readMessage(typed: string): Message {
  // Arabic is read as the same wording in English, so every rule below holds for both.
  const wording = hasArabic(typed) ? englishWording(typed) : null;
  const raw = clean(wording?.raw ?? typed);
  const lower = raw.toLowerCase();
  const text = lower.replace(/[a-z']+/g, correctWord);
  const command = text
    .replace(POLITE, '')
    .replace(/(?:[ ,]+(?:please|thanks|thank you))?[ .!?]*$/, '')
    .trim();
  const own = FREE_TEXT.map((p) => p.exec(command)?.[1]).find((x) => x !== undefined);
  const all = wording === null ? text : clean(wording.meaning).toLowerCase();
  const judged = own ?? all;
  const request = /^(?:(?:ok|okay|yes|hi|hello|hey|please)[ ,]*)*(?:can|could|would|will) you\b/;
  const asks = own === undefined && text.endsWith('?') && !request.test(text);
  const negative = NEGATIVE.test(judged);
  const undecided = UNDECIDED.test(judged) || /\bwhat if\b/.test(judged);
  return {
    raw,
    lower,
    text,
    command,
    ids: recordNumbers(raw),
    negative,
    undecided,
    guarded: negative || undecided || asks || QUESTION_WORD.test(judged),
  };
}

const wordsOf = (text: string): string[] => text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];

/** How many of a name's first words are in the message. "Marina" is enough for "Marina Contracting". */
function nameScore(name: string, said: ReadonlySet<string>): number {
  // Initials, as in "R. Khan", say nothing on their own.
  const words = wordsOf(name).filter((w) => w.length > 1);
  let score = 0;
  while (score < words.length && said.has(words[score] ?? '')) score++;
  return score === 1 && (words[0] ?? '').length < 3 ? 0 : score;
}

/** The items whose name the message gives best. More than one means the message is not clear. */
export function namedIn<T>(items: readonly T[], name: (item: T) => string, lower: string): T[] {
  const said = new Set(wordsOf(lower));
  const scored = items.map((item) => ({ item, score: nameScore(name(item), said) }));
  const best = Math.max(0, ...scored.map((s) => s.score));
  return best === 0 ? [] : scored.filter((s) => s.score === best).map((s) => s.item);
}

const ENTITY_WORDS: Readonly<Record<EntityCode, RegExp>> = {
  KW: /\bkuwait\b/,
  SA: /\b(saudi arabia|saudi|ksa)\b/,
  AE: /\b(uae|united arab emirates|emirates)\b/,
  QA: /\bqatar\b/,
};
const ENTITY_CODES = ['KW', 'SA', 'AE', 'QA'] as const;

/** The entity the message names, "all", or null when it names none or several. */
export function entityIn(text: string): EntityCode | 'all' | null {
  if (/\b(all (?:legal )?(?:entities|companies|countries)|whole group|the group)\b/.test(text)) {
    return 'all';
  }
  const found = ENTITY_CODES.filter((c) => ENTITY_WORDS[c].test(text));
  return found.length === 1 ? (found[0] ?? null) : null;
}

const MONTHS =
  'january february march april may june july august september october november december'.split(
    ' ',
  );

export const monthWord = (month: Month): string => MONTHS[Number(month.slice(5, 7)) - 1] ?? '';

/**
 * Whether the message asks about a time other than the reporting month or the year to date. The
 * app has no figures for it, so the rules must not answer with this month's.
 */
export function otherTime(
  text: string,
  reporting: Month,
  asOf: LocalDate,
): 'past' | 'future' | null {
  if (/\b(last|previous|prior) (week|month|year|quarter)\b|\byesterday\b/.test(text)) return 'past';
  if (/\bnext (month|year|quarter)\b/.test(text)) return 'future';
  if (/\bq[1-4]\b|\bquarter\b/.test(text)) return 'past';
  const years = text.match(/\b20\d\d\b/g) ?? [];
  if (years.some((y) => y < reporting.slice(0, 4))) return 'past';
  if (years.some((y) => y > reporting.slice(0, 4))) return 'future';
  const now = Number(asOf.slice(5, 7)) - 1;
  // "May" is left out: it is far more often a verb.
  const other = MONTHS.filter((m) => m !== 'may' && m !== monthWord(reporting)).find((m) =>
    new RegExp(`\\b${m}\\b`).test(text),
  );
  if (other === undefined) return null;
  return (MONTHS.indexOf(other) - now + 12) % 12 <= 3 ? 'future' : 'past';
}
