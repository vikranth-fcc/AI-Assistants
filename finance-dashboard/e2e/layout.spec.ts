import { expect, test, type Page } from '@playwright/test';

const WIDTHS = [360, 768, 1280, 1920] as const;
const ROLES = ['Finance Manager', 'AP Manager', 'CFO'] as const;

/** Elements that reach past the sides of the viewport. body clips overflow, so scrollWidth alone could hide it. */
async function overflowing(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const width = document.documentElement.clientWidth;
    const found: string[] = [];
    for (const el of document.querySelectorAll('body *')) {
      const box = el.getBoundingClientRect();
      if (box.width === 0 || box.height === 0) continue;
      if (getComputedStyle(el).position === 'fixed' && el.closest('[role="dialog"]') === null)
        continue;
      if (box.right > width + 1 || box.left < -1) {
        found.push(
          `${el.tagName.toLowerCase()}.${(el.getAttribute('class') ?? '').split(' ')[0] ?? ''} ${String(Math.round(box.left))}–${String(Math.round(box.right))}`,
        );
      }
    }
    return found.slice(0, 5);
  });
}

async function noSidewaysScroll(page: Page) {
  const { scroll, client } = await page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    client: document.documentElement.clientWidth,
  }));
  expect(scroll).toBeLessThanOrEqual(client);
  expect(await overflowing(page)).toEqual([]);
}

for (const width of WIDTHS) {
  test(`no sideways scroll at ${String(width)} px, for every role and with Appearance open`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    for (const role of ROLES) {
      await page.getByRole('button', { name: role, exact: true }).click();
      await expect(page.getByRole('main', { name: role })).toBeVisible();
      await noSidewaysScroll(page);
    }
    await page.getByRole('button', { name: 'Appearance' }).click();
    // Measure once the drawer has finished sliding in.
    await expect(page.getByRole('dialog')).toBeInViewport({ ratio: 1 });
    await noSidewaysScroll(page);
  });
}

test('everything works with the keyboard, and focus returns when the drawer closes', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/');
  await expect(page.getByRole('main', { name: 'Finance Manager' })).toBeVisible();

  // Tab to the CFO role button and press it.
  const cfo = page.getByRole('button', { name: 'CFO', exact: true });
  for (let i = 0; i < 10 && !(await cfo.evaluate((el) => el === document.activeElement)); i++)
    await page.keyboard.press('Tab');
  await expect(cfo).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('main', { name: 'CFO' })).toBeVisible();

  // Tab on to Appearance, open it with Enter, and change the mode with the keyboard.
  const appearance = page.getByRole('button', { name: 'Appearance' });
  for (let i = 0; i < 5 && !(await appearance.evaluate((el) => el === document.activeElement)); i++)
    await page.keyboard.press('Tab');
  await expect(appearance).toBeFocused();
  await page.keyboard.press('Enter');
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  const dark = dialog.getByRole('button', { name: 'Dark', exact: true });
  for (let i = 0; i < 10 && !(await dark.evaluate((el) => el === document.activeElement)); i++)
    await page.keyboard.press('Tab');
  await expect(dark).toBeFocused();
  await page.keyboard.press('Space');
  await expect(page.locator('html')).toHaveAttribute('data-mode', 'dark');

  // Focus stays inside the drawer while it is open.
  for (let i = 0; i < 40; i++) {
    await page.keyboard.press('Tab');
    expect(await dialog.evaluate((el) => el.contains(document.activeElement))).toBe(true);
  }

  // Escape closes it and focus goes back to the Appearance button.
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(appearance).toBeFocused();

  // The same after closing with the Close button.
  await page.keyboard.press('Enter');
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: 'Close' }).click();
  await expect(dialog).toBeHidden();
  await expect(appearance).toBeFocused();
});

test('focus is visible on the controls', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.keyboard.press('Tab');
  const outline = await page.evaluate(() => {
    const el = document.activeElement;
    if (!el) return '';
    const s = getComputedStyle(el);
    return `${s.outlineStyle} ${s.outlineWidth}`;
  });
  expect(outline).not.toBe('');
  expect(outline).not.toMatch(/^none/);
});

test('touch targets are at least 44 px tall', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  // Measure at rest: panels scale slightly while they rise in.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.getByRole('button', { name: 'Appearance' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  const small = await page.evaluate(() =>
    [...document.querySelectorAll('button, select, input')]
      .filter((el) => {
        const box = el.getBoundingClientRect();
        return box.width > 0 && box.height > 0 && box.height < 44;
      })
      .map(
        (el) =>
          `${el.tagName.toLowerCase()} "${el.textContent.trim() || el.getAttribute('type') || ''}" ${String(Math.round(el.getBoundingClientRect().height))}px`,
      ),
  );
  expect(small).toEqual([]);
});

test('every mode and palette applies without errors and is kept after a reload', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  await page.goto('/');
  await page.getByRole('button', { name: 'Appearance' }).click();
  const dialog = page.getByRole('dialog');
  const palettes = dialog.getByRole('group', { name: 'Colour palette' }).getByRole('button');
  for (const mode of ['Light', 'Dark']) {
    await dialog.getByRole('button', { name: mode, exact: true }).click();
    for (let i = 0; i < (await palettes.count()); i++) {
      await palettes.nth(i).click();
      await expect(palettes.nth(i)).toHaveAttribute('aria-pressed', 'true');
    }
  }
  await dialog
    .getByRole('group', { name: 'Brand' })
    .getByRole('button', { name: /Company brand/ })
    .click();
  await expect(page.locator('html')).toHaveAttribute('data-mode', 'dark');
  await page.reload();
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('data-mode', 'dark');
  await expect(page.getByText('Wrexim Technologies')).toBeVisible();
  expect(errors).toEqual([]);
});

test('automatic mode follows the device', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/');
  await page.getByRole('button', { name: 'Appearance' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Automatic' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-mode', 'dark');
  await page.emulateMedia({ colorScheme: 'light' });
  await expect(page.locator('html')).toHaveAttribute('data-mode', 'light');
});

test('motion is off when the device asks for reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  const animated = await page.evaluate(
    () =>
      [...document.querySelectorAll('.fd-rise')].filter(
        (el) => getComputedStyle(el).animationName !== 'none',
      ).length,
  );
  expect(animated).toBe(0);
});

test('panels rise in when motion is allowed', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  const names = await page.evaluate(() =>
    [...document.querySelectorAll('.fd-rise')].map((el) => getComputedStyle(el).animationName),
  );
  expect(names.length).toBeGreaterThan(0);
  expect(names.every((n) => n === 'fd-rise')).toBe(true);
});

for (const width of [360, 600, 768, 1280]) {
  for (const role of ['fm', 'ap', 'cfo']) {
    test(`no focused control is hidden behind the header or the assistant button: ${role} at ${String(width)} px`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 720 });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(`/#role=${role}`);
      await expect(page.locator('main .fd-chart__canvas[data-ready="true"]').first()).toBeVisible();
      const hidden: string[] = [];
      let checked = 0;
      for (const key of ['Tab', 'Shift+Tab']) {
        for (let i = 0; i < 60; i++) {
          await page.keyboard.press(key);
          const found = await page.evaluate(() => {
            const el = document.activeElement;
            if (!el?.closest('main')) return null;
            const box = el.getBoundingClientRect();
            const covers = [...document.querySelectorAll('.fd-header, .fd-chat-launcher')].filter(
              (c) => {
                const over = c.getBoundingClientRect();
                return (
                  over.top < box.bottom - 1 &&
                  over.bottom > box.top + 1 &&
                  over.left < box.right - 1 &&
                  over.right > box.left + 1
                );
              },
            );
            return { name: el.textContent.slice(0, 40), covered: covers.length > 0 };
          });
          if (!found) continue;
          checked++;
          if (found.covered) hidden.push(`${key}: ${found.name}`);
        }
      }
      expect(checked).toBeGreaterThan(40);
      expect(hidden).toEqual([]);
    });
  }
}
