import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { brandInUse, CONFIGURED_BRANDS, type BrandId } from '@/theme/brands';
import { buildTheme, type ModeChoice } from '@/theme/buildTheme';
import { cssVariables } from '@/theme/cssVariables';
import { DARK_QUERY, useMediaQuery } from '@/theme/media';
import { PALETTES, type PaletteId } from '@/theme/palettes';
import { t } from '@/i18n';
import { directionOf, setLanguage, type Language } from '@/i18n/language';
import { AppearanceContext, type Appearance } from './appearanceContext';
import {
  editedBrand,
  loadPreferences,
  savePreferences,
  type BrandEdit,
  type Preferences,
} from './preferences';

interface Props {
  readonly children: ReactNode;
  /** Where choices are kept. Defaults to this device's local storage. */
  readonly storage?: Pick<Storage, 'getItem' | 'setItem'>;
}

function deviceStorage(): Pick<Storage, 'getItem' | 'setItem'> | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function AppearanceProvider({ children, storage }: Props) {
  const store = useMemo(() => storage ?? deviceStorage(), [storage]);
  const [preferences, setPreferences] = useState<Preferences>(() => {
    const loaded = store ? loadPreferences(store) : loadPreferences({ getItem: () => null });
    // Before the first text is shown.
    setLanguage(loaded.language);
    return loaded;
  });
  const { language } = preferences;
  const [saved, setSaved] = useState(true);
  const deviceDark = useMediaQuery(DARK_QUERY);

  const update = useCallback((change: (p: Preferences) => Preferences) => {
    setPreferences(change);
  }, []);

  // Save after each change, not on first load.
  const loaded = useRef(preferences);
  useEffect(() => {
    if (preferences === loaded.current) return;
    setSaved(store ? savePreferences(store, preferences) : false);
  }, [preferences, store]);

  const mode = preferences.mode === 'auto' ? (deviceDark ? 'dark' : 'light') : preferences.mode;
  const brandId: BrandId = preferences.brand ?? brandInUse(CONFIGURED_BRANDS);
  const brand = useMemo(
    () => editedBrand(brandId, preferences.brandEdits),
    [brandId, preferences.brandEdits],
  );
  const palette = useMemo(
    () => PALETTES.find((p) => p.id === preferences.palette) ?? null,
    [preferences.palette],
  );
  const theme = useMemo(() => buildTheme({ brand, palette, mode }), [brand, palette, mode]);

  useEffect(() => {
    const root = document.documentElement;
    for (const [name, value] of Object.entries(cssVariables(theme)))
      root.style.setProperty(name, value);
    root.dataset.mode = mode;
    root.style.colorScheme = mode;
  }, [theme, mode]);

  useEffect(() => {
    const root = document.documentElement;
    root.lang = language;
    root.dir = directionOf(language);
    document.title = t('app.title');
  }, [language]);

  const value = useMemo<Appearance>(
    () => ({
      preferences,
      language,
      mode,
      brandId,
      brand,
      theme,
      saved,
      setLanguage: (next: Language) => {
        // The page renders again after this, and then reads its text in the new language.
        setLanguage(next);
        update((p) => ({ ...p, language: next }));
      },
      setMode: (m: ModeChoice) => {
        update((p) => ({ ...p, mode: m }));
      },
      setPalette: (id: PaletteId | null) => {
        update((p) => ({ ...p, palette: id }));
      },
      setBrand: (id: BrandId) => {
        update((p) => ({ ...p, brand: id }));
      },
      editBrand: (edit: BrandEdit) => {
        update((p) => ({
          ...p,
          brandEdits: { ...p.brandEdits, [brandId]: { ...p.brandEdits[brandId], ...edit } },
        }));
      },
      resetBrand: () => {
        update((p) => {
          const brandEdits = Object.fromEntries(
            Object.entries(p.brandEdits).filter(([id]) => id !== brandId),
          );
          return { ...p, brandEdits };
        });
      },
    }),
    [preferences, language, mode, brandId, brand, theme, saved, update],
  );

  return <AppearanceContext.Provider value={value}>{children}</AppearanceContext.Provider>;
}
