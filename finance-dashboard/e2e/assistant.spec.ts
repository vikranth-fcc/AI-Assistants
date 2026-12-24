// The assistant with AI off: T10 and T12 to T14 from docs/08-test-plan.md, and its layout, as a
// user meets it. Each test loads the page afresh, so it starts from the original sample data.
import { expect, test, type Page } from '@playwright/test';

type Role = 'fm' | 'ap' | 'cfo';
const ROLE_NAME: Record<Role, string> = { fm: 'Finance Manager', ap: 'AP Manager', cfo: 'CFO' };

const chat = (page: Page) => page.getByRole('dialog', { name: 'Finance assistant' });
const launcher = (page: Page) => page.getByRole('button', { name: 'Finance assistant' });

async function open(page: Page, role: Role) {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(`/#role=${role}`);
  await expect(page.getByRole('main', { name: ROLE_NAME[role] })).toBeVisible();
  await launcher(page).click();
  await expect(chat(page).getByRole('textbox', { name: 'Message' })).toBeFocused();
}

async function say(page: Page, text: string) {
  await chat(page).getByRole('textbox', { name: 'Message' }).fill(text);
  await page.keyboard.press('Enter');
  await expect(chat(page).getByText('Working on it…')).toBeHidden();
}

test('T10: a reminder to Marina is refused after the dispute is confirmed', async ({ page }) => {
  await open(page, 'fm');
  await say(page, 'Draft a reply to Marina');
  const email = page.getByRole('dialog', { name: 'Dispute on invoice CINV-5521' });
  await email.getByRole('button', { name: 'Review and send' }).click();
  await email.getByRole('button', { name: 'Confirm and send' }).click();
  await expect(email.getByText(/Done in the sample data/)).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(email).toBeHidden();
  // Escape closed the email only, and the user is back in the message box.
  await expect(chat(page).getByRole('textbox', { name: 'Message' })).toBeFocused();
  await say(page, 'Send a reminder to Marina');
  await expect(
    chat(page).getByText('Reminders to Marina Contracting are paused because of an open dispute.'),
  ).toBeVisible();
  await expect(chat(page).getByRole('button', { name: 'Confirm' })).toHaveCount(0);
});

test('T12, T13 and T14: refused or not prepared, with the reason', async ({ page }) => {
  await open(page, 'fm');
  await say(page, 'Mark Consolidation as done');
  await expect(chat(page).getByText(/Consolidation has to wait/)).toBeVisible();
  await say(page, 'do not approve PO-7731');
  await expect(chat(page).getByText(/I have not prepared anything/)).toBeVisible();
  await say(page, 'approve PAY-0917');
  await expect(chat(page).getByText(/approved and released in D365/)).toBeVisible();
  await expect(chat(page).getByRole('button', { name: 'Confirm' })).toHaveCount(0);
});

test('a change is confirmed in the chat with the keyboard, and the page follows', async ({
  page,
}) => {
  await open(page, 'fm');
  const title = page.getByRole('heading', { level: 1 });
  await expect(title).toContainText('11 approvals are waiting');
  await say(page, 'Approve PINV-10497');
  const confirm = chat(page).getByRole('button', { name: 'Confirm' });
  await expect(confirm).toBeInViewport({ ratio: 1 });
  // Enter again, as with a held key, sends an empty message and confirms nothing.
  await page.keyboard.press('Enter');
  await expect(title).toContainText('11 approvals are waiting');
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Shift+Tab');
  await expect(confirm).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(chat(page).getByText(/Done in the sample data/)).toBeVisible();
  await expect(title).toContainText('10 approvals are waiting');
});

test('opens the presentation builder for the bank', async ({ page }) => {
  await open(page, 'cfo');
  await say(page, 'Prepare slides for the bank');
  await expect(page.getByRole('dialog', { name: 'Create a presentation' })).toBeVisible();
});

for (const width of [360, 768, 1280, 1920]) {
  test(`fits at ${String(width)} px, with a confirmation and a long answer`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    const errors: string[] = [];
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text());
    });
    await open(page, 'ap');
    await say(page, 'What is on hold?');
    await say(page, 'Ask the buyer about PV-20931');
    await expect(chat(page).getByRole('button', { name: 'Confirm' })).toBeVisible();
    await page.screenshot({ path: `test-results/assistant-${String(width)}.png` });
    const found = await chat(page).evaluate((panel) => {
      const outer = panel.getBoundingClientRect();
      const wide = [...panel.querySelectorAll('*')].filter((el) => {
        const box = el.getBoundingClientRect();
        // Hidden text for screen readers has no visible size.
        return box.width > 1 && (box.left < outer.left - 1 || box.right > outer.right + 1);
      });
      const low = [...panel.querySelectorAll('button')].filter((el) => {
        const { height } = el.getBoundingClientRect();
        return height > 0 && height < 44;
      });
      const inside =
        outer.left >= 0 &&
        outer.top >= 0 &&
        outer.right <= document.documentElement.clientWidth &&
        outer.bottom <= window.innerHeight;
      return { wide: wide.length, low: low.map((el) => el.textContent), inside };
    });
    expect(found).toEqual({ wide: 0, low: [], inside: true });
    expect(errors).toEqual([]);
    await page.keyboard.press('Escape');
    await expect(chat(page)).toBeHidden();
    await expect(launcher(page)).toBeFocused();
  });
}
