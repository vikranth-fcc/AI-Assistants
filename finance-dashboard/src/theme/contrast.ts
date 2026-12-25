// Colour helpers. Colours are #rrggbb strings. Contrast follows WCAG 2.

export type Rgb = readonly [number, number, number];

export const TEXT_CONTRAST = 4.5;
export const CHART_CONTRAST = 3;

const BLACK = '#000000';
const WHITE = '#ffffff';

export function isHexColour(value: string): boolean {
  return /^#[0-9a-f]{6}$/i.test(value);
}

export function toRgb(hex: string): Rgb {
  if (!isHexColour(hex)) throw new Error(`Not a #rrggbb colour: ${hex}`);
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as unknown as Rgb;
}

export function toHex(rgb: Rgb): string {
  return `#${rgb
    .map((v) =>
      Math.round(Math.min(255, Math.max(0, v)))
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')}`;
}

/** Relative luminance, 0 (black) to 1 (white). */
export function luminance(hex: string): number {
  const [r, g, b] = toRgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as unknown as Rgb;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Contrast ratio between two colours, 1 to 21. */
export function contrast(a: string, b: string): number {
  const x = luminance(a);
  const y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

/** Mixes `a` towards `b` by `amount` (0 keeps a, 1 gives b). */
export function mix(a: string, b: string, amount: number): string {
  const x = toRgb(a);
  const y = toRgb(b);
  return toHex(x.map((v, i) => v + ((y[i] ?? v) - v) * amount) as unknown as Rgb);
}

/** A colour drawn at `alpha` over `background`, as the eye sees it. */
export const over = (colour: string, alpha: number, background: string): string =>
  mix(background, colour, alpha);

/** White or near-black text, whichever reads better on `background`. */
export function textOn(background: string, dark = '#14191f'): string {
  return contrast(WHITE, background) >= contrast(dark, background) ? WHITE : dark;
}

/**
 * Returns `colour` if it reaches `ratio` against `background`; otherwise moves it in small steps
 * towards black (on light backgrounds) or white (on dark ones) until it does.
 */
export function fitContrast(colour: string, background: string, ratio: number): string {
  if (contrast(colour, background) >= ratio) return colour;
  const target = luminance(background) > 0.18 ? BLACK : WHITE;
  for (let step = 1; step <= 40; step++) {
    const candidate = mix(colour, target, step / 40);
    if (contrast(candidate, background) >= ratio) return candidate;
  }
  // Even black or white cannot reach the ratio (only possible for mid-grey backgrounds and
  // ratios above about 5): use the better of the two.
  return contrast(BLACK, background) >= contrast(WHITE, background) ? BLACK : WHITE;
}
