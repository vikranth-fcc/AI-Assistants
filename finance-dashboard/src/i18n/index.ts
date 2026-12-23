import en from './en.json';

export type TranslationKey = keyof typeof en;

const strings: Record<TranslationKey, string> = en;

/** Returns the English text for a key. Arabic is added in step 10. */
export function t(key: TranslationKey): string {
  return strings[key];
}
