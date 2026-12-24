import type { ActivityEntry } from '@/domain/types';
import { t } from '@/i18n';

/** The result column. An entry that a later undo reversed shows as undone. */
export function resultText(entry: ActivityEntry, undone: ReadonlySet<string>): string {
  if (entry.outcome === 'done' && undone.has(entry.id)) return t('activity.outcome.undone');
  switch (entry.outcome) {
    case 'done':
      return t('activity.outcome.done');
    case 'cancelled':
      return t('activity.outcome.cancelled');
    case 'refused':
      return t('activity.outcome.refused', { reason: entry.reason ?? '' });
    case 'failed':
      return t('activity.outcome.failed', { reason: entry.reason ?? '' });
  }
}

export const undoneIds = (entries: readonly ActivityEntry[]): ReadonlySet<string> =>
  new Set(entries.flatMap((e) => (e.undoes === null ? [] : [e.undoes])));

/** "2026-12-23T14:05" as "23 Dec, 14:05". */
export function timeText(at: string): string {
  const [date = '', time = ''] = at.split('T');
  const [, month = '1', day = '1'] = date.split('-');
  const name = new Date(2000, Number(month) - 1, 1).toLocaleString('en-GB', { month: 'short' });
  return `${String(Number(day))} ${name}, ${time}`;
}
