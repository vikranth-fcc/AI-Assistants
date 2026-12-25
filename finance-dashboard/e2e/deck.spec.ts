// Reports and the presentation builder: T16 from docs/08-test-plan.md, as a user does it.
import { readFile } from 'node:fs/promises';
import { expect, test, type Page } from '@playwright/test';
import JSZip from 'jszip';

async function openBuilder(page: Page) {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#role=cfo');
  await page.getByRole('button', { name: 'Create presentation' }).click();
  await expect(builder(page).getByText('Slide 1 of 7')).toBeVisible();
}
const builder = (page: Page) => page.getByRole('dialog', { name: 'Create a presentation' });
const next = (page: Page) => builder(page).getByRole('button', { name: 'Next' });

/** Parts of the slide whose text is cut off or that reach past the slide. */
const cutOff = (page: Page) =>
  page.locator('.fd-slide').evaluate((slide) => {
    const edge = slide.getBoundingClientRect();
    return [...slide.querySelectorAll('h4, p, li, td, th')]
      .filter((el) => {
        const range = document.createRange();
        range.selectNodeContents(el);
        const text = range.getBoundingClientRect();
        const box = el.getBoundingClientRect();
        return (
          text.width > 0 &&
          (text.right > edge.right + 1 ||
            text.bottom > edge.bottom + 1 ||
            text.right > box.right + 2)
        );
      })
      .map((el) => el.textContent);
  });

test('T16: a board presentation has seven slides, native charts and the figures of the screen', async ({
  page,
}) => {
  const libraries: string[] = [];
  page.on('request', (r) => {
    if (/pptxgen/i.test(r.url())) libraries.push(r.url());
  });
  await openBuilder(page);
  // PptxGenJS loads only when a file is made.
  expect(libraries).toEqual([]);
  const [file] = await Promise.all([
    page.waitForEvent('download'),
    builder(page).getByRole('button', { name: 'Download PowerPoint' }).click(),
  ]);
  expect(libraries.length).toBeGreaterThan(0);
  expect(file.suggestedFilename()).toBe('Board meeting.pptx');
  await expect(builder(page).getByText('Board meeting.pptx is ready.')).toBeVisible();

  const zip = await JSZip.loadAsync(await readFile(await file.path()));
  const count = (p: RegExp) => Object.keys(zip.files).filter((n) => p.test(n)).length;
  expect(count(/^ppt\/slides\/slide\d+\.xml$/)).toBe(7);
  expect(count(/^ppt\/charts\/chart\d+\.xml$/)).toBe(3);

  // The key figures in the file are the ones on the screen behind the builder.
  await page.keyboard.press('Escape');
  await expect(builder(page)).toBeHidden();
  const slide = (await zip.file('ppt/slides/slide3.xml')?.async('string')) ?? '';
  const values = await page.locator('.fd-kpi__value .fd-visually-hidden').allTextContents();
  expect(values).toHaveLength(5);
  for (const v of values) expect(slide).toContain(v);
  await expect(page.getByRole('button', { name: 'Create presentation' })).toBeFocused();
});

for (const width of [360, 768, 1280, 1920]) {
  test(`every slide fits its preview at ${String(width)} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await openBuilder(page);
    await builder(page).getByLabel('Audience').selectOption('Monthly management review');
    for (const name of ['Cash forecast', 'Overdue customers', 'My own slide'])
      await builder(page).getByRole('checkbox', { name }).click();
    await builder(page).getByLabel('My points, one per line').fill('One point\nAnother point');
    const previous = builder(page).getByRole('button', { name: 'Previous' });
    for (let i = 0; i < 11; i++) await previous.click();
    for (let i = 1; i <= 12; i++) {
      await expect(builder(page).getByText(`Slide ${String(i)} of 12`)).toBeVisible();
      expect(await cutOff(page)).toEqual([]);
      if (i < 12) await next(page).click();
    }
    const box = await builder(page).evaluate((el) => ({
      scroll: el.scrollWidth,
      client: el.clientWidth,
      right: el.getBoundingClientRect().right,
    }));
    expect(box.scroll).toBeLessThanOrEqual(box.client);
    expect(box.right).toBeLessThanOrEqual(width);
  });
}

test('slides keep the brand colours when the user picks a palette and dark mode', async ({
  page,
}) => {
  const cover = () =>
    page.locator('.fd-slide').evaluate((el) => getComputedStyle(el).backgroundColor);
  await openBuilder(page);
  const before = await cover();
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Appearance' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Emerald and gold' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Dark', exact: true }).click();
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Create presentation' }).click();
  await expect(page.locator('.fd-slide')).toBeVisible();
  expect(await cover()).toBe(before);
});

test('a logo in the brand goes on the cover', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#role=cfo');
  await page.getByRole('button', { name: 'Appearance' }).click();
  await page.locator('input[type=file]').setInputFiles({
    name: 'logo.svg',
    mimeType: 'image/svg+xml',
    buffer: Buffer.from(
      '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="50"><rect width="200" height="50" fill="white"/></svg>',
    ),
  });
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Create presentation' }).click();
  const [file] = await Promise.all([
    page.waitForEvent('download'),
    builder(page).getByRole('button', { name: 'Download PowerPoint' }).click(),
  ]);
  const zip = await JSZip.loadAsync(await readFile(await file.path()));
  expect(Object.keys(zip.files).filter((n) => /^ppt\/media\/.+\.png$/.test(n))).toHaveLength(1);
});

test('a pinned report is still pinned after a reload', async ({ page }) => {
  await page.goto('/#role=ap');
  const reports = page.getByRole('region', { name: 'Reports' });
  await reports.getByRole('button', { name: 'Pin: Vendor list' }).click();
  await page.reload();
  await expect(reports.getByRole('button', { name: 'Pinned: Vendor list' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
});
