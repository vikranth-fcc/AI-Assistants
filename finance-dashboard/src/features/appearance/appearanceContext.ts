import { createContext, useContext } from 'react';
import type { Brand, BrandId } from '@/theme/brands';
import type { Mode, ModeChoice, ThemeTokens } from '@/theme/buildTheme';
import type { PaletteId } from '@/theme/palettes';
import type { Language } from '@/i18n/language';
import type { BrandEdit, Preferences } from './preferences';

export interface Appearance {
  readonly preferences: Preferences;
  readonly language: Language;
  /** The mode in use, after "automatic" follows the device. */
  readonly mode: Mode;
  readonly brandId: BrandId;
  /** The brand in use, with the user's edits. */
  readonly brand: Brand;
  readonly theme: ThemeTokens;
  /** False when the device refused to save the last change. */
  readonly saved: boolean;
  readonly setLanguage: (language: Language) => void;
  readonly setMode: (mode: ModeChoice) => void;
  readonly setPalette: (palette: PaletteId | null) => void;
  readonly setBrand: (brand: BrandId) => void;
  readonly editBrand: (edit: BrandEdit) => void;
  readonly resetBrand: () => void;
}

export const AppearanceContext = createContext<Appearance | null>(null);

export function useAppearance(): Appearance {
  const value = useContext(AppearanceContext);
  if (!value) throw new Error('useAppearance must be used inside AppearanceProvider');
  return value;
}
