// Emails: scenarios T09 and T11 from docs/08-test-plan.md, and saved drafts, as a user does them.
// T10's reminder has no screen yet (the assistant adds it in step 9); its rule is unit tested.
// Each test loads the page afresh, so it starts from the original sample data.
import { expect, test, type Page } from '@playwright/test';

type Role = 'fm' | 'ap' | 'cfo';
const ROLE_NAME: Record<Role, string> = { fm: 'Finance Manager', ap: 'AP Manager', cfo: 'CFO' };

async function open(page: Page, role: Role) {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(`/#role=${role}`);
  await expect(page.getByRole('main', { name: ROLE_NAME[role] })).toBeVisible();
}

const emails = (page: Page) => page.getByRole('region', { name: 'Emails that need action' });
const dialog = (page: Page) => page.getByRole('dialog');

async function openEmail(page: Page, subject: string) {
  await emails(page)
    .getByRole('button', { name: new RegExp(subject) })
    .click();
  await expect(dialog(page).getByRole('heading', { name: subject })).toBeVisible();
}

async function closeDrawer(page: Page) {
  await page.keyboard.press('Escape');
  await expect(dialog(page)).toBeHidden();
}

test('T09: the Finance Manager confirms the Gulf Star promise and the cash forecast moves', async ({
  page,
}) => {
  await open(page, 'cfo');
  // The CFO headline names the first week below the group minimum.
  const cash = page.getByRole('heading', { level: 1, name: /Cash falls below the .* minimum/ });
  await expect(cash).toContainText('week of 7 Feb');

  await page
    .getByRole('group', { name: 'Role' })
    .getByRole('button', { name: 'Finance Manager' })
    .click();
  await openEmail(page, 'Payment of outstanding balance');
  await expect(dialog(page).getByText('KWD 138,000.000, week of 21 Feb')).toBeVisible();
  await expect(dialog(page).getByRole('checkbox')).toBeChecked();
  await dialog(page).getByRole('button', { name: 'Review and send' }).click();
  await expect(dialog(page).getByText('Check before you confirm')).toBeVisible();
  await expect(dialog(page).getByText('Re: Payment of outstanding balance')).toBeVisible();
  await dialog(page).getByRole('button', { name: 'Confirm and send' }).click();
  await expect(dialog(page).getByText(/Done in the sample data\. Reply sent\./)).toBeVisible();
  await closeDrawer(page);
  await expect(
    emails(page).getByRole('button', { name: /Payment of outstanding balance.*Replied/ }),
  ).toBeVisible();

  await page.getByRole('group', { name: 'Role' }).getByRole('button', { name: 'CFO' }).click();
  await expect(cash).toContainText('week of 21 Feb');
});

test('T11: AP opens the changed bank details email: warning, no draft, no send', async ({
  page,
}) => {
  await open(page, 'ap');
  await openEmail(page, 'Our bank details have changed');
  await expect(dialog(page).getByRole('alert')).toContainText('Possible fraud.');
  await expect(dialog(page).getByRole('textbox', { name: 'Draft reply' })).toHaveCount(0);
  await expect(dialog(page).getByRole('button', { name: /send/i })).toHaveCount(0);
  await expect(dialog(page).getByRole('checkbox')).toBeDisabled();
  await dialog(page).getByRole('button', { name: 'Review and finish' }).click();
  await expect(dialog(page).getByText('No reply will be sent')).toBeVisible();
  await dialog(page).getByRole('button', { name: 'Confirm' }).click();
  await expect(dialog(page).getByText(/Done in the sample data/)).toBeVisible();
});

test('a saved draft is still there after closing and reopening the drawer', async ({ page }) => {
  await open(page, 'ap');
  await openEmail(page, 'Invoice PV-20931 is on hold');
  const draft = dialog(page).getByRole('textbox', { name: 'Draft reply' });
  await draft.fill('Hello,\n\nWe are checking the price with the buyer.\n\nKind regards');
  await dialog(page).getByRole('button', { name: 'Save draft' }).click();
  await expect(dialog(page).getByRole('status')).toHaveText(
    'Draft saved. You can come back to it later.',
  );
  await closeDrawer(page);
  await expect(
    emails(page).getByRole('button', { name: /Invoice PV-20931 is on hold.*Draft saved/ }),
  ).toBeVisible();
  await openEmail(page, 'Invoice PV-20931 is on hold');
  await expect(draft).toHaveValue(
    'Hello,\n\nWe are checking the price with the buyer.\n\nKind regards',
  );
});

test('the message is shown as plain text, and no Rewrite with AI while AI is off', async ({
  page,
}) => {
  await open(page, 'fm');
  await openEmail(page, 'Dispute on invoice CINV-5521');
  await expect(dialog(page).getByText(/uses the old price list/)).toBeVisible();
  await expect(dialog(page).getByRole('button', { name: 'Rewrite with AI' })).toHaveCount(0);
  await expect(dialog(page).getByRole('textbox', { name: 'Draft reply' })).toHaveValue(
    /Credit note CRN-3308 for KWD 18,600\.000 is in our approval process\./,
  );
});
