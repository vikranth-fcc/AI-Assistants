import en from './en.json';

export type TranslationKey = keyof typeof en;

/** Base of a key with plural forms: "rules.cash.above" for "rules.cash.above.one" and ".other". */
export type PluralKey = {
  [K in TranslationKey]: K extends `${infer Base}.other` ? Base : never;
}[TranslationKey];

export type MessageKey = TranslationKey | PluralKey;

const strings: Readonly<Record<string, string>> = en;
const plurals = new Intl.PluralRules('en');

const fill = (text: string, values: Readonly<Record<string, string>>): string =>
  text.replace(/\{(\w+)\}/g, (match, name: string) => values[name] ?? match);

/** Returns the English text for a key, with {placeholders} filled. Arabic is added in step 10. */
export function t(key: TranslationKey, values: Readonly<Record<string, string>> = {}): string {
  return fill(strings[key] ?? key, values);
}

/** Like t(), choosing the plural form for `count`. */
export function tPlural(
  key: PluralKey,
  count: number,
  values: Readonly<Record<string, string>> = {},
): string {
  const text = strings[`${key}.${plurals.select(count)}`] ?? strings[`${key}.other`] ?? key;
  return fill(text, values);
}

export const isPluralKey = (key: MessageKey): key is PluralKey => !(key in strings);
