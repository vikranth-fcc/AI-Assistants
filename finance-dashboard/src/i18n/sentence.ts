import type { Sentence, SentenceValue } from '@/domain/rules/sentence';
import {
  formatDate,
  formatDays,
  formatMoney,
  formatMonth,
  formatPercent,
  formatPoints,
} from './format';
import { isPluralKey, t, tPlural } from './index';

function formatValue(v: SentenceValue): string {
  switch (v.kind) {
    case 'money':
      return formatMoney(v.value);
    case 'percent':
      return formatPercent(v.value, v.decimals === undefined ? {} : { decimals: v.decimals });
    case 'points':
      return formatPoints(v.value);
    case 'date':
      return formatDate(v.value);
    case 'month':
      return formatMonth(v.value, false);
    case 'count':
      return formatDays(v.value);
    case 'text':
      return v.value;
    case 'term':
      return t(v.key);
  }
}

/** Turns a rule sentence into display text. Values are formatted here, never in the rules. */
export function renderSentence(s: Sentence): string {
  const values = Object.fromEntries(Object.entries(s.values).map(([k, v]) => [k, formatValue(v)]));
  if (isPluralKey(s.key)) {
    const count = s.count ?? 0;
    return tPlural(s.key, count, { count: formatDays(count), ...values });
  }
  return t(s.key, values);
}
