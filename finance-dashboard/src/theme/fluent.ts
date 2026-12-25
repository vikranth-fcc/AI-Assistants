// Theme tokens for Fluent UI components.
import {
  createDarkTheme,
  createLightTheme,
  type BrandVariants,
  type Theme,
} from '@fluentui/react-components';
import type { ThemeTokens } from './buildTheme';
import { mix } from './contrast';
import { fontStack } from './cssVariables';

const SHADES = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 110, 120, 130, 140, 150, 160] as const;

/** Fluent's 16-step brand ramp: shade 80 is the colour, lower shades darker, higher shades lighter. */
export function brandRamp(colour: string): BrandVariants {
  const ramp: Partial<Record<(typeof SHADES)[number], string>> = {};
  for (const shade of SHADES) {
    const step = shade / 10 - 8;
    ramp[shade] =
      step < 0
        ? mix(colour, '#000000', (-step / 8) * 0.85)
        : mix(colour, '#ffffff', (step / 8) * 0.9);
  }
  return ramp as BrandVariants;
}

export function fluentTheme(t: ThemeTokens): Theme {
  const ramp = brandRamp(t.accent);
  const base = t.mode === 'light' ? createLightTheme(ramp) : createDarkTheme(ramp);
  // Hover and pressed move away from the text colour, so text on the button stays readable.
  const shift = t.onAccent === '#ffffff' ? '#000000' : '#ffffff';
  return {
    ...base,
    fontFamilyBase: fontStack(t.font),
    colorNeutralForeground1: t.ink,
    colorNeutralForeground2: t.ink,
    colorNeutralForeground3: t.mute,
    colorNeutralForeground4: t.mute,
    colorNeutralBackground1: t.panel,
    colorNeutralStroke1: t.line,
    colorBrandBackground: t.accent,
    colorBrandBackgroundHover: mix(t.accent, shift, 0.1),
    colorBrandBackgroundPressed: mix(t.accent, shift, 0.2),
    colorBrandBackgroundSelected: mix(t.accent, shift, 0.15),
    colorCompoundBrandBackground: t.accent,
    colorCompoundBrandBackgroundHover: mix(t.accent, shift, 0.1),
    colorCompoundBrandBackgroundPressed: mix(t.accent, shift, 0.2),
    colorNeutralForegroundOnBrand: t.onAccent,
    colorBrandForeground1: t.accentText,
    colorBrandForeground2: t.accentText,
    colorBrandForegroundLink: t.accentText,
    colorBrandForegroundLinkHover: t.accentText,
    colorCompoundBrandForeground1: t.accentText,
    colorCompoundBrandStroke: t.accentText,
    colorStrokeFocus2: t.accentText,
    colorPaletteGreenForeground1: t.good,
    colorPaletteRedForeground1: t.bad,
    colorPaletteMarigoldForeground1: t.warning,
  };
}
