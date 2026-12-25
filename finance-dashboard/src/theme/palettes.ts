// Colour palettes a user can choose (docs/07-design-system.md). A palette changes only that
// user's screen; presentations keep the brand colours.

export type PaletteId =
  'gulf' | 'emerald' | 'pearl' | 'royal' | 'burgundy' | 'palm' | 'sky' | 'plum' | 'stone';

export interface Palette {
  readonly id: PaletteId;
  readonly name: string;
  readonly main: string;
  readonly accent: string;
  readonly warm: string;
}

export const PALETTES: readonly Palette[] = [
  { id: 'gulf', name: 'Gulf blue and sand', main: '#1a5f96', accent: '#1b7bb0', warm: '#c9a24b' },
  { id: 'emerald', name: 'Emerald and gold', main: '#17694f', accent: '#23805f', warm: '#c9a24b' },
  { id: 'pearl', name: 'Turquoise and pearl', main: '#0f6f7c', accent: '#14858f', warm: '#d9c7a3' },
  { id: 'royal', name: 'Royal blue and gold', main: '#2a4fa8', accent: '#3a66c9', warm: '#d0a83f' },
  {
    id: 'burgundy',
    name: 'Burgundy and sand',
    main: '#8a2b45',
    accent: '#a63d59',
    warm: '#d4b483',
  },
  { id: 'palm', name: 'Date palm', main: '#7a5328', accent: '#96682f', warm: '#7fa07a' },
  { id: 'sky', name: 'Sky and ivory', main: '#2f6f9f', accent: '#3c86b8', warm: '#e6cfa0' },
  { id: 'plum', name: 'Plum and rose', main: '#6b3f8c', accent: '#8653a8', warm: '#e0a3b4' },
  { id: 'stone', name: 'Stone', main: '#4b5a68', accent: '#5f7284', warm: '#c8b89c' },
];

export const isPaletteId = (value: unknown): value is PaletteId =>
  PALETTES.some((p) => p.id === value);
