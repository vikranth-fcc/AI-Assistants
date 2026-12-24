// Personal appearance choices, saved on this device until user preferences move to Dataverse.
// Everything read back is checked, because stored data can be old, edited or corrupt.
import { BRANDS, isBrandId, type Brand, type BrandId } from '@/theme/brands';
import type { ModeChoice } from '@/theme/buildTheme';
import { isHexColour } from '@/theme/contrast';
import { isLanguage, type Language } from '@/i18n/language';
import { isPaletteId, type PaletteId } from '@/theme/palettes';

export const STORAGE_KEY = 'finance-dashboard.appearance.v1';
export const NAME_MAX_LENGTH = 40;

/** A user's own changes to a brand, kept on their device. */
export interface BrandEdit {
  readonly name?: string;
  readonly main?: string;
  readonly accent?: string;
  readonly logo?: string;
}

export interface Preferences {
  readonly language: Language;
  readonly mode: ModeChoice;
  /** Null means the brand colours. */
  readonly palette: PaletteId | null;
  /** Null means the brand order decides. */
  readonly brand: BrandId | null;
  readonly brandEdits: Readonly<Partial<Record<BrandId, BrandEdit>>>;
}

export const DEFAULT_PREFERENCES: Preferences = Object.freeze({
  language: 'en',
  mode: 'light',
  palette: null,
  brand: null,
  brandEdits: Object.freeze({}),
});

const LOGO_DATA_URL = /^data:image\/(png|jpeg|svg\+xml);base64,[A-Za-z0-9+/]+=*$/;

export const isLogoDataUrl = (value: unknown): value is string =>
  typeof value === 'string' && LOGO_DATA_URL.test(value);

const isMode = (value: unknown): value is ModeChoice =>
  value === 'light' || value === 'dark' || value === 'auto';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

function readEdit(value: unknown): BrandEdit | null {
  if (!isRecord(value)) return null;
  const edit: { name?: string; main?: string; accent?: string; logo?: string } = {};
  if (typeof value.name === 'string' && value.name.trim() !== '') {
    edit.name = value.name.trim().slice(0, NAME_MAX_LENGTH);
  }
  if (typeof value.main === 'string' && isHexColour(value.main))
    edit.main = value.main.toLowerCase();
  if (typeof value.accent === 'string' && isHexColour(value.accent))
    edit.accent = value.accent.toLowerCase();
  if (isLogoDataUrl(value.logo)) edit.logo = value.logo;
  return Object.keys(edit).length > 0 ? edit : null;
}

/** Reads stored preferences. Anything missing or not valid falls back to the default. */
export function parsePreferences(raw: string | null): Preferences {
  if (raw === null) return DEFAULT_PREFERENCES;
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return DEFAULT_PREFERENCES;
  }
  if (!isRecord(data)) return DEFAULT_PREFERENCES;
  const brandEdits: Partial<Record<BrandId, BrandEdit>> = {};
  if (isRecord(data.brandEdits)) {
    for (const [id, value] of Object.entries(data.brandEdits)) {
      const edit = readEdit(value);
      if (isBrandId(id) && edit) brandEdits[id] = edit;
    }
  }
  return {
    language: isLanguage(data.language) ? data.language : DEFAULT_PREFERENCES.language,
    mode: isMode(data.mode) ? data.mode : DEFAULT_PREFERENCES.mode,
    palette: isPaletteId(data.palette) ? data.palette : null,
    brand: isBrandId(data.brand) ? data.brand : null,
    brandEdits,
  };
}

export function loadPreferences(storage: Pick<Storage, 'getItem'>): Preferences {
  try {
    return parsePreferences(storage.getItem(STORAGE_KEY));
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

/** Returns false when the device refuses to save, for example when storage is full. */
export function savePreferences(
  storage: Pick<Storage, 'setItem'>,
  preferences: Preferences,
): boolean {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(preferences));
    return true;
  } catch {
    return false;
  }
}

/** A brand with the user's own edits applied. */
export function editedBrand(id: BrandId, edits: Preferences['brandEdits']): Brand {
  const base = BRANDS[id];
  const edit = edits[id];
  return edit ? { ...base, ...edit } : base;
}
