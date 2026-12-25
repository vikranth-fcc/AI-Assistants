// Arabic for the assistant's rules. A message in Arabic is turned into the English wording the
// rules already know, word by word, and then takes the same path. So every guard on "do not",
// "should I" and changes that are never possible works in both languages. No AI.
import { westernDigits, withoutMarks } from '@/i18n/bidi';
import ar from '@/i18n/ar.json';
import dataAr from '@/i18n/dataText.ar.json';
import en from '@/i18n/en.json';
import { WORDS } from './arabicWords';

/** One spelling for letters people write in several ways. */
const plain = (text: string): string =>
  text
    .replace(/[\u064b-\u065f\u0670\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي');

const wordsIn = (text: string): string[] => plain(text).split(/\s+/).filter(Boolean);

/** Words that start with "ال" but not as "the". */
const WHOLE = new Set(['الان', 'الذي', 'التي', 'الذين']);

/** Without "ال", so "الفاتورة" and "فاتورة" are one word. */
const stem = (word: string): string =>
  word.startsWith('ال') && word.length > 3 && !WHOLE.has(word) ? word.slice(2) : word;

/** The word itself, then without the letters Arabic joins to the front: and, so, by, for, the. */
function forms(word: string): string[] {
  const found = [word, stem(word)];
  const joined = /^[وف](?=.{3})/.test(word) ? [word, word.slice(1)] : [word];
  for (const w of joined) {
    found.push(w, stem(w));
    if (/^لل.{2}/.test(w)) found.push(w.slice(2));
    if (/^[بلك].{3}/.test(w)) found.push(w.slice(1), stem(w.slice(1)));
  }
  return [...new Set(found)];
}

interface Phrase {
  readonly words: readonly string[];
  readonly english: string;
}

const phrase = (arabic: string, english: string): Phrase => ({
  words: wordsIn(arabic).map(stem),
  english,
});

const REPORT = 'reports.names.';
const english: Readonly<Record<string, string>> = en;

/** Names on the screens: reports, departments, tasks and entities. */
const NAMES: readonly Phrase[] = [
  ...Object.entries(ar).flatMap(([key, name]) =>
    key.startsWith(REPORT) ? [phrase(name, english[key] ?? '')] : [],
  ),
  ...Object.entries(dataAr).map(([name, arabic]) => phrase(arabic.replace(/،/g, ' '), name)),
];

/** Every phrase by its first word, the longest first. The word list comes before the names. */
const PHRASES: ReadonlyMap<string, readonly Phrase[]> = (() => {
  const byWord = new Map<string, Phrase[]>();
  const all = [
    ...Object.entries(WORDS.phrases).flatMap(([to, from]) => from.map((x) => phrase(x, to))),
    ...NAMES,
  ];
  for (const p of all) {
    const [first = ''] = p.words;
    byWord.set(first, [...(byWord.get(first) ?? []), p]);
  }
  for (const list of byWord.values()) list.sort((a, b) => b.words.length - a.words.length);
  return byWord;
})();

/** Words with another meaning at the start of the message, or after "please" or "can you". */
const lookup = (words: Readonly<Record<string, readonly string[]>>): ReadonlyMap<string, string> =>
  new Map(Object.entries(words).flatMap(([to, from]) => from.map((x) => [plain(x), to] as const)));
const FIRST = lookup(WORDS.first);
const AFTER_MODAL = lookup(WORDS.afterModal);

const MODAL =
  /(?:^|\s)(?:please|can you|can i|could you|i want|i want you|i need|how do i|should i|do not|not|cannot|without|stop|avoid|never)$/;

const ARABIC_WORD = /^[\u0620-\u064a\u066e-\u06d3]+$/;

/** The English wording, with every word the list does not know left as it is. */
function translate(text: string): string {
  const tokens = plain(text).match(/[\u0620-\u064a\u066e-\u06d3]+|\s+|[^\s\u0620-\u064a]+/g) ?? [];
  // Places of the words, so a phrase can be compared across the spaces between them.
  const parts = tokens.filter((x) => x.trim() !== '');
  const out: string[] = [];
  let i = 0;
  while (i < parts.length) {
    const word = parts[i] ?? '';
    if (!ARABIC_WORD.test(word)) {
      out.push(word);
      i++;
      continue;
    }
    const before = out.join(' ');
    const starts = /^(?:(?:please|hello|yes|ok|now|then|and)\b[ ,.!]*)*$/.test(before);
    const options = forms(word);
    let best: Phrase | null = null;
    for (const f of options) {
      const match = (PHRASES.get(f) ?? []).find((p) =>
        p.words.every((w, n) => n === 0 || forms(parts[i + n] ?? '').includes(w)),
      );
      if (match && match.words.length > (best?.words.length ?? 0)) best = match;
    }
    const verb =
      (starts ? options.map((f) => FIRST.get(f)).find((x) => x !== undefined) : undefined) ??
      (starts || MODAL.test(before)
        ? options.map((f) => AFTER_MODAL.get(f)).find((x) => x !== undefined)
        : undefined);
    if (verb !== undefined && ((best?.words.length ?? 0) < 2 || best?.english === 'month end')) {
      out.push(verb);
      i++;
    } else if (best) {
      out.push(best.english);
      i += best.words.length;
    } else {
      out.push(word);
      i++;
    }
  }
  return out
    .join(' ')
    .replace(/\s+([,.;:?!])/g, '$1')
    .replace(
      /\b(can you|can i|please|i want|i want you|i need|how do i|should i|do not) to\b/g,
      (_, m) => (m === 'i want' || m === 'i need' ? `${String(m)} to` : String(m)),
    )
    .replace(/\s+/g, ' ')
    .trim();
}

const VERBATIM = /\ue000(\d+)\ue001/g;

/** "1,200 د.ك" and "75 ألف دينار" the way the rules read an amount. */
const amounts = (text: string): string =>
  text
    .replace(
      /(\d[\d,]*(?:\.\d+)?)\s*(ألفا?|الفا?|ألفًا|آلاف|مليون|ملايين)?\s*(?:د\.\s?ك\.?|دينارا?(?:ًا)?(?:\s+كويتي(?:ا|ًا)?)?|دنانير)/g,
      (_, n: string, unit?: string) => `KWD ${n}${unit === undefined ? '' : ` ${unit}`}`,
    )
    .replace(/(?:د\.\s?ك\.?)\s*(?=\d)/g, 'KWD ');

const REJECT = /^\s*(?:(?:من فضلك|لو سمحت|رجاءً?|يرجى|نعم)[،,\s]*)*(?:ارفض|إرفض|أرفض|رفض)/;
const APPROVE = /^\s*(?:(?:من فضلك|لو سمحت|رجاءً?|يرجى|نعم)[،,\s]*)*(?:وافق|وافقي|اعتمد|الموافقة)/;
const JOURNAL = /يومية|دفتر|قيد/;
const PLACE = '(?:لل|ل|في\\s+ال|في\\s+|بال)(?:كويت|سعودي[ةه]|[إا]مارات|قطر)';
const ACCOUNT_END = `(?=\\s*(?:[,،;؛]|$|KWD|\\s(?:و?(?:ال)?(?:دائن|مدين)|بمبلغ|بقيمة|المبلغ|مبلغ|${PLACE})(?=[\\s:،]|$)))`;

export interface EnglishWording {
  /** For the rules to read. The user's own text, such as a reason, stays as it was typed. */
  readonly raw: string;
  /** Everything in English wording, to see whether the message is negative or uncertain. */
  readonly meaning: string;
}

/** Turns a message in Arabic, or partly in Arabic, into English wording. */
export function englishWording(typed: string): EnglishWording {
  const own: string[] = [];
  const keep = (text: string): string => {
    own.push(text.trim());
    return ` \ue000${String(own.length - 1)}\ue001 `;
  };
  let text = westernDigits(withoutMarks(typed));
  if (REJECT.test(text) || APPROVE.test(text)) {
    text = text.replace(
      /(^|\s)(?:و?ذلك\s+)?(?:(?:لأن|لان|بسبب|والسبب|السبب|سبب)\s*:?\s+|(?=(?:لأن|لان)[هاكمن]+\s))(.+)$/s,
      (_, start: string, reason: string) => `${start} because ${keep(reason)}`,
    );
  } else if (JOURNAL.test(text) && /مدين|دائن/.test(text)) {
    text = text.replace(
      /(^|[\s،,])(?:و)?(?:الوصف|وصف|البيان|بيان)\s*:?\s+(.+)$/s,
      (_, start: string, description: string) => `${start} description ${keep(description)}`,
    );
    text = amounts(text);
    for (const [side, word] of [
      ['مدين', 'debit'],
      ['دائن', 'credit'],
    ] as const) {
      text = text.replace(
        new RegExp(`(^|[\\s،,:])(?:و)?(?:ال)?${side}(?:ًا|اً|ا)?\\s*:?\\s+(.+?)${ACCOUNT_END}`, 's'),
        (_, start: string, account: string) => `${start} ${word} ${keep(account)}`,
      );
    }
  } else {
    // "راسل المشتري بخصوص PV-20917: ...": what follows the colon is the message itself.
    text = text.replace(/^([^:]*المشتري[^:]*):\s*(.+)$/s, (_, start: string, message: string) => {
      return `${start}: ${keep(message)}`;
    });
  }
  const wording = translate(amounts(text).replace(/؟/g, '?').replace(/،/g, ',').replace(/؛/g, ';'));
  const fill = (make: (text: string) => string): string =>
    wording
      .replace(VERBATIM, (_, i: string) => make(own[Number(i)] ?? ''))
      .replace(/\s+/g, ' ')
      .trim();
  return {
    raw: fill((x) => x),
    meaning: fill((x) => translate(x.replace(/؟/g, '?').replace(/،/g, ','))),
  };
}
