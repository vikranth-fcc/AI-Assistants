import ar from './ar.json';
import { isolate } from './bidi';
import dataAr from './dataText.ar.json';
import en from './en.json';
import { getLanguage, type Language } from './language';

export type TranslationKey = keyof typeof en;

/** Base of a key with plural forms: "rules.cash.above" for "rules.cash.above.one" and ".other". */
export type PluralKey = {
  [K in TranslationKey]: K extends `${infer Base}.other` ? Base : never;
}[TranslationKey];

export type MessageKey = TranslationKey | PluralKey;

const STRINGS: Readonly<Record<Language, Readonly<Record<string, string>>>> = { en, ar };
/** Arabic has six plural forms, English two. A form that is missing uses "other". */
const PLURALS: Readonly<Record<Language, Intl.PluralRules>> = {
  en: new Intl.PluralRules('en'),
  ar: new Intl.PluralRules('ar'),
};

const DATA_TEXT: ReadonlyMap<string, string> = new Map(Object.entries(dataAr));

/**
 * Text that comes with the data, such as a department or a task name. Only the known sample texts
 * have a translation. Anything else, such as a vendor's name, is shown as it was written.
 */
export const dataText = (value: string): string =>
  getLanguage() === 'ar' ? (DATA_TEXT.get(value) ?? value) : value;

const fill = (text: string, values: Readonly<Record<string, string>>): string => {
  const arabic = getLanguage() === 'ar';
  return text.replace(/\{(\w+)\}/g, (match, name: string) => {
    const value = values[name];
    if (value === undefined) return match;
    return arabic ? isolate(dataText(value)) : value;
  });
};

/** Returns the text for a key in the language in use, with {placeholders} filled. */
export function t(key: TranslationKey, values: Readonly<Record<string, string>> = {}): string {
  return fill(STRINGS[getLanguage()][key] ?? en[key], values);
}

/** Like t(), choosing the plural form for `count`. */
export function tPlural(
  key: PluralKey,
  count: number,
  values: Readonly<Record<string, string>> = {},
): string {
  const language = getLanguage();
  const strings = STRINGS[language];
  const form = PLURALS[language].select(count);
  return fill(strings[`${key}.${form}`] ?? strings[`${key}.other`] ?? key, values);
}

export const isPluralKey = (key: MessageKey): key is PluralKey => !(key in en);

/** "PO-7731, PO-7742", with the comma of the language in use. */
export const listText = (values: readonly string[]): string =>
  values
    .map((v) => (getLanguage() === 'ar' ? isolate(dataText(v)) : v))
    .join(t('common.listSeparator'));
