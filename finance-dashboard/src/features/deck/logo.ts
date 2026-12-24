// The brand logo for the cover. PowerPoint needs a PNG and its real proportions, so the browser
// draws the logo once. An SVG drawn this way cannot run scripts.
import { COVER_LOGO } from './layout';

export interface Logo {
  /** A PNG as a data URL. */
  readonly data: string;
  /** Size on the slide, in inches. */
  readonly w: number;
  readonly h: number;
}

const PIXELS_PER_INCH = 300;

/** The largest size with the logo's own proportions that fits its box on the cover. */
export function logoSize(width: number, height: number): Pick<Logo, 'w' | 'h'> {
  const scale = Math.min(COVER_LOGO.w / width, COVER_LOGO.h / height);
  return { w: width * scale, h: height * scale };
}

/** Null when the logo cannot be read or drawn. */
export async function readLogo(url: string): Promise<Logo | null> {
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    if (image.naturalWidth === 0 || image.naturalHeight === 0) return null;
    const size = logoSize(image.naturalWidth, image.naturalHeight);
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(size.w * PIXELS_PER_INCH);
    canvas.height = Math.round(size.h * PIXELS_PER_INCH);
    const pen = canvas.getContext('2d');
    if (!pen) return null;
    pen.drawImage(image, 0, 0, canvas.width, canvas.height);
    return { data: canvas.toDataURL('image/png'), ...size };
  } catch {
    return null;
  }
}
