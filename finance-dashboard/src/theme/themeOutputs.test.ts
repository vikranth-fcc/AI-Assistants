import { BRANDS } from './brands';
import { buildTheme } from './buildTheme';
import { chartTheme } from './charts';
import { cssVariables } from './cssVariables';
import { brandRamp, fluentTheme } from './fluent';

const light = buildTheme({ brand: BRANDS.default, palette: null, mode: 'light' });
const dark = buildTheme({ brand: BRANDS.company, palette: null, mode: 'dark' });

describe('Fluent theme', () => {
  it('builds a 16-step ramp around the accent', () => {
    const ramp = brandRamp('#1b7bb0');
    expect(Object.keys(ramp)).toHaveLength(16);
    expect(ramp[80]).toBe('#1b7bb0');
    expect(ramp[10]).not.toBe(ramp[160]);
  });

  it('passes the corrected colours and the brand font to Fluent', () => {
    const f = fluentTheme(light);
    expect(f.colorBrandBackground).toBe(light.accent);
    expect(f.colorNeutralForegroundOnBrand).toBe(light.onAccent);
    expect(f.colorNeutralForeground1).toBe(light.ink);
    expect(f.colorBrandForegroundLink).toBe(light.accentText);
    expect(f.fontFamilyBase).toMatch(/^"Red Hat Text"/);
    expect(fluentTheme(dark).colorNeutralBackground1).toBe(dark.panel);
  });
});

describe('CSS variables', () => {
  it('gives every variable a value', () => {
    const vars = cssVariables(light);
    expect(Object.keys(vars).every((k) => k.startsWith('--fd-'))).toBe(true);
    expect(Object.values(vars).every((v) => v.length > 0)).toBe(true);
    expect(vars['--fd-accent']).toBe(light.accent);
    expect(vars['--fd-glass']).toMatch(/^rgb\(\d+ \d+ \d+ \/ 0\.\d+\)$/);
  });
});

describe('chart theme', () => {
  it('puts the accent first and grey second', () => {
    const c = chartTheme(light.chart, light.font);
    expect(c.color.slice(0, 2)).toEqual([light.chart.main, light.chart.grey]);
    expect(c.backgroundColor).toBe('transparent');
  });
});
