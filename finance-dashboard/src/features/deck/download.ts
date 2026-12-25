import { t } from '@/i18n';

const PPTX_TYPE = 'application/vnd.openxmlformats-officedocument.presentationml.presentation';

/** The title as a file name: letters of any language, digits, spaces, - and _. */
export function fileName(title: string): string {
  const safe = title
    .replace(/[^\p{L}\p{M}\p{N} _-]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
  return `${safe || t('deck.defaultTitle')}.pptx`;
}

/** Hands a file to the browser to save. */
export function download(name: string, data: ArrayBuffer): void {
  const url = URL.createObjectURL(new Blob([data], { type: PPTX_TYPE }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  // Give the browser time to start reading the file.
  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 60_000);
}
