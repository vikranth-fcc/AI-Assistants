// What the user chose in the presentation builder. Pure functions, so every change can be tested.
import {
  AUDIENCE_SECTIONS,
  SECTIONS,
  type Audience,
  type SectionId,
} from '@/domain/rules/presentations';
import type { EntityFilter, Period, Scope } from '@/domain/types';
import { t } from '@/i18n';
import { inLanguage, LANGUAGES } from '@/i18n/language';

export const TITLE_MAX = 60;
export const OWN_TITLE_MAX = 70;
export const OWN_POINTS_MAX = 600;
/** Points that fit on one slide. */
export const OWN_POINTS_SHOWN = 8;

export interface DeckOptions {
  readonly audience: Audience;
  readonly title: string;
  readonly entity: EntityFilter;
  readonly period: Period;
  /** Every section, in the order the user gave. */
  readonly order: readonly SectionId[];
  /** The sections that become slides. */
  readonly chosen: readonly SectionId[];
  readonly ownTitle: string;
  /** One point per line. */
  readonly ownPoints: string;
  readonly notes: boolean;
}

const defaultTitle = (audience: Audience): string =>
  audience === 'blank' ? t('deck.defaultTitle') : t(`deck.audiences.${audience}`);

/** True for a title the app wrote, in either language, so not one the user typed. */
const isDefaultTitle = (d: DeckOptions): boolean =>
  LANGUAGES.some((l) => d.title === inLanguage(l, () => defaultTitle(d.audience)));

/** The app's own title in the language in use. A title the user typed is kept. */
export const withLanguage = (d: DeckOptions): DeckOptions =>
  isDefaultTitle(d) ? { ...d, title: defaultTitle(d.audience) } : d;

const sectionsFor = (audience: Audience): Pick<DeckOptions, 'order' | 'chosen'> => {
  const chosen = AUDIENCE_SECTIONS[audience];
  return { chosen, order: [...chosen, ...SECTIONS.filter((s) => !chosen.includes(s))] };
};

export const newDeck = (scope: Scope): DeckOptions => ({
  audience: 'board',
  title: defaultTitle('board'),
  ...scope,
  ...sectionsFor('board'),
  ownTitle: '',
  ownPoints: '',
  notes: true,
});

/** Starts again with the audience's slides. A title the user typed is kept. */
export const withAudience = (d: DeckOptions, audience: Audience): DeckOptions => ({
  ...d,
  audience,
  ...sectionsFor(audience),
  title: isDefaultTitle(d) ? defaultTitle(audience) : d.title,
});

export const toggleSection = (d: DeckOptions, id: SectionId): DeckOptions => ({
  ...d,
  chosen: d.chosen.includes(id) ? d.chosen.filter((s) => s !== id) : [...d.chosen, id],
});

/** Moves a section one place up or down. */
export function moveSection(d: DeckOptions, id: SectionId, by: -1 | 1): DeckOptions {
  const from = d.order.indexOf(id);
  const other = d.order[from + by];
  if (from < 0 || other === undefined) return d;
  return { ...d, order: d.order.map((s) => (s === id ? other : s === other ? id : s)) };
}

/** The sections that become slides, in order. */
export const slideOrder = (d: DeckOptions): SectionId[] =>
  d.order.filter((s) => d.chosen.includes(s));

export const ownPoints = (d: DeckOptions): string[] =>
  d.ownPoints
    .split('\n')
    .map((p) => p.trim())
    .filter((p) => p !== '');
