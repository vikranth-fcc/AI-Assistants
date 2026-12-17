// Stores one sign-in per persona. A person signs in by hand in the opened browser (MFA included);
// no password is read, typed or stored here. Run: HR_E2E_PERSONAS=employee npm run sign-in
import { test } from '@playwright/test';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { authFile, d365Url, selectedPersonas, teamsAppUrl } from '../src/env.ts';

const ROOT = '#fcc-hr-assistant';

for (const persona of selectedPersonas) {
  test(`sign in as ${persona}`, async ({ browser }) => {
    const context = await browser.newContext();
    const page = await context.newPage();
    console.log(`\n>>> Sign in as the ${persona} test user (choose "Stay signed in").`);

    await page.goto(d365Url('USMF'));
    // Wait until D365 has loaded for the user: back on the D365 host with the dashboard.
    await page.waitForURL((u) => !/login\.microsoftonline\.com|login\.live\.com/.test(u.host), { timeout: 15 * 60_000 });
    await page.locator('body').waitFor();
    const launcher = page.locator(`${ROOT} .fcc-fa-launcher`);
    if (await launcher.waitFor({ state: 'visible', timeout: 90_000 }).then(() => true, () => false)) {
      await launcher.click({ force: true });
      const signIn = page.locator(`${ROOT} .fcc-fa-signin`);
      if (await signIn.first().waitFor({ state: 'visible', timeout: 30_000 }).then(() => true, () => false)) {
        console.log('>>> Complete the HR Assistant sign-in in the pop-up.');
        await signIn.first().click();
      }
      await page.locator(`${ROOT} textarea:enabled`).waitFor({ timeout: 10 * 60_000 });
    } else {
      console.log(`>>> No HR Assistant button for ${persona} (expected for the no-role user).`);
    }

    if (teamsAppUrl) {
      console.log('>>> Teams: open the agent chat and send any message once, so the connection is made.');
      await page.goto(teamsAppUrl);
      await page.waitForTimeout(5_000);
      await page.pause(); // press Resume in the inspector when the chat works
    }

    fs.mkdirSync(path.dirname(authFile(persona)), { recursive: true });
    await context.storageState({ path: authFile(persona) });
    console.log(`>>> Stored sign-in for ${persona}.`);
    await context.close();
  });
}
