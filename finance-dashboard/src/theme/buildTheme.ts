// Builds every colour the app uses from a brand, an optional palette and a mode.
// Colours that fail the contrast limits are corrected here, so components never need to check.
import { BRANDS, type Brand, type FontName } from './brands';
import {
  CHART_CONTRAST,
  contrast,
  fitContrast,
  mix,
  over,
  TEXT_CONTRAST,
  textOn,
} from './contrast';
import { PALETTES, type Palette } from './palettes';

export type Mode = 'light' | 'dark';
export type ModeChoice = Mode | 'auto';

/** Fixed per mode, the same in every brand: good, warning and bad always mean the same. */
const BASE = {
  light: {
    page: '#fbfaf7',
    panel: '#ffffff',
    glassTint: '#ffffff',
    glassAlpha: 0.58,
    paneAlpha: 0.55,
    ink: '#101827',
    mute: '#465066',
    line: '#cfd8e6',
    good: '#0a7a22',
    warning: '#8a5a00',
    bad: '#c02a2b',
    grey: '#a9b1b7',
    heroBase: '#ffffff',
    heroInk: '#14202e',
    cast: '#2b4160',
  },
  dark: {
    page: '#0d1422',
    panel: '#141b2b',
    glassTint: '#1a243a',
    glassAlpha: 0.55,
    paneAlpha: 0.09,
    ink: '#eef2f8',
    mute: '#b3bdcd',
    line: '#344057',
    good: '#4cc866',
    warning: '#f5bd4a',
    bad: '#ff8080',
    grey: '#6d7882',
    heroBase: '#070c18',
    heroInk: '#eef2f8',
    cast: '#000000',
  },
} as const;

export interface ChartColours {
  readonly background: string;
  /** The one colour that carries actual figures. */
  readonly main: string;
  /** Budget and other comparison figures. */
  readonly grey: string;
  readonly good: string;
  readonly bad: string;
  readonly ink: string;
  readonly mute: string;
  readonly line: string;
  /** Light to dark steps of one colour, for not due → over 90 days. */
  readonly ageing: readonly string[];
}

export interface SlideColours {
  /** The cover's background, and its text. */
  readonly brand: string;
  readonly onBrand: string;
  /** Slide titles, in the brand colour, on the white slide. */
  readonly title: string;
  /** Text, lines and chart marks on the white slide. */
  readonly chart: ChartColours;
}

export interface ThemeTokens {
  readonly mode: Mode;
  readonly font: FontName;
  readonly page: string;
  readonly panel: string;
  /** Glass panel: tint and opacity. Solid `panel` is used when transparency is reduced. */
  readonly glass: { readonly tint: string; readonly alpha: number };
  readonly line: string;
  readonly ink: string;
  readonly mute: string;
  readonly good: string;
  readonly warning: string;
  readonly bad: string;
  /** Logo tile and other solid brand areas. */
  readonly brand: string;
  readonly onBrand: string;
  /** Button and selected-control background, and its text. */
  readonly accent: string;
  readonly onAccent: string;
  /** The accent used as text, links and focus rings on panels. */
  readonly accentText: string;
  /** Raw colours for the soft page backdrop. */
  readonly backdrop: { readonly main: string; readonly accent: string; readonly warm: string };
  readonly shadow: string;
  /** The headline area: a pale tint with dark text in light mode. */
  readonly hero: {
    readonly start: string;
    readonly end: string;
    readonly pane: { readonly tint: string; readonly alpha: number };
    readonly ink: string;
    readonly mute: string;
    readonly chart: ChartColours;
  };
  readonly chart: ChartColours;
  /** Presentations use the brand colours, never the personal palette or dark mode. */
  readonly slide: SlideColours;
}

/** Corrects `colour` until it reaches `ratio` against every background. */
export function fitAll(colour: string, backgrounds: readonly string[], ratio: number): string {
  let c = colour;
  for (let pass = 0; pass < 6; pass++) {
    const failing = backgrounds.find((b) => contrast(c, b) < ratio);
    if (failing === undefined) return c;
    c = fitContrast(c, failing, ratio);
  }
  return c;
}

/** Background colours text may sit on, for the page and its glass panels. */
export function surfaces(t: Pick<ThemeTokens, 'page' | 'panel' | 'glass' | 'backdrop'>): string[] {
  // The backdrop is the page tinted with the brand colours (see app.css). Glass panels let it through.
  const tints = [
    t.page,
    over(t.backdrop.main, 0.2, t.page),
    over(t.backdrop.accent, 0.22, t.page),
    over(t.backdrop.warm, 0.38, t.page),
  ];
  return [t.panel, ...tints, ...tints.map((b) => over(t.glass.tint, t.glass.alpha, b))];
}

function chartColours(
  background: string,
  backgrounds: readonly string[],
  accent: string,
  b: (typeof BASE)[Mode],
  ink: string,
  mute: string,
): ChartColours {
  const main = fitAll(accent, backgrounds, CHART_CONTRAST);
  const strongest = fitAll(ink, backgrounds, CHART_CONTRAST);
  return {
    background,
    main,
    grey: fitAll(b.grey, backgrounds, CHART_CONTRAST),
    good: fitAll(b.good, backgrounds, CHART_CONTRAST),
    bad: fitAll(b.bad, backgrounds, CHART_CONTRAST),
    ink,
    mute,
    line: b.line,
    ageing: [0, 0.18, 0.36, 0.54, 0.72].map((s) => mix(main, strongest, s)),
  };
}

/** A solid colour that white or dark text can sit on at 4.5:1; darkened if neither can. */
export function solidArea(colour: string): string {
  if (contrast(textOn(colour), colour) >= TEXT_CONTRAST) return colour;
  return fitContrast(colour, '#ffffff', TEXT_CONTRAST + 0.05);
}

function baseSurfaces(mode: Mode, colours: Pick<Palette, 'main' | 'accent' | 'warm'>): string[] {
  const b = BASE[mode];
  return surfaces({
    page: b.page,
    panel: b.panel,
    glass: { tint: b.glassTint, alpha: b.glassAlpha },
    backdrop: colours,
  });
}

type StatusColours = Pick<ThemeTokens, 'good' | 'warning' | 'bad'>;
const statusCache = new Map<Mode, StatusColours>();

/**
 * Good, warning and bad are the same in every brand and palette: they are fitted once against the
 * panels of every built-in brand and palette.
 */
export function statusColours(mode: Mode): StatusColours {
  const cached = statusCache.get(mode);
  if (cached) return cached;
  const all = [...Object.values(BRANDS), ...PALETTES].flatMap((c) => baseSurfaces(mode, c));
  const b = BASE[mode];
  const result = {
    good: fitAll(b.good, all, TEXT_CONTRAST),
    warning: fitAll(b.warning, all, TEXT_CONTRAST),
    bad: fitAll(b.bad, all, TEXT_CONTRAST),
  };
  statusCache.set(mode, result);
  return result;
}

export interface ThemeInput {
  readonly brand: Brand;
  /** Null means the brand colours. */
  readonly palette: Palette | null;
  readonly mode: Mode;
}

export function buildTheme({ brand, palette, mode }: ThemeInput): ThemeTokens {
  const b = BASE[mode];
  const colours = palette ?? brand;
  const backdrop = { main: colours.main, accent: colours.accent, warm: colours.warm };
  const base = {
    page: b.page,
    panel: b.panel,
    glass: { tint: b.glassTint, alpha: b.glassAlpha },
    backdrop,
  };
  const all = baseSurfaces(mode, backdrop);

  const ink = fitAll(b.ink, all, TEXT_CONTRAST);
  const mute = fitAll(b.mute, all, TEXT_CONTRAST);

  // Buttons and the logo tile keep their colour if white or dark text reads on it.
  const accent = solidArea(colours.accent);
  const brandArea = solidArea(colours.main);
  // Only hand-picked brand colours can make the shared status colours fail; correct them then.
  const status = statusColours(mode);

  // Headline area: light mode is a pale tint of the brand, with dark text.
  const heroStart =
    mode === 'light' ? mix(colours.main, b.heroBase, 0.87) : mix(colours.main, b.heroBase, 0.5);
  const heroEnd =
    mode === 'light'
      ? mix(colours.warm, b.heroBase, 0.72)
      : mix(mix(colours.main, colours.accent, 0.45), b.heroBase, 0.45);
  const heroMid = mix(heroStart, heroEnd, 0.5);
  const paneTint = '#ffffff';
  const heroGround = [heroStart, heroMid, heroEnd];
  const heroAll = [...heroGround, ...heroGround.map((g) => over(paneTint, b.paneAlpha, g))];
  const heroInk = fitAll(
    mode === 'light' ? b.heroInk : textOn(heroStart, '#14202e'),
    heroAll,
    TEXT_CONTRAST,
  );
  const heroMute = fitAll(mix(heroStart, heroInk, 0.84), heroAll, TEXT_CONTRAST);

  const slideBrand = solidArea(brand.main);
  const slidePage = BASE.light.panel;
  const slideColours: SlideColours = {
    brand: slideBrand,
    onBrand: textOn(slideBrand),
    title: fitAll(brand.main, [slidePage], TEXT_CONTRAST),
    chart: chartColours(
      slidePage,
      [slidePage],
      brand.accent,
      BASE.light,
      BASE.light.ink,
      BASE.light.mute,
    ),
  };

  return {
    mode,
    font: brand.font,
    ...base,
    line: b.line,
    ink,
    mute,
    good: fitAll(status.good, all, TEXT_CONTRAST),
    warning: fitAll(status.warning, all, TEXT_CONTRAST),
    bad: fitAll(status.bad, all, TEXT_CONTRAST),
    brand: brandArea,
    onBrand: textOn(brandArea),
    accent,
    onAccent: textOn(accent),
    accentText: fitAll(colours.accent, all, TEXT_CONTRAST),
    shadow: b.cast,
    hero: {
      start: heroStart,
      end: heroEnd,
      pane: { tint: paneTint, alpha: b.paneAlpha },
      ink: heroInk,
      mute: heroMute,
      chart: chartColours(heroStart, heroAll, colours.accent, b, heroInk, heroMute),
    },
    chart: chartColours(b.panel, all, colours.accent, b, ink, mute),
    slide: slideColours,
  };
}
