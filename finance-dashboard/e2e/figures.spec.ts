// Every figure in docs/08-test-plan.md, read from the screens as a user sees them.
import { expect, test, type Page } from '@playwright/test';

type EntityLabel = 'All entities' | 'Kuwait' | 'Saudi Arabia' | 'UAE' | 'Qatar';

async function open(page: Page, role: 'fm' | 'ap' | 'cfo', entity: EntityLabel, ytd = false) {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(`/#role=${role}`);
  await page.getByLabel('Legal entity').selectOption({ label: entity });
  if (ytd) await page.getByLabel('Period').selectOption({ label: 'Year to date' });
}

/** The exact figure and the lines under it, from the key figure with this label. */
function kpi(page: Page, label: string | RegExp) {
  const tile = page
    .locator('.fd-kpi')
    .filter({ has: page.locator('p.fd-sub').first().filter({ hasText: label }) });
  return { value: tile.locator('.fd-kpi__value .fd-visually-hidden'), tile };
}

const headline = (page: Page) => page.getByRole('heading', { level: 1 });

test.describe('CFO, November 2026', () => {
  const rows: [EntityLabel, string, string, string, string, string, string, string, string][] = [
    [
      'All entities',
      'KWD 2.16M',
      '−1.7%',
      '40.2%',
      'KWD 298K',
      '−13.4%',
      '65',
      '53',
      'below the KWD 1.50M minimum in the week of 7 Feb',
    ],
    [
      'Kuwait',
      'KWD 904K',
      '+3.9%',
      '43.5%',
      'KWD 147K',
      '+0.2%',
      '58',
      '50',
      'in the week of 7 Feb',
    ],
    [
      'Saudi Arabia',
      'KWD 655K',
      '+1.6%',
      '38.2%',
      'KWD 85K',
      '−14.3%',
      '67',
      '53',
      'in the week of 7 Feb',
    ],
    [
      'UAE',
      'KWD 340K',
      '−22.7%',
      '32.5%',
      'KWD 13K',
      '−75.1%',
      '90',
      '65',
      'in the week of 10 Jan',
    ],
    ['Qatar', 'KWD 258K', '+7.5%', '44.0%', 'KWD 53K', '+14.8%', '52', '41', 'Cash stays above'],
  ];
  for (const [entity, revenue, revAgainst, margin, profit, profitAgainst, dso, dpo, cash] of rows) {
    test(entity, async ({ page }) => {
      await open(page, 'cfo', entity);
      await expect(headline(page)).toContainText(cash);
      await expect(kpi(page, 'Revenue').value).toHaveText(revenue);
      await expect(kpi(page, 'Revenue').tile).toContainText(`${revAgainst} against budget`);
      await expect(kpi(page, 'Gross margin').value).toHaveText(margin);
      await expect(kpi(page, 'Net profit').value).toHaveText(profit);
      await expect(kpi(page, 'Net profit').tile).toContainText(`${profitAgainst} against budget`);
      await expect(kpi(page, 'Days to collect').value).toHaveText(dso);
      await expect(kpi(page, 'Days to pay').value).toHaveText(dpo);
    });
  }

  test('lowest cash point for the group', async ({ page }) => {
    await open(page, 'cfo', 'All entities');
    await expect(page.locator('.fd-hero__summary')).toHaveText(
      'The lowest point is KWD 1.40M in the week of 7 Feb, from KWD 2.14M today.',
    );
  });
});

test.describe('CFO, January to November 2026', () => {
  const rows: [EntityLabel, string, string, string, string, string][] = [
    ['All entities', 'KWD 22.37M', '−1.8%', '40.0%', 'KWD 3.02M', '−15.5%'],
    ['Kuwait', 'KWD 9.12M', '+0.6%', '43.5%', 'KWD 1.49M', '−2.9%'],
    ['Saudi Arabia', 'KWD 6.50M', '−1.2%', '38.2%', 'KWD 845K', '−16.6%'],
    ['UAE', 'KWD 4.19M', '−10.4%', '32.5%', 'KWD 159K', '−71.1%'],
    ['Qatar', 'KWD 2.56M', '+4.5%', '44.0%', 'KWD 525K', '+11.6%'],
  ];
  for (const [entity, revenue, revAgainst, margin, profit, profitAgainst] of rows) {
    test(entity, async ({ page }) => {
      await open(page, 'cfo', entity, true);
      await expect(kpi(page, 'Revenue').value).toHaveText(revenue);
      await expect(kpi(page, 'Revenue').tile).toContainText(`${revAgainst} against budget`);
      await expect(kpi(page, 'Gross margin').value).toHaveText(margin);
      await expect(kpi(page, 'Net profit').value).toHaveText(profit);
      await expect(kpi(page, 'Net profit').tile).toContainText(`${profitAgainst} against budget`);
    });
  }
});

test.describe('Finance Manager', () => {
  const rows: [EntityLabel, number, number, string, string, string, string, string][] = [
    ['All entities', 11, 4, 'KWD 671K', 'KWD 1.88M', 'KWD 694K', 'KWD 2.14M', '23'],
    ['Kuwait', 4, 1, 'KWD 428K', 'KWD 580K', 'KWD 219K', 'KWD 980K', '3'],
    ['Saudi Arabia', 3, 1, 'KWD 154K', 'KWD 580K', 'KWD 216K', 'KWD 610K', '7'],
    ['UAE', 3, 2, 'KWD 77K', 'KWD 609K', 'KWD 219K', 'KWD 240K', '12'],
    ['Qatar', 1, 0, 'KWD 13K', 'KWD 107K', 'KWD 40K', 'KWD 310K', '1'],
  ];
  for (const [entity, count, late, value, receivables, payables, bank, lines] of rows) {
    test(entity, async ({ page }) => {
      await open(page, 'fm', entity);
      const noun = count === 1 ? 'approval is' : 'approvals are';
      await expect(headline(page)).toHaveText(
        `${String(count)} ${noun} waiting, ${String(late)} for more than 5 days.`,
      );
      await expect(kpi(page, 'Approvals waiting').value).toHaveText(value);
      await expect(kpi(page, 'Overdue receivables').value).toHaveText(receivables);
      await expect(kpi(page, 'Overdue payables').value).toHaveText(payables);
      await expect(kpi(page, 'Bank balance').value).toHaveText(bank);
      await expect(kpi(page, 'Unreconciled bank lines').value).toHaveText(lines);
    });
  }
});

test.describe('Accounts Payable Manager', () => {
  const rows: [EntityLabel, string, string, string, string, string][] = [
    ['All entities', 'KWD 359K', 'KWD 694K', 'KWD 373K', 'KWD 65K on hold', '7'],
    ['Kuwait', 'KWD 99K', 'KWD 219K', 'KWD 152K', 'KWD 22K on hold', '2'],
    ['Saudi Arabia', 'KWD 120K', 'KWD 216K', 'KWD 108K', 'KWD 18K on hold', '2'],
    ['UAE', 'KWD 134K', 'KWD 219K', 'KWD 85K', 'KWD 25K on hold', '2'],
    ['Qatar', 'KWD 6K', 'KWD 40K', 'KWD 28K', 'Nothing on hold', '1'],
  ];
  for (const [entity, onHold, overdue, due, dueOnHold, exceptions] of rows) {
    test(entity, async ({ page }) => {
      await open(page, 'ap', entity);
      await expect(headline(page)).toHaveText(`${onHold} of overdue payables is on hold.`);
      await expect(kpi(page, 'Overdue payables').value).toHaveText(overdue);
      const week = kpi(page, 'Due in the week of 27 Dec');
      await expect(week.value).toHaveText(due);
      await expect(week.tile).toContainText(dueOnHold);
      await expect(kpi(page, 'Invoices with exceptions').value).toHaveText(exceptions);
    });
  }
});
