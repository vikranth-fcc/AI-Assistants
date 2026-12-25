// The language in use. Text is looked up by plain functions, so the language is one value for the
// whole app. AppearanceProvider sets it and then renders the page again.

export const LANGUAGES = ['en', 'ar'] as const;
export type Language = (typeof LANGUAGES)[number];

export const isLanguage = (value: unknown): value is Language =>
  LANGUAGES.includes(value as Language);

let current: Language = 'en';

export const getLanguage = (): Language => current;

export const setLanguage = (language: Language): void => {
  current = language;
};

export const directionOf = (language: Language): 'ltr' | 'rtl' =>
  language === 'ar' ? 'rtl' : 'ltr';

/** True when lines run from right to left. */
export const isRtl = (): boolean => directionOf(current) === 'rtl';

/** Runs `make` in another language, such as a reply to an email in English on an Arabic screen. */
export function inLanguage<T>(language: Language, make: () => T): T {
  const before = current;
  current = language;
  try {
    return make();
  } finally {
    current = before;
  }
}

const ARABIC = /\p{Script=Arabic}/gu;
const LATIN = /\p{Script=Latin}/gu;

export const hasArabic = (text: string): boolean => /\p{Script=Arabic}/u.test(text);

/** The language most of a text is written in. */
export const languageOf = (text: string): Language =>
  (text.match(ARABIC)?.length ?? 0) > (text.match(LATIN)?.length ?? 0) ? 'ar' : 'en';
