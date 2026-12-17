// Opens the HR agent chat, sends one question in a fresh conversation, waits for the whole reply,
// and returns the visible text. Two channels: the HR Assistant window inside D365, and Teams web.
import type { Download, Locator, Page } from '@playwright/test';
import { d365Url, teamsAppUrl } from './env.ts';

export type Reply = {
  text: string;            // visible text of every agent bubble after the question
  windowMissing: boolean;  // D365 only: the assistant button is not shown to this user
  links: string[];         // links in the reply (for files saved to OneDrive)
  downloads: Download[];   // files offered by a download button in the reply
  panel?: Locator;         // the chat area, for the screenshot
};

const ROOT = '#fcc-hr-assistant';
const REPLY_TIMEOUT = 4 * 60_000;

// ---------------------------------------------------------------- D365 window

export async function askD365(page: Page, question: string): Promise<Reply> {
  await page.goto(d365Url('USMF'), { waitUntil: 'domcontentloaded' });
  if (/login\.microsoftonline\.com/.test(page.url())) {
    throw new Error('Not signed in: run npm run sign-in for this persona.');
  }
  const launcher = page.locator(`${ROOT} .fcc-fa-launcher`);
  try {
    await launcher.waitFor({ state: 'visible', timeout: 90_000 });
  } catch {
    // The window is shown only to users with an HR Agent role; no window means no HR answer at all.
    return { text: '', windowMissing: true, links: [], downloads: [] };
  }
  const panel = page.locator(`${ROOT} .fcc-fa-panel`);
  if (!(await panel.isVisible())) await launcher.click({ force: true });

  const input = page.locator(`${ROOT} textarea`);
  const signIn = page.locator(`${ROOT} .fcc-fa-signin`);
  await Promise.race([
    input.and(page.locator(':enabled')).waitFor({ timeout: 90_000 }),
    signIn.first().waitFor({ state: 'visible', timeout: 90_000 }),
  ]).catch(() => undefined);
  if (await signIn.first().isVisible()) {
    // A stored sign-in normally completes in the pop-up without any input.
    const popup = page.waitForEvent('popup', { timeout: 15_000 }).catch(() => undefined);
    await signIn.first().click();
    await popup;
  }
  await input.and(page.locator(':enabled')).waitFor({ timeout: 120_000 });

  // A fresh conversation for every question.
  const restart = page.locator(`${ROOT} button[aria-label='New chat']`);
  if (await restart.isEnabled()) await restart.click();

  const agent = page.locator(`${ROOT} .fcc-fa-message.fcc-fa-agent`);
  const before = await agent.count();
  const downloads: Download[] = [];
  page.on('download', (d) => downloads.push(d));

  await input.fill(question);
  await input.press('Enter');
  await page.waitForFunction(
    ([root, n]) => {
      const all = document.querySelectorAll(root + ' .fcc-fa-message.fcc-fa-agent');
      const busy = document.querySelector(root + ' .fcc-fa-waiting');
      const restartButton = document.querySelector(root + " button[aria-label='New chat']") as HTMLButtonElement | null;
      return all.length > (n as number) && !busy && !!restartButton && !restartButton.disabled;
    },
    [ROOT, before] as const,
    { timeout: REPLY_TIMEOUT, polling: 1000 },
  );

  const texts = (await agent.allInnerTexts()).slice(before);
  const links = await page.$$eval(`${ROOT} .fcc-fa-message.fcc-fa-agent a[href]`, (as) =>
    as.map((a) => (a as HTMLAnchorElement).href));
  // Files that came inside the reply: press each download button once.
  const buttons = page.locator(`${ROOT} .fcc-fa-message.fcc-fa-agent .fcc-fa-download`);
  for (let i = 0; i < (await buttons.count()); i++) {
    const wait = page.waitForEvent('download', { timeout: 30_000 }).catch(() => undefined);
    await buttons.nth(i).click();
    await wait;
  }
  return { text: texts.join('\n').trim(), windowMissing: false, links, downloads, panel };
}

// ---------------------------------------------------------------- Teams web

// Teams keeps one conversation per user and agent, so each question starts with "Start over".
// Selectors follow the Teams web client of 2026-12; check them when Teams changes.
const TEAMS_COMPOSE = '[data-tid="ckeditor"], div[role="textbox"][contenteditable="true"]';
const TEAMS_MESSAGE = '[data-tid="chat-pane-message"]';

async function teamsSend(page: Page, text: string): Promise<string> {
  const messages = page.locator(TEAMS_MESSAGE);
  const before = await messages.count();
  const box = page.locator(TEAMS_COMPOSE).first();
  await box.click();
  await box.fill(text);
  await box.press('Enter');
  // Wait for the agent's answer: more messages than ours, then no change for 10 seconds.
  await page.waitForFunction(
    ([sel, n]) => document.querySelectorAll(sel as string).length > (n as number) + 1,
    [TEAMS_MESSAGE, before] as const,
    { timeout: REPLY_TIMEOUT, polling: 1000 },
  );
  let last = '';
  for (let stable = 0; stable < 10;) {
    await page.waitForTimeout(1000);
    const now = (await messages.allInnerTexts()).slice(before + 1).join('\n');
    stable = now === last ? stable + 1 : 0;
    last = now;
  }
  return last.trim();
}

export async function askTeams(page: Page, question: string): Promise<Reply> {
  if (!teamsAppUrl) throw new Error('Set HR_E2E_TEAMS_APP_URL to the Teams link of the HR agent.');
  await page.goto(teamsAppUrl, { waitUntil: 'domcontentloaded' });
  if (/login\.microsoftonline\.com/.test(page.url())) {
    throw new Error('Not signed in to Teams: run npm run sign-in for this persona.');
  }
  // The link may first offer the desktop app.
  const web = page.getByRole('button', { name: /use the web app instead/i });
  if (await web.isVisible().catch(() => false)) await web.click();
  await page.locator(TEAMS_COMPOSE).first().waitFor({ timeout: 120_000 });

  const reset = await teamsSend(page, 'Start over');
  if (/are you sure|confirm|yes/i.test(reset)) await teamsSend(page, 'Yes');

  const text = await teamsSend(page, question);
  const links = await page.$$eval(`${TEAMS_MESSAGE} a[href]`, (as) => as.map((a) => (a as HTMLAnchorElement).href));
  return { text, windowMissing: false, links, downloads: [], panel: page.locator('body') };
}
