// Scenarios T01 to T08, T12 and T15 from docs/08-test-plan.md, as a user does them.
// Each test loads the page afresh, so it starts from the original sample data.
import { expect, test, type Page } from '@playwright/test';

type Role = 'fm' | 'ap' | 'cfo';
const ROLE_NAME: Record<Role, string> = {
  fm: 'Finance Manager',
  ap: 'AP Manager',
  cfo: 'CFO',
};

async function open(page: Page, role: Role) {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(`/#role=${role}`);
  await expect(page.getByRole('main', { name: ROLE_NAME[role] })).toBeVisible();
}

async function switchRole(page: Page, role: Role) {
  await page
    .getByRole('group', { name: 'Role' })
    .getByRole('button', { name: ROLE_NAME[role] })
    .click();
  await expect(page.getByRole('main', { name: ROLE_NAME[role] })).toBeVisible();
}

const orders = (page: Page) => page.getByRole('region', { name: 'Purchase order approvals' });
const list = (page: Page, heading: 'Waiting for you' | 'With other approvers') =>
  orders(page)
    .locator('.fd-po > div')
    .filter({ has: page.getByRole('heading', { name: heading }) });
const dialog = (page: Page) => page.getByRole('dialog');

async function openOrder(page: Page, id: string) {
  await orders(page)
    .getByRole('button', { name: new RegExp(id) })
    .click();
  await expect(dialog(page).getByRole('heading', { name: `Purchase order ${id}` })).toBeVisible();
}

async function closeDrawer(page: Page) {
  await page.keyboard.press('Escape');
  await expect(dialog(page)).toBeHidden();
}

/** Approve the open order: the summary, then Confirm, then the result. */
async function approve(page: Page, id: string, result: string) {
  await openOrder(page, id);
  await dialog(page).getByRole('button', { name: 'Approve' }).click();
  await expect(dialog(page).getByText('Check before you confirm')).toBeVisible();
  await dialog(page).getByRole('button', { name: 'Confirm' }).click();
  await expect(dialog(page).getByText(`Done in the sample data. ${result}.`)).toBeVisible();
  await closeDrawer(page);
}

const row = (page: Page, where: 'Waiting for you' | 'With other approvers', id: string) =>
  list(page, where).getByRole('button', { name: new RegExp(id) });

test('T01: AP approves PO-7759 and it moves to the Finance Manager', async ({ page }) => {
  await open(page, 'ap');
  await expect(row(page, 'Waiting for you', 'PO-7759')).toBeVisible();
  await approve(page, 'PO-7759', 'Goes to the Finance Manager');
  await expect(row(page, 'With other approvers', 'PO-7759')).toContainText(
    'Finance Manager: waiting',
  );
  await expect(row(page, 'Waiting for you', 'PO-7759')).toHaveCount(0);
});

test('T02: the Finance Manager, then the CFO, approves PO-7759', async ({ page }) => {
  await open(page, 'ap');
  await approve(page, 'PO-7759', 'Goes to the Finance Manager');
  await switchRole(page, 'fm');
  await approve(page, 'PO-7759', 'Goes to the CFO');
  await switchRole(page, 'cfo');
  await expect(row(page, 'Waiting for you', 'PO-7759')).toBeVisible();
  await approve(page, 'PO-7759', 'The order is fully approved and can be sent to the vendor');
  await expect(orders(page).getByRole('button', { name: /PO-7759/ })).toHaveCount(0);
});

test('T03: PO-7755 completes after AP and the Finance Manager, without the CFO', async ({
  page,
}) => {
  await open(page, 'ap');
  await approve(page, 'PO-7755', 'Goes to the Finance Manager');
  await switchRole(page, 'fm');
  await approve(page, 'PO-7755', 'The order is fully approved and can be sent to the vendor');
  await expect(orders(page).getByRole('button', { name: /PO-7755/ })).toHaveCount(0);
});

test('T04: the CFO can view PO-7755 while it is with AP, but not act', async ({ page }) => {
  await open(page, 'cfo');
  await expect(row(page, 'With other approvers', 'PO-7755')).toBeVisible();
  await openOrder(page, 'PO-7755');
  await expect(
    dialog(page).getByText(
      'This order is waiting for the AP Manager. You can view it, but not approve it now.',
    ),
  ).toBeVisible();
  await expect(dialog(page).getByRole('button', { name: 'Approve' })).toHaveCount(0);
  await expect(dialog(page).getByRole('button', { name: 'Reject' })).toHaveCount(0);
});

test('T05: the CFO rejects PO-7736 with no comment and is asked for one', async ({ page }) => {
  await open(page, 'cfo');
  await openOrder(page, 'PO-7736');
  await dialog(page).getByRole('button', { name: 'Reject' }).click();
  await expect(dialog(page).getByRole('alert')).toHaveText(
    'Add a comment that explains why you reject PO-7736.',
  );
  await expect(dialog(page).getByRole('button', { name: 'Confirm' })).toHaveCount(0);
  await closeDrawer(page);
  await expect(row(page, 'Waiting for you', 'PO-7736')).toBeVisible();
});

test('T06: PO-7748 warns that it is KWD 52,000 over the IT budget', async ({ page }) => {
  await open(page, 'cfo');
  await openOrder(page, 'PO-7748');
  await expect(dialog(page).getByRole('note')).toContainText(
    'Over budget. This order is KWD 52,000.000 more than the IT budget has left.',
  );
  // A warning, not a block.
  await expect(dialog(page).getByRole('button', { name: 'Approve' })).toBeVisible();
});

const held = (page: Page) => page.getByRole('region', { name: 'Invoices on hold' });

async function openInvoice(page: Page, id: string) {
  await held(page)
    .getByRole('button', { name: new RegExp(id) })
    .click();
  await expect(dialog(page).getByRole('heading', { name: `Invoice ${id}` })).toBeVisible();
}

test('T07: AP releases PV-20888 and overdue on hold falls from 359K to 318K', async ({ page }) => {
  await open(page, 'ap');
  const headline = page.getByRole('heading', { level: 1 });
  await expect(headline).toContainText('KWD 359K');
  await openInvoice(page, 'PV-20888');
  await dialog(page).getByRole('button', { name: 'Release to approval' }).click();
  await expect(
    dialog(page).getByText('The hold is removed and the invoice goes to approval. It is not paid'),
  ).toBeVisible();
  await dialog(page).getByRole('button', { name: 'Confirm' }).click();
  await expect(dialog(page).getByText(/^Done in the sample data/)).toBeVisible();
  await closeDrawer(page);
  await expect(headline).toContainText('KWD 318K');
  await expect(held(page).getByRole('button', { name: /PV-20888/ })).toHaveCount(0);
});

test('T08: AP tries to release PV-20960 and is refused as a possible duplicate', async ({
  page,
}) => {
  await open(page, 'ap');
  await openInvoice(page, 'PV-20960');
  await dialog(page).getByRole('button', { name: 'Release to approval' }).click();
  await expect(dialog(page).getByRole('alert')).toContainText(
    'PV-20960 may be a duplicate, so it cannot be released here.',
  );
  await expect(dialog(page).getByRole('button', { name: 'Confirm' })).toHaveCount(0);
  await closeDrawer(page);
  await expect(held(page).getByRole('button', { name: /PV-20960/ })).toBeVisible();
});

test('T12: Consolidation cannot be marked done while other tasks are open', async ({ page }) => {
  await open(page, 'fm');
  await page.getByRole('button', { name: 'Mark done: Consolidation' }).click();
  await expect(dialog(page).getByRole('alert')).toHaveText(
    'Consolidation has to wait until the other close tasks are done.',
  );
  await expect(dialog(page).getByRole('button', { name: 'Confirm' })).toHaveCount(0);
});

/** The rows of the activity log, as text, newest first. */
async function activity(page: Page): Promise<string[][]> {
  await page.getByRole('button', { name: 'Activity' }).click();
  const table = dialog(page).getByRole('table');
  await expect(table).toBeVisible();
  const rows = await table.locator('tbody tr').all();
  const text = await Promise.all(rows.map((r) => r.locator('td').allInnerTexts()));
  await closeDrawer(page);
  return text;
}

test('T15: cancel changes nothing and nothing is logged as done', async ({ page }) => {
  await open(page, 'ap');
  await openOrder(page, 'PO-7759');
  await dialog(page).getByRole('button', { name: 'Approve' }).click();
  await dialog(page).getByRole('button', { name: 'Cancel' }).click();
  // Back to the form, with nothing changed.
  await expect(dialog(page).getByRole('button', { name: 'Approve' })).toBeVisible();
  await closeDrawer(page);
  await expect(row(page, 'Waiting for you', 'PO-7759')).toBeVisible();

  await openInvoice(page, 'PV-20888');
  await dialog(page).getByRole('button', { name: 'Release to approval' }).click();
  await dialog(page).getByRole('button', { name: 'Cancel' }).click();
  await closeDrawer(page);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('KWD 359K');

  const log = await activity(page);
  expect(log).toHaveLength(2);
  for (const entry of log) {
    expect(entry.at(-1)).toBe('Cancelled, nothing changed');
  }
  expect(log.map((e) => e[4])).toEqual(['PV-20888', 'PO-7759']);
});

test('double-clicking Confirm runs the action once', async ({ page }) => {
  await open(page, 'ap');
  await openOrder(page, 'PO-7759');
  await dialog(page).getByRole('button', { name: 'Approve' }).click();
  await dialog(page).getByRole('button', { name: 'Confirm' }).dblclick();
  await expect(dialog(page).getByText(/^Done in the sample data/)).toBeVisible();
  await closeDrawer(page);
  await expect(row(page, 'With other approvers', 'PO-7759')).toContainText(
    'Finance Manager: waiting',
  );
  const log = await activity(page);
  expect(log.filter((e) => e.at(-1) === 'Done')).toHaveLength(1);
  expect(log.filter((e) => e.at(-1)?.startsWith('Refused'))).toHaveLength(0);
});

test('refusals are logged, and Undo puts the sample data back', async ({ page }) => {
  await open(page, 'ap');
  await openInvoice(page, 'PV-20960');
  await dialog(page).getByRole('button', { name: 'Release to approval' }).click();
  await closeDrawer(page);

  await openInvoice(page, 'PV-20888');
  await dialog(page).getByRole('button', { name: 'Release to approval' }).click();
  await dialog(page).getByRole('button', { name: 'Confirm' }).click();
  await dialog(page).getByRole('button', { name: 'Undo' }).click();
  await expect(dialog(page).getByText('Undone. The sample data is back as it was.')).toBeVisible();
  await closeDrawer(page);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('KWD 359K');

  const log = await activity(page);
  expect(log.map((e) => [e[3], e[4], e.at(-1)])).toEqual([
    ['Undo', 'PV-20888', 'Done'],
    ['Release invoice', 'PV-20888', 'Undone'],
    [
      'Release invoice',
      'PV-20960',
      'Refused: PV-20960 may be a duplicate, so it cannot be released here. Compare it with the earlier invoice from Northwind Cloud Hosting in D365.',
    ],
  ]);
});

for (const way of ['Escape', 'Close'] as const) {
  test(`focus goes to the panel heading when the approved order has moved on: ${way}`, async ({
    page,
  }) => {
    await open(page, 'ap');
    await openOrder(page, 'PO-7759');
    await dialog(page).getByRole('button', { name: 'Approve' }).click();
    await dialog(page).getByRole('button', { name: 'Confirm' }).click();
    await expect(dialog(page).getByText(/Done in the sample data/)).toBeVisible();
    await expect(page.getByRole('button', { name: /PO-7759/, includeHidden: true })).toHaveCount(1);
    if (way === 'Escape') await page.keyboard.press('Escape');
    else await dialog(page).getByRole('button', { name: 'Close' }).last().click();
    await expect(dialog(page)).toBeHidden();
    await expect(
      orders(page).getByRole('heading', { name: 'Purchase order approvals' }),
    ).toBeFocused();
  });
}

test('focus stays on the page after a close task is marked done', async ({ page }) => {
  await open(page, 'fm');
  await page.getByRole('button', { name: 'Mark done: Expense allocation, UAE' }).click();
  await dialog(page).getByRole('button', { name: 'Confirm' }).click();
  await expect(page.getByRole('button', { name: /Expense allocation/ })).toHaveCount(0);
  await page.waitForTimeout(500);
  if (await dialog(page).isVisible()) await page.keyboard.press('Escape');
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
});
