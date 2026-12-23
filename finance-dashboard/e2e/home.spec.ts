import { expect, test } from '@playwright/test';

test('home page opens on the Finance Manager screen', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle('Finance dashboard');
  await expect(page.getByRole('heading', { level: 1, name: 'Finance Manager' })).toBeVisible();
});
