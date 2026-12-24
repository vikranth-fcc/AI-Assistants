// Brands, in the brand order: client first, then company, then default (docs/07-design-system.md).
// The company and client colours are placeholders until open decision D8 is settled.

export type BrandId = 'client' | 'company' | 'default';

export interface Brand {
  readonly id: BrandId;
  readonly name: string;
  readonly main: string;
  readonly accent: string;
  readonly warm: string;
  readonly font: FontName;
  /** A data URL of a PNG, JPEG or SVG logo. Shown only through <img>. */
  readonly logo?: string;
}

export type FontName = 'Red Hat Text' | 'Figtree' | 'IBM Plex Sans';

/** Slides use a font that comes with PowerPoint: the brand fonts are not on every reader's computer. */
export const SLIDE_FONT = 'Calibri';

export const BRAND_ORDER: readonly BrandId[] = ['client', 'company', 'default'];

export const BRANDS: Readonly<Record<BrandId, Brand>> = {
  client: {
    id: 'client',
    name: 'Client company',
    main: '#7a1f1f',
    accent: '#a86400',
    warm: '#c9a24b',
    font: 'IBM Plex Sans',
  },
  company: {
    id: 'company',
    name: 'Wrexim Technologies',
    main: '#4a1f5c',
    accent: '#c2416b',
    warm: '#c9a24b',
    font: 'Figtree',
  },
  default: {
    id: 'default',
    name: 'Finance workspace',
    main: '#1a5f96',
    accent: '#1b7bb0',
    warm: '#c9a24b',
    font: 'Red Hat Text',
  },
};

/**
 * Brands that have real colours. The client and company colours are placeholders (open decision
 * D8), so until they arrive the brand order resolves to the default brand. A user can still pick
 * a placeholder brand in Appearance. In live use the themes come from Dataverse (step 13).
 */
export const CONFIGURED_BRANDS: readonly BrandId[] = ['default'];

export const isBrandId = (value: unknown): value is BrandId =>
  BRAND_ORDER.includes(value as BrandId);

/** The first brand in the brand order that is available. The default brand is always available. */
export function brandInUse(available: readonly BrandId[]): BrandId {
  return BRAND_ORDER.find((id) => available.includes(id)) ?? 'default';
}
