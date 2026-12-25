import type { MessageKey, TranslationKey } from '@/i18n';
import type { LocalDate, Month } from '@/domain/types';

/** A value in a rule sentence. Rules pass raw values; only the display formats them. */
export type SentenceValue =
  | { readonly kind: 'money'; readonly value: number }
  | { readonly kind: 'percent'; readonly value: number; readonly decimals?: number }
  | { readonly kind: 'points'; readonly value: number }
  | { readonly kind: 'date'; readonly value: LocalDate }
  | { readonly kind: 'month'; readonly value: Month }
  | { readonly kind: 'count'; readonly value: number }
  /** Names from D365, such as an entity or vendor. Shown as plain text. */
  | { readonly kind: 'text'; readonly value: string }
  /** A word that is translated, such as a profit line. */
  | { readonly kind: 'term'; readonly key: TranslationKey };

/** A sentence written by rules: a translation key and its values, never finished text. */
export interface Sentence {
  readonly key: MessageKey;
  /** Chooses the plural form when the key has one. */
  readonly count?: number;
  readonly values: Readonly<Record<string, SentenceValue>>;
}

export const money = (value: number): SentenceValue => ({ kind: 'money', value });
export const percent = (value: number, decimals = 1): SentenceValue => ({
  kind: 'percent',
  value,
  decimals,
});
export const date = (value: LocalDate): SentenceValue => ({ kind: 'date', value });
export const month = (value: Month): SentenceValue => ({ kind: 'month', value });
export const count = (value: number): SentenceValue => ({ kind: 'count', value });
export const text = (value: string): SentenceValue => ({ kind: 'text', value });
export const term = (key: TranslationKey): SentenceValue => ({ kind: 'term', key });
