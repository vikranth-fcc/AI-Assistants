// Stores one sign-in per persona. A person types the password (and MFA if any) in the opened browser;
// no password is read, typed or stored here. Each persona keeps its own browser profile under HR_E2E_ROOT,
// so a second run does not ask for the password again.
// Run (PowerShell): $env:HR_E2E_PERSONAS='employee'; npm run sign-in
import { chromium, test, type Page } from '@playwright/test';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { sendD365 } from '../src/chat.ts';
import { authFile, d365Url, root, selectedPersonas, teamsAppUrl } from '../src/env.ts';

const ROOT = '#fcc-hr-assistant';
const log = (s: string) => process.stdout.write(s + '\n');
// The question that makes the connections; HR_E2E_SIGNIN_QUESTION can ask for a file so that the
// OneDrive connection of the file flow is made too.
const firstQuestion = process.env.HR_E2E_SIGNIN_QUESTION || 'What is my annual leave balance in USMF?';

// Opens the agent's "Set up connection" link and completes the connection page as the signed-in user:
// picks this user's account if asked and presses the page's confirm button. Each step is saved as a
// screenshot and text under HR_E2E_ROOT\results\signin so that an unexpected page can be read afterwards.
async function setUpConnection(page: Page, persona: string): Promise<void> {
  const link = page.locator(`${ROOT} .fcc-fa-message.fcc-fa-agent`).last().getByRole('link', { name: /set up connection/i });
  const popupWait = page.context().waitForEvent('page', { timeout: 30_000 });
  await link.click({ timeout: 15_000 });
  const popup = await popupWait;
  const folder = path.join(root, 'results', 'signin');
  fs.mkdirSync(folder, { recursive: true });
  const confirm = /^(create|connect|submit|allow|accept|continue|sign in|done|ok)$/i;
  for (let step = 1; step <= 12 && !popup.isClosed(); step++) {
    await popup.waitForLoadState('domcontentloaded').catch(() => undefined);
    await popup.waitForTimeout(6_000);
    if (popup.isClosed()) break;
    const text = (await popup.locator('body').innerText().catch(() => '')).replace(/\s+\n/g, '\n');
    fs.writeFileSync(path.join(folder, `connection-${persona}-${step}.txt`), popup.url().split('?')[0] + '\n\n' + text, 'utf8');
    await popup.screenshot({ path: path.join(folder, `connection-${persona}-${step}.png`) }).catch(() => undefined);
    log(`>>> [${persona}] connection page step ${step}: ${text.replace(/\s+/g, ' ').slice(0, 140)}`);
    const account = popup.getByText(new RegExp(`hrtest-${persona}@`, 'i')).first();
    if (await account.isVisible().catch(() => false)) { await account.click(); continue; }

    // "Create or pick connections": open the connection list of the row, create a new connection
    // (signed in as this user through the stored sign-in), then Submit.
    const dialog = popup.getByRole('dialog').filter({ hasText: /create or pick connections/i });
    if (await dialog.isVisible().catch(() => false)) {
      const submit = dialog.getByRole('button', { name: /^submit$/i });
      if (!(await submit.isEnabled().catch(() => false))) {
        const picker = dialog.getByRole('combobox').first().or(dialog.getByText(/not connected/i).first());
        await picker.click({ timeout: 10_000 }).catch(() => undefined);
        await popup.waitForTimeout(2_000);
        const options = popup.getByRole('option');
        const names = await options.allInnerTexts().catch(() => [] as string[]);
        log(`>>> [${persona}] connection choices: ${names.join(' | ').replace(/\s+/g, ' ').slice(0, 200)}`);
        // The list is a menu, not options: "No connections available" and "Create new connection".
        const existing = popup.getByText(new RegExp(`hrtest-${persona}@`, 'i')).first();
        const create = popup.getByText(/create new connection/i).first();
        const signInWait = popup.context().waitForEvent('page', { timeout: 20_000 }).catch(() => undefined);
        if (await existing.isVisible().catch(() => false)) await existing.click({ timeout: 10_000 }).catch(() => undefined);
        else if (await create.isVisible().catch(() => false)) {
          log(`>>> [${persona}] pressing "Create new connection".`);
          await create.click({ timeout: 10_000 }).catch(() => undefined);
        } else log(`>>> [${persona}] no "Create new connection" entry found.`);
        // A sign-in window may open for the new connection; the stored sign-in normally completes it.
        const signInPage = await signInWait;
        if (signInPage) {
          const tile = signInPage.getByText(new RegExp(`hrtest-${persona}@`, 'i')).first();
          if (await tile.isVisible({ timeout: 15_000 }).catch(() => false)) await tile.click().catch(() => undefined);
          await signInPage.waitForEvent('close', { timeout: 90_000 }).catch(() => undefined);
        }
        await popup.waitForTimeout(5_000);
      }
      if (await submit.isEnabled().catch(() => false)) {
        log(`>>> [${persona}] pressing "Submit".`);
        await submit.click({ timeout: 10_000 }).catch(() => undefined);
        await popup.waitForTimeout(8_000);
        break;
      }
      continue;
    }
    const buttons = popup.getByRole('button', { name: confirm });
    const n = await buttons.count();
    let clicked = false;
    for (let i = 0; i < n; i++) {
      const b = buttons.nth(i);
      if ((await b.isVisible().catch(() => false)) && (await b.isEnabled().catch(() => false))) {
        const label = (await b.innerText().catch(() => '')).trim();
        log(`>>> [${persona}] pressing "${label}".`);
        const signInWait = popup.context().waitForEvent('page', { timeout: 30_000 }).catch(() => undefined);
        await b.click({ timeout: 10_000 }).catch(() => undefined);
        clicked = true;
        if (/^create$/i.test(label)) {
          // Create opens the connector's own sign-in window; with the stored sign-in it closes by itself,
          // otherwise this user's account tile is picked. The page shows "Signing in..." until it is done.
          const signInPage = await signInWait;
          if (signInPage) {
            log(`>>> [${persona}] connector sign-in window opened.`);
            for (let s = 0; s < 24 && !signInPage.isClosed(); s++) {
              const tile = signInPage.getByText(new RegExp(`hrtest-${persona}@`, 'i')).first();
              if (await tile.isVisible().catch(() => false)) await tile.click({ timeout: 10_000 }).catch(() => undefined);
              const accept = signInPage.getByRole('button', { name: /^(accept|yes|continue|next)$/i }).first();
              if (await accept.isVisible().catch(() => false)) await accept.click({ timeout: 10_000 }).catch(() => undefined);
              await popup.waitForTimeout(5_000);
            }
            if (!signInPage.isClosed()) {
              const t = (await signInPage.locator('body').innerText().catch(() => '')).replace(/\s+/g, ' ');
              log(`>>> [${persona}] connector sign-in still open: ${t.slice(0, 200)}`);
              await signInPage.screenshot({ path: path.join(folder, `connection-${persona}-signin.png`) }).catch(() => undefined);
            }
          }
          await popup.getByText(/signing in/i).first().waitFor({ state: 'hidden', timeout: 120_000 }).catch(() => undefined);
          const pickSubmit = popup.getByRole('button', { name: /^submit$/i }).first();
          await popup.waitForTimeout(3_000);
          if (await pickSubmit.isEnabled().catch(() => false)) {
            log(`>>> [${persona}] connection created; pressing "Submit".`);
            await pickSubmit.click({ timeout: 10_000 }).catch(() => undefined);
            await popup.waitForTimeout(8_000);
            step = 99; // done
          }
        }
        break;
      }
    }
    if (!clicked && /connected|you can close|all set|success/i.test(text)) break;
    if (!clicked && step > 3) break;
  }
  if (!popup.isClosed()) await popup.close();
  await page.bringToFront();
}

for (const persona of selectedPersonas) {
  test(`sign in as ${persona}`, async () => {
    const profile = path.join(root, 'profiles', persona);
    fs.mkdirSync(profile, { recursive: true });
    fs.mkdirSync(path.dirname(authFile(persona)), { recursive: true });
    const context = await chromium.launchPersistentContext(profile, {
      channel: process.env.HR_E2E_BROWSER || 'chrome', headless: false, viewport: { width: 1400, height: 900 },
    });
    const page = context.pages()[0] || (await context.newPage());
    // No step may wait without a limit; long waits below pass their own timeout.
    context.setDefaultTimeout(20_000);
    context.setDefaultNavigationTimeout(120_000);
    const save = async (step: string) => {
      await context.storageState({ path: authFile(persona) });
      log(`>>> [${persona}] sign-in stored (${step}).`);
    };
    try {
      log(`>>> [${persona}] opening D365.`);
      await page.goto(d365Url('USMF'), { waitUntil: 'commit' });

      // Fill the account name (not the password) when HR_E2E_UPN_DOMAIN is set, and stop at the password page.
      const domain = process.env.HR_E2E_UPN_DOMAIN;
      const account = page.locator('input[name="loginfmt"]');
      if (domain && (await account.waitFor({ state: 'visible', timeout: 30_000 }).then(() => true, () => false))) {
        await account.fill(`hrtest-${persona}@${domain}`);
        await page.locator('input[type="submit"]').click();
        log(`>>> [${persona}] account name entered: type the password in the browser.`);
      }

      // Signed in when the page is back on the D365 host and has its title.
      const d365Host = new URL(d365Url('USMF')).hostname;
      for (let i = 0; ; i++) {
        const host = (() => { try { return new URL(page.url()).hostname; } catch { return ''; } })();
        const title = await page.title().catch(() => '');
        if (host === d365Host && /Finance and Operations/i.test(title)) break;
        if (i % 6 === 0) log(`>>> [${persona}] waiting for D365 (now on ${host || 'a blank page'}).`);
        if (i > 180) throw new Error('D365 did not open within 15 minutes');
        await new Promise((r) => setTimeout(r, 5_000));
      }
      await save('D365');

      const launcher = page.locator(`${ROOT} .fcc-fa-launcher`);
      if (!(await launcher.waitFor({ state: 'visible', timeout: 90_000 }).then(() => true, () => false))) {
        log(`>>> [${persona}] no HR Assistant button (expected only for the no-role user).`);
        return;
      }
      await launcher.click({ force: true });
      const signIn = page.locator(`${ROOT} .fcc-fa-signin`);
      if (await signIn.first().waitFor({ state: 'visible', timeout: 30_000 }).then(() => true, () => false)) {
        log(`>>> [${persona}] HR Assistant asks to sign in: complete the pop-up.`);
        await signIn.first().click();
      }
      await page.locator(`${ROOT} textarea:enabled`).waitFor({ timeout: 10 * 60_000 });
      await save('HR Assistant');

      // The first HR question makes the user's own connector connection; the agent may ask to allow it.
      log(`>>> [${persona}] asking one question; allow the connection in the chat if it asks.`);
      await sendD365(page, firstQuestion);
      log(`>>> [${persona}] question sent.`);
      // A real answer is an agent bubble after the latest question, with nothing pending, no sign-in
      // button and no connection request. A sign-in card is clicked here; the pop-up completes on its
      // own or needs the person once.
      const answered = (r: string) => {
        const bubbles = Array.from(document.querySelectorAll(r + ' .fcc-fa-message'));
        let q = -1;
        bubbles.forEach((b, i) => { if (b.classList.contains('fcc-fa-user')) q = i; });
        const lastBubble = bubbles[bubbles.length - 1] as HTMLElement | undefined;
        const busy = document.querySelector(r + ' .fcc-fa-waiting');
        const b = document.querySelector(r + " button[aria-label='New chat']") as HTMLButtonElement | null;
        return q >= 0 && bubbles.length - 1 > q && !!lastBubble && lastBubble.classList.contains('fcc-fa-agent')
          && !busy && !!b && !b.disabled && !lastBubble.querySelector('.fcc-fa-signin')
          && !/connection required|set up connection/i.test(lastBubble.innerText);
      };
      let connectTries = 0;
      for (let i = 0; i < 180; i++) {
        if (await page.evaluate(answered, ROOT)) break;
        const lastText = (await page.locator(`${ROOT} .fcc-fa-message.fcc-fa-agent`).last().innerText().catch(() => ''));
        if (/connection required|set up connection/i.test(lastText) && connectTries < 2) {
          connectTries++;
          log(`>>> [${persona}] connection required: opening "Set up connection" (try ${connectTries}).`);
          await setUpConnection(page, persona);
          await sendD365(page, firstQuestion);
          log(`>>> [${persona}] question sent again.`);
          continue;
        }
        const card = page.locator(`${ROOT} .fcc-fa-message.fcc-fa-agent`).last().locator('.fcc-fa-signin');
        if ((await card.count()) && (await card.isEnabled().catch(() => false))) {
          log(`>>> [${persona}] the assistant asks to sign in: complete the pop-up if it does not close by itself.`);
          await card.click().catch(() => undefined);
          await page.waitForTimeout(15_000);
        }
        await page.waitForTimeout(5_000);
      }
      if (!(await page.evaluate(answered, ROOT))) throw new Error('no answer within 15 minutes');
      const last = (await page.locator(`${ROOT} .fcc-fa-message.fcc-fa-agent`).allInnerTexts()).pop() || '';
      log(`>>> [${persona}] first answer: ${last.replace(/\s+/g, ' ').slice(0, 160)}`);
      await save('after first answer');

      if (teamsAppUrl) {
        log(`>>> [${persona}] Teams: send one message to the agent; the window closes after 3 minutes.`);
        await page.goto(teamsAppUrl);
        await page.waitForTimeout(3 * 60_000);
        await save('Teams');
      }
    } finally {
      await context.close();
    }
  });
}
