// Theme tokens as CSS custom properties, for the app's own stylesheets.
import type { ThemeTokens } from './buildTheme';
import { toRgb } from './contrast';

const rgba = (hex: string, alpha: number): string =>
  `rgb(${toRgb(hex).join(' ')} / ${String(alpha)})`;

export function fontStack(font: string): string {
  return `"${font}", "Segoe UI", system-ui, sans-serif`;
}

export function cssVariables(t: ThemeTokens): Record<`--fd-${string}`, string> {
  return {
    '--fd-font': fontStack(t.font),
    '--fd-page': t.page,
    '--fd-panel': t.panel,
    '--fd-glass': rgba(t.glass.tint, t.glass.alpha),
    '--fd-glass-strong': rgba(t.panel, 0.9),
    '--fd-edge': t.mode === 'light' ? rgba('#ffffff', 0.85) : rgba('#ffffff', 0.18),
    '--fd-soft': t.mode === 'light' ? rgba(t.ink, 0.07) : rgba('#ffffff', 0.08),
    '--fd-field': t.mode === 'light' ? rgba('#ffffff', 0.72) : rgba('#ffffff', 0.07),
    '--fd-line': t.line,
    '--fd-ink': t.ink,
    '--fd-mute': t.mute,
    '--fd-good': t.good,
    '--fd-warning': t.warning,
    '--fd-bad': t.bad,
    '--fd-brand': t.brand,
    '--fd-on-brand': t.onBrand,
    '--fd-accent': t.accent,
    '--fd-on-accent': t.onAccent,
    '--fd-accent-text': t.accentText,
    '--fd-backdrop-main': rgba(t.backdrop.main, 0.2),
    '--fd-backdrop-accent': rgba(t.backdrop.accent, 0.22),
    '--fd-backdrop-warm': rgba(t.backdrop.warm, 0.38),
    '--fd-backdrop-main-low': rgba(t.backdrop.main, 0.16),
    '--fd-shadow': rgba(t.shadow, t.mode === 'light' ? 0.1 : 0.4),
    '--fd-shadow-strong': rgba(t.shadow, t.mode === 'light' ? 0.18 : 0.55),
    '--fd-scrim': t.mode === 'light' ? rgba('#5c6f86', 0.32) : rgba('#050a14', 0.6),
    '--fd-hero-start': t.hero.start,
    '--fd-hero-end': t.hero.end,
    '--fd-hero-pane': rgba(t.hero.pane.tint, t.hero.pane.alpha),
    '--fd-hero-ink': t.hero.ink,
    '--fd-hero-mute': t.hero.mute,
    '--fd-chart-main': t.chart.main,
    '--fd-chart-grey': t.chart.grey,
  };
}
