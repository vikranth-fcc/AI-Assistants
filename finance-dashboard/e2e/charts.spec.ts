import { expect, test, type Page } from '@playwright/test';

// The charts are checked on charts.html, a development page with every chart and sample data.
const PALETTES = [
  'Brand',
  'Gulf blue and sand',
  'Emerald and gold',
  'Turquoise and pearl',
  'Royal blue and gold',
  'Burgundy and sand',
  'Date palm',
  'Sky and ivory',
  'Plum and rose',
  'Stone',
] as const;
const CHART_COUNT = 10;

function watchErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', (m) => {
    if (m.type() === 'error' || m.type() === 'warning') errors.push(m.text());
  });
  page.on('pageerror', (e) => errors.push(String(e)));
  return errors;
}

async function open(page: Page, width: number) {
  await page.setViewportSize({ width, height: 900 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/charts.html');
  await expect(page.locator('.fd-chart__canvas[data-ready="true"]')).toHaveCount(CHART_COUNT);
}

/** Lets ECharts finish drawing after a change. */
async function settle(page: Page) {
  await page.evaluate(
    () =>
      new Promise((resolve) => {
        requestAnimationFrame(() => requestAnimationFrame(resolve));
      }),
  );
  await page.waitForTimeout(150);
}

/**
 * Text in a chart that reaches outside it, or that overlaps other text. Lines of one wrapped
 * label share a position, so they are measured as one label; tilted labels are measured as
 * tilted shapes, not by their upright box.
 */
async function labelProblems(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    type Point = readonly [number, number];
    const corners = (t: SVGTextElement): Point[] => {
      const b = t.getBBox();
      const m = t.getScreenCTM();
      if (!m) return [];
      return [
        [b.x, b.y],
        [b.x + b.width, b.y],
        [b.x + b.width, b.y + b.height],
        [b.x, b.y + b.height],
      ].map(([x = 0, y = 0]) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f] as const);
    };
    // Separating axis test for two convex shapes, with 1 px of tolerance.
    const overlap = (a: Point[], b: Point[]): boolean => {
      for (const shape of [a, b]) {
        for (let i = 0; i < shape.length; i++) {
          const p = shape[i];
          const q = shape[(i + 1) % shape.length];
          if (!p || !q) continue;
          const nx = q[1] - p[1];
          const ny = p[0] - q[0];
          const len = Math.hypot(nx, ny) || 1;
          const project = (s: Point[]) => s.map(([x, y]) => (x * nx + y * ny) / len);
          const pa = project(a);
          const pb = project(b);
          if (Math.max(...pa) - 1 <= Math.min(...pb) || Math.max(...pb) - 1 <= Math.min(...pa))
            return false;
        }
      }
      return true;
    };
    const problems: string[] = [];
    document.querySelectorAll('.fd-chart__canvas').forEach((canvas, c) => {
      const area = canvas.getBoundingClientRect();
      const labels = new Map<string, { text: string; lines: Point[][] }>();
      canvas.querySelectorAll<SVGTextElement>('svg text').forEach((t, i) => {
        if (t.textContent.trim() === '' || t.getBBox().width === 0) return;
        // Lines of one wrapped label share their position; other text stands alone.
        const key = t.getAttribute('transform') ?? `text ${String(i)}`;
        const entry = labels.get(key) ?? { text: '', lines: [] };
        entry.text = `${entry.text} ${t.textContent.trim()}`.trim();
        entry.lines.push(corners(t));
        labels.set(key, entry);
      });
      const list = [...labels.values()];
      for (const { text, lines } of list) {
        for (const [x, y] of lines.flat()) {
          if (x < area.left - 1 || x > area.right + 1 || y < area.top - 1 || y > area.bottom + 1) {
            problems.push(`chart ${String(c)}: "${text}" is cut off`);
            break;
          }
        }
      }
      for (let i = 0; i < list.length; i++) {
        for (let j = i + 1; j < list.length; j++) {
          const a = list[i];
          const b = list[j];
          if (!a || !b) continue;
          if (a.lines.some((la) => b.lines.some((lb) => overlap(la, lb))))
            problems.push(`chart ${String(c)}: "${a.text}" overlaps "${b.text}"`);
        }
      }
    });
    return problems;
  });
}

async function noSidewaysScroll(page: Page) {
  const { scroll, client } = await page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    client: document.documentElement.clientWidth,
  }));
  expect(scroll).toBeLessThanOrEqual(client);
}

for (const width of [360, 1280]) {
  for (const mode of ['Light', 'Dark'] as const) {
    test(`every chart in ${mode.toLowerCase()} mode and every palette at ${String(width)} px`, async ({
      page,
    }) => {
      const errors = watchErrors(page);
      await open(page, width);
      await page.getByLabel('Light or dark').selectOption(mode);
      for (const palette of PALETTES) {
        await page.getByLabel('Colour palette').selectOption({ label: palette });
        await settle(page);
        await expect(page.locator('.fd-chart__canvas svg')).toHaveCount(CHART_COUNT);
        expect(await labelProblems(page), palette).toEqual([]);
        await noSidewaysScroll(page);
      }
      expect(errors).toEqual([]);
    });
  }
}

test('each chart shows a clear message when it has no data', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page, 1280);
  await page.getByRole('switch', { name: 'Show charts without data' }).check();
  for (const message of [
    'No approvals are waiting.',
    'There are no close tasks for this period.',
    'No payments are due.',
    'There is no cash forecast for this selection.',
    'There are no open receivables or payables.',
    'No invoices are on hold.',
    'There is no approval history yet.',
    'No trend yet.',
  ]) {
    await expect(page.getByText(message, { exact: true })).toBeVisible();
  }
  // The profit bridge and the entity chart share a message.
  await expect(page.getByText('There are no results for this selection.')).toHaveCount(2);
  await expect(page.locator('.fd-chart__canvas')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Show table' })).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('Show table works with the keyboard and swaps the chart for its table', async ({ page }) => {
  await open(page, 1280);
  const panel = page.getByRole('region', { name: 'Reasons for holds' });
  const toggle = panel.getByRole('button', { name: 'Show table' });
  await toggle.focus();
  await page.keyboard.press('Enter');
  await expect(panel.getByRole('table')).toBeVisible();
  await expect(panel.locator('.fd-chart__canvas')).toBeHidden();
  await expect(panel.getByRole('cell', { name: '52.1K' })).toBeVisible();
  await panel.getByRole('button', { name: 'Show chart' }).press('Enter');
  await expect(panel.locator('.fd-chart__canvas')).toBeVisible();
  await expect(panel.getByRole('table')).toHaveCount(0);
});

test('every chart has a text label', async ({ page }) => {
  await open(page, 1280);
  const labels = await page
    .locator('.fd-chart__canvas')
    .evaluateAll((els) => els.map((e) => [e.getAttribute('role'), e.getAttribute('aria-label')]));
  expect(labels).toHaveLength(CHART_COUNT);
  for (const [role, label] of labels) {
    expect(role).toBe('img');
    expect(label?.length ?? 0).toBeGreaterThan(10);
  }
});

test('selecting a bar filters by that entity, with the mouse or from the table', async ({
  page,
}) => {
  await open(page, 1280);
  const panel = page.getByRole('region', { name: 'Net profit by entity' });
  await expect(panel.getByText('All entities')).toBeVisible();
  // The Kuwait actual bar sits just under its value label.
  const label = panel.locator('svg text', { hasText: '1,487K' });
  await label.scrollIntoViewIfNeeded();
  const box = await label.boundingBox();
  if (!box) throw new Error('No label for Kuwait');
  await page.mouse.click(box.x + box.width / 2, box.y + box.height + 30);
  await expect(panel.getByText('Kuwait', { exact: true }).first()).toBeVisible();
  await expect(panel.locator('.fd-sub').first()).toHaveText('Kuwait');

  await panel.getByRole('button', { name: 'Show table' }).click();
  await panel.getByRole('button', { name: 'Show UAE' }).click();
  await expect(panel.locator('.fd-sub').first()).toHaveText('UAE');
  await expect(panel.getByRole('cell', { name: 'Showing' })).toBeVisible();
});

test('charts follow theme changes', async ({ page }) => {
  await open(page, 1280);
  const fill = () =>
    page
      .getByRole('region', { name: 'Reasons for holds' })
      .locator('svg path[fill]')
      .evaluateAll((ps) => ps.map((p) => p.getAttribute('fill')).join(','));
  const light = await fill();
  await page.getByLabel('Colour palette').selectOption({ label: 'Emerald and gold' });
  await settle(page);
  expect(await fill()).not.toBe(light);
});

test('charts draw in, unless the device asks for reduced motion', async ({ page }) => {
  const heights = () =>
    page
      .getByRole('region', { name: 'Reasons for holds' })
      .locator('svg path')
      .evaluateAll((ps) => ps.map((p) => p.getAttribute('d')).join('|'));

  await page.setViewportSize({ width: 1280, height: 900 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/charts.html');
  await expect(page.locator('.fd-chart__canvas[data-ready="true"]')).toHaveCount(CHART_COUNT);
  const first = await heights();
  await page.waitForTimeout(1200);
  expect(await heights()).not.toBe(first);

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.reload();
  await expect(page.locator('.fd-chart__canvas[data-ready="true"]')).toHaveCount(CHART_COUNT);
  await settle(page);
  const still = await heights();
  await page.waitForTimeout(1200);
  expect(await heights()).toBe(still);
});
