import {
  CHART_CONTRAST,
  contrast,
  fitContrast,
  isHexColour,
  luminance,
  mix,
  over,
  TEXT_CONTRAST,
  textOn,
  toHex,
  toRgb,
} from './contrast';

describe('colour helpers', () => {
  it('reads and writes #rrggbb colours', () => {
    expect(toRgb('#1a5f96')).toEqual([26, 95, 150]);
    expect(toHex([26, 95, 150])).toBe('#1a5f96');
    expect(toHex([-4, 300, 127.6])).toBe('#00ff80');
    expect(isHexColour('#ABCDEF')).toBe(true);
    expect(isHexColour('#abc')).toBe(false);
    expect(() => toRgb('red')).toThrow('Not a #rrggbb colour');
  });

  it('gives luminance from 0 to 1 and contrast from 1 to 21', () => {
    expect(luminance('#000000')).toBe(0);
    expect(luminance('#ffffff')).toBe(1);
    expect(contrast('#000000', '#ffffff')).toBe(21);
    expect(contrast('#777777', '#777777')).toBe(1);
    expect(contrast('#1a5f96', '#ffffff')).toBeCloseTo(6.73, 2);
    expect(contrast('#ffffff', '#1a5f96')).toBe(contrast('#1a5f96', '#ffffff'));
  });

  it('mixes colours and lays a translucent colour over a background', () => {
    expect(mix('#000000', '#ffffff', 0)).toBe('#000000');
    expect(mix('#000000', '#ffffff', 1)).toBe('#ffffff');
    expect(mix('#000000', '#ffffff', 0.5)).toBe('#808080');
    expect(over('#ffffff', 0.25, '#000000')).toBe('#404040');
  });

  it('picks white or dark text for a background', () => {
    expect(textOn('#1a5f96')).toBe('#ffffff');
    expect(textOn('#f5bd4a')).toBe('#14191f');
  });
});

describe('fitContrast', () => {
  it('keeps a colour that already passes', () => {
    expect(fitContrast('#1a5f96', '#ffffff', TEXT_CONTRAST)).toBe('#1a5f96');
  });

  it.each([
    ['yellow on white', '#ffff00', '#ffffff', TEXT_CONTRAST],
    ['white on white', '#ffffff', '#ffffff', TEXT_CONTRAST],
    ['black on black', '#000000', '#000000', TEXT_CONTRAST],
    ['navy on dark', '#1a2a4a', '#0d1422', TEXT_CONTRAST],
    ['pale chart mark on white', '#d9c7a3', '#ffffff', CHART_CONTRAST],
    ['grey on mid grey', '#808080', '#767676', CHART_CONTRAST],
  ])('corrects %s', (_, colour, background, ratio) => {
    const fixed = fitContrast(colour, background, ratio);
    expect(isHexColour(fixed)).toBe(true);
    expect(contrast(fixed, background)).toBeGreaterThanOrEqual(ratio);
  });

  it('darkens on light backgrounds and lightens on dark ones', () => {
    expect(luminance(fitContrast('#c9a24b', '#ffffff', TEXT_CONTRAST))).toBeLessThan(
      luminance('#c9a24b'),
    );
    expect(luminance(fitContrast('#1a5f96', '#0d1422', TEXT_CONTRAST))).toBeGreaterThan(
      luminance('#1a5f96'),
    );
  });

  it('falls back to the better of black and white when no step reaches the ratio', () => {
    expect(fitContrast('#777777', '#777777', 7)).toBe('#000000');
  });
});
