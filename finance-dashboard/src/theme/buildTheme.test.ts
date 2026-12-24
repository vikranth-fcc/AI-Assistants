import { BRAND_ORDER, BRANDS, brandInUse } from './brands';
import { buildTheme, surfaces, type Mode } from './buildTheme';
import { CHART_CONTRAST, contrast, over, TEXT_CONTRAST } from './contrast';
import { PALETTES, type Palette } from './palettes';

const MODES: readonly Mode[] = ['light', 'dark'];

/** Palettes, plus colours a user might pick by hand, which the theme must still correct. */
const EXTREMES: readonly Palette[] = [
  { id: 'gulf', name: 'Yellow', main: '#ffff00', accent: '#ffee00', warm: '#ffffaa' },
  { id: 'gulf', name: 'Black', main: '#000000', accent: '#000000', warm: '#000000' },
  { id: 'gulf', name: 'White', main: '#ffffff', accent: '#ffffff', warm: '#ffffff' },
  { id: 'gulf', name: 'Mid grey', main: '#777777', accent: '#808080', warm: '#7a7a7a' },
];

const cases = MODES.flatMap((mode) => [
  ...BRAND_ORDER.map((id) => ({
    label: `${id} brand, ${mode}`,
    brand: BRANDS[id],
    palette: null,
    mode,
  })),
  ...[...PALETTES, ...EXTREMES].map((palette) => ({
    label: `${palette.name} palette, ${mode}`,
    brand: BRANDS.default,
    palette,
    mode,
  })),
]);

function lowest(colour: string, backgrounds: readonly string[]): number {
  return Math.min(...backgrounds.map((b) => contrast(colour, b)));
}

describe.each(cases)('$label', ({ brand, palette, mode }) => {
  const t = buildTheme({ brand, palette, mode });
  const panels = surfaces(t);
  const heroGround = [t.hero.start, t.hero.end];
  const hero = [
    ...heroGround,
    ...heroGround.map((g) => over(t.hero.pane.tint, t.hero.pane.alpha, g)),
  ];

  it.each(['ink', 'mute', 'good', 'warning', 'bad', 'accentText'] as const)(
    '%s text reaches 4.5:1 on every panel and the solid panel',
    (key) => {
      expect(lowest(t[key], [...panels, t.panel])).toBeGreaterThanOrEqual(TEXT_CONTRAST);
    },
  );

  it('text on the accent and the brand reaches 4.5:1', () => {
    expect(contrast(t.onAccent, t.accent)).toBeGreaterThanOrEqual(TEXT_CONTRAST);
    expect(contrast(t.onBrand, t.brand)).toBeGreaterThanOrEqual(TEXT_CONTRAST);
  });

  it('headline text reaches 4.5:1 across the headline area', () => {
    expect(lowest(t.hero.ink, hero)).toBeGreaterThanOrEqual(TEXT_CONTRAST);
    expect(lowest(t.hero.mute, hero)).toBeGreaterThanOrEqual(TEXT_CONTRAST);
  });

  it('chart marks reach 3:1 on panels and in the headline area', () => {
    for (const key of ['main', 'grey', 'good', 'bad'] as const) {
      expect(lowest(t.chart[key], panels)).toBeGreaterThanOrEqual(CHART_CONTRAST);
      expect(lowest(t.hero.chart[key], hero)).toBeGreaterThanOrEqual(CHART_CONTRAST);
    }
    for (const step of t.chart.ageing)
      expect(lowest(step, panels)).toBeGreaterThanOrEqual(CHART_CONTRAST);
  });

  it('slide text on the brand colour reaches 4.5:1', () => {
    expect(contrast(t.slide.onBrand, t.slide.brand)).toBeGreaterThanOrEqual(TEXT_CONTRAST);
    expect(contrast(t.slide.title, t.slide.chart.background)).toBeGreaterThanOrEqual(TEXT_CONTRAST);
  });
});

describe('buildTheme', () => {
  it('uses the brand colours when no palette is chosen', () => {
    const t = buildTheme({ brand: BRANDS.default, palette: null, mode: 'light' });
    expect(t.accent).toBe(BRANDS.default.accent);
    expect(t.brand).toBe(BRANDS.default.main);
    expect(t.font).toBe('Red Hat Text');
  });

  it('a palette changes the screen but not the slides', () => {
    const emerald = PALETTES.find((p) => p.id === 'emerald');
    if (!emerald) throw new Error('missing palette');
    const t = buildTheme({ brand: BRANDS.company, palette: emerald, mode: 'light' });
    expect(t.accent).toBe(emerald.accent);
    expect(t.slide.brand).toBe(BRANDS.company.main);
    expect(t.font).toBe('Figtree');
  });

  it('slides look the same in every palette and in dark mode', () => {
    const plain = buildTheme({ brand: BRANDS.company, palette: null, mode: 'light' });
    for (const palette of PALETTES)
      for (const mode of MODES)
        expect(buildTheme({ brand: BRANDS.company, palette, mode }).slide).toEqual(plain.slide);
  });

  it('good, warning and bad are the same in every brand and palette', () => {
    for (const mode of MODES) {
      const all = cases
        .filter((c) => c.mode === mode && !EXTREMES.includes(c.palette as Palette))
        .map((c) => buildTheme(c));
      expect(new Set(all.map((t) => `${t.good} ${t.warning} ${t.bad}`)).size).toBe(1);
    }
  });

  it('the headline area is a pale tint with dark text in light mode', () => {
    for (const id of BRAND_ORDER) {
      const t = buildTheme({ brand: BRANDS[id], palette: null, mode: 'light' });
      expect(contrast(t.hero.start, '#ffffff')).toBeLessThan(1.5);
      expect(contrast(t.hero.ink, '#000000')).toBeLessThan(2);
    }
  });

  it('ageing steps go from light to dark', () => {
    const t = buildTheme({ brand: BRANDS.default, palette: null, mode: 'light' });
    expect(t.chart.ageing).toHaveLength(5);
    const l = t.chart.ageing.map((c) => contrast(c, '#ffffff'));
    expect([...l].sort((a, b) => a - b)).toEqual(l);
  });
});

describe('brand order', () => {
  it('is client, then company, then default', () => {
    expect(BRAND_ORDER).toEqual(['client', 'company', 'default']);
    expect(brandInUse(['default', 'company', 'client'])).toBe('client');
    expect(brandInUse(['default', 'company'])).toBe('company');
    expect(brandInUse(['default'])).toBe('default');
    expect(brandInUse([])).toBe('default');
  });
});
