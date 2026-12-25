// Checks an AI rewrite of a draft before the user sees it. AI only returns text; this code decides
// whether to use it. A rewrite may not add a figure: every number in it must already be in the
// draft or the D365 facts. The user still reviews the text before anything is sent.
import { t } from '@/i18n';
import { westernDigits } from '@/i18n/bidi';
import { REPLY_MAX } from './drafts';

/** Every number in the text, as a value: "138,000.000" and "138000" are the same. */
export function numbersIn(text: string): Set<number> {
  const found = new Set<number>();
  for (const m of westernDigits(text).matchAll(/\d[\d,]*(?:\.\d+)?/g)) {
    const value = Number(m[0].replace(/,/g, ''));
    if (Number.isFinite(value)) found.add(value);
  }
  return found;
}

export type RewriteCheck =
  { readonly ok: true; readonly text: string } | { readonly ok: false; readonly reason: string };

/**
 * `output` is whatever came back. `allowed` is the draft and the facts the AI was given. Returns
 * the text to put in the draft, or the reason it is not used.
 */
export function checkRewrite(output: unknown, allowed: readonly string[]): RewriteCheck {
  if (typeof output !== 'string' || output.trim() === '') {
    return { ok: false, reason: t('emails.ai.unusable') };
  }
  const text = output.trim();
  if (text.length > REPLY_MAX) return { ok: false, reason: t('emails.ai.tooLong') };
  const known = numbersIn(allowed.join('\n'));
  const added = [...numbersIn(text)].filter((n) => !known.has(n));
  if (added.length > 0) return { ok: false, reason: t('emails.ai.newFigures') };
  return { ok: true, text };
}
