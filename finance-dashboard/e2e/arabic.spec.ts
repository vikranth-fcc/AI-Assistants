// The app in Arabic: right to left at every width, and no English left except names and codes.
import { readFile } from 'node:fs/promises';
import { expect, test, type Page } from '@playwright/test';
import JSZip from 'jszip';

const ROLES = {
  fm: 'مدير الإدارة المالية',
  ap: 'مدير الحسابات الدائنة',
  cfo: 'المدير المالي',
} as const;
type Role = keyof typeof ROLES;
const ROLE_IDS = ['fm', 'ap', 'cfo'] as const;
const WIDTHS = [360, 768, 1280, 1920] as const;

/** Companies, people, email subjects and addresses stay as they were written. */
const NAMES = [
  'Pearl Office Systems',
  'Desert Line Logistics',
  'Northwind Cloud Hosting',
  'Oasis Medical Supplies',
  'Najd Security Services',
  'Atlas Facilities',
  'Burj Print House',
  'Gulf Star Energy',
  'Gulf Star Retail',
  'Marina Contracting',
  'Burj Interiors',
  'Pearl Foods',
  'Al Bahr Marine Services',
  'Dispute on invoice CINV-5521',
  'Payment of outstanding balance',
  'Returned transfer on UAE account',
  'Intercompany difference still open',
  'When will PINV-10482 be paid?',
  'Our bank details have changed',
  'Invoice PV-20931 is on hold',
  'Statement shows two unpaid invoices',
  'Covenant certificate due 15 January',
  'UAE margin before the board meeting',
  'Interim audit: three open points',
  'Marketing budget increase',
  'D365 Finance',
  'D365',
  'PowerPoint',
  // The switch back to English, and first names in example phrases.
  'English',
  'Marina',
  'Pearl',
  'Gulf Star',
  'PNG',
  'JPEG',
  'SVG',
];

async function open(page: Page, role: Role, width = 1280) {
  await page.addInitScript(() => {
    if (localStorage.getItem('finance-dashboard.appearance.v1') === null) {
      localStorage.setItem('finance-dashboard.appearance.v1', '{"language":"ar"}');
    }
  });
  await page.setViewportSize({ width, height: 900 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(`/#role=${role}`);
  await expect(page.getByRole('main', { name: ROLES[role] })).toBeVisible();
  await expect(page.locator('.fd-chart__canvas[data-ready="true"]').first()).toBeVisible();
}

/** Text and labels with Latin letters that are not a name or a code. */
const english = (page: Page) =>
  page.evaluate((names) => {
    const found = new Set<string>();
    const check = (text: string | null) => {
      if (text === null) return;
      const rest = names
        .reduce((s, n) => s.replaceAll(n, ''), text)
        .replace(/\S+@\S+/g, '')
        .replace(/\b[A-Z]{2,5}-\d+\b/g, '')
        .replace(/\b[A-Z]\. [A-Z][a-z]+\b/g, '');
      if (/[A-Za-z]/.test(rest)) found.add(text.trim());
    };
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const parent = walker.currentNode.parentElement;
      // An email and the reply to it keep the language of the sender.
      if (parent?.closest('script, style, .fd-mail__body, textarea') === null) {
        check(walker.currentNode.textContent);
      }
    }
    for (const el of document.querySelectorAll('*')) {
      for (const a of ['aria-label', 'title', 'placeholder', 'alt']) check(el.getAttribute(a));
    }
    return [...found];
  }, NAMES);

/** Elements that reach past the sides of the page. */
const tooWide = (page: Page) =>
  page.evaluate(() => {
    const width = document.documentElement.clientWidth;
    const wide = [...document.querySelectorAll('body *')].filter((el) => {
      const box = el.getBoundingClientRect();
      const fixed = getComputedStyle(el).position === 'fixed' && !el.closest('[role="dialog"]');
      return box.width > 1 && box.height > 1 && !fixed && (box.left < -1 || box.right > width + 1);
    });
    return [
      ...(document.documentElement.scrollWidth > width ? ['page'] : []),
      ...wide.slice(0, 5).map((el) => `${el.tagName} ${el.getAttribute('class') ?? ''}`),
    ];
  });

for (const width of WIDTHS) {
  for (const role of ROLE_IDS) {
    test(`${role} works right to left at ${String(width)} px`, async ({ page }) => {
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(e.message));
      page.on('console', (m) => {
        if (m.type() === 'error') errors.push(m.text());
      });
      await open(page, role, width);
      await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
      await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
      await expect(page).toHaveTitle('لوحة المعلومات المالية');
      expect(await tooWide(page)).toEqual([]);
      await page.screenshot({
        path: `test-results/arabic-${role}-${String(width)}.png`,
        fullPage: true,
      });
      // Charts are drawings, so their words are checked in their tables.
      const tables = page.getByRole('button', { name: 'عرض الجدول' });
      while ((await tables.count()) > 0) await tables.first().click();
      expect(await english(page)).toEqual([]);
      expect(await tooWide(page)).toEqual([]);
      expect(errors).toEqual([]);
    });
  }
}

for (const role of ROLE_IDS) {
  // Split in two, so each half stays short.
  for (const half of [0, 1]) {
    test(`every drawer of ${role} is in Arabic, part ${String(half + 1)}`, async ({ page }) => {
      await open(page, role, 768);
      const rows = page.locator('main button[aria-haspopup], main .fd-row button, main button');
      const names = await rows.evaluateAll((all) => all.map((b) => b.textContent));
      const dialog = page.getByRole('dialog').filter({ visible: true });
      let opened = 0;
      for (const [i, name] of names.entries()) {
        if (i % 2 !== half || /^(عرض الجدول|عرض المخطط|تثبيت|مثبت)$/.test(name)) continue;
        await rows.nth(i).click();
        await expect(dialog).toBeVisible();
        expect([name, await english(page)]).toEqual([name, []]);
        await expect(dialog).toBeInViewport({ ratio: 1 });
        expect([name, await tooWide(page)]).toEqual([name, []]);
        opened++;
        await page.keyboard.press('Escape');
        await expect(dialog).toBeHidden();
      }
      expect(opened).toBeGreaterThan(5);
    });
  }
}

test('the switch changes the page at once, keeps the view, and is remembered', async ({ page }) => {
  await page.goto('/#role=cfo');
  await expect(page.getByRole('main', { name: 'CFO' })).toBeVisible();
  await page.getByRole('combobox').first().selectOption('AE');
  await page.getByRole('button', { name: 'العربية' }).click();
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await expect(page.getByRole('main', { name: ROLES.cfo })).toBeVisible();
  await expect(page.getByRole('combobox').first()).toHaveValue('AE');
  expect(await english(page)).toEqual([]);
  await page.reload();
  await expect(page.getByRole('main', { name: ROLES.cfo })).toBeVisible();
  await page.getByRole('button', { name: 'English' }).click();
  await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
  await expect(page.getByRole('main', { name: 'CFO' })).toBeVisible();
  expect(await page.locator('main').innerText()).not.toMatch(/\p{Script=Arabic}/u);
});

test('Appearance and the activity log are in Arabic', async ({ page }) => {
  await open(page, 'fm');
  for (const name of ['المظهر', 'النشاط']) {
    await page.getByRole('button', { name, exact: true }).click();
    await expect(page.getByRole('dialog')).toBeInViewport({ ratio: 1 });
    expect(await english(page)).toEqual([]);
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toBeHidden();
  }
});

for (const width of WIDTHS) {
  test(`the assistant answers and confirms in Arabic at ${String(width)} px`, async ({ page }) => {
    await open(page, 'fm', width);
    await page.getByRole('button', { name: 'المساعد المالي' }).click();
    const chat = page.getByRole('dialog', { name: 'المساعد المالي' });
    const say = async (text: string) => {
      await chat.getByRole('textbox').fill(text);
      await page.keyboard.press('Enter');
      await expect(chat.getByText('جارٍ العمل على ذلك…')).toBeHidden();
    };
    await say('كيف يسير الإقفال؟');
    await say('لا توافق على PINV-10497');
    await expect(chat.getByRole('button', { name: 'تأكيد' })).toBeHidden();
    await say('وافق على PINV-10497');
    await expect(chat.getByRole('button', { name: 'تأكيد' })).toBeVisible();
    await page.screenshot({ path: `test-results/arabic-chat-${String(width)}.png` });
    expect(await english(page)).toEqual([]);
    expect(await tooWide(page)).toEqual([]);
    await chat.getByRole('button', { name: 'تأكيد' }).click();
    await expect(chat.getByText(/تم في عينة البيانات/)).toBeVisible();
    await expect(page.getByRole('heading', { level: 1 })).toContainText('10');
    expect(await english(page)).toEqual([]);
  });
}

test('a change waiting in the chat is cancelled when the language changes', async ({ page }) => {
  await open(page, 'fm');
  await page.getByRole('button', { name: 'المساعد المالي' }).click();
  await page.getByRole('dialog').getByRole('textbox').fill('وافق على PINV-10497');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: 'تأكيد' })).toBeVisible();
  await page.getByRole('button', { name: 'English' }).click();
  await expect(page.getByRole('button', { name: /^(تأكيد|Confirm)$/ })).toHaveCount(0);
  const chat = page.getByRole('dialog', { name: 'Finance assistant' });
  expect(await chat.innerText()).not.toMatch(/\p{Script=Arabic}/u);
  await page.getByRole('button', { name: 'العربية' }).click();
  await expect(page.getByText(/تم الإلغاء، لم يتغير شيء/)).toBeVisible();
});

test('makes a PowerPoint file in Arabic', async ({ page }) => {
  await open(page, 'cfo');
  await page.getByRole('button', { name: 'إنشاء عرض تقديمي' }).click();
  const builder = page.getByRole('dialog', { name: 'إنشاء عرض تقديمي' });
  await expect(builder.getByText('الشريحة 1 من 7')).toBeVisible();
  for (let i = 1; i <= 7; i++) {
    expect(await english(page)).toEqual([]);
    expect(await tooWide(page)).toEqual([]);
    if ((await builder.locator('.fd-chart__canvas').count()) > 0) {
      await expect(builder.locator('.fd-chart__canvas')).toHaveAttribute('data-ready', 'true');
    }
    await builder.screenshot({ path: `test-results/arabic-slide-${String(i)}.png` });
    if (i < 7) await builder.getByRole('button', { name: 'التالي' }).click();
  }
  const download = page.waitForEvent('download');
  await builder.getByRole('button', { name: 'تنزيل PowerPoint' }).click();
  const file = await download;
  expect(file.suggestedFilename()).toBe('اجتماع مجلس الإدارة.pptx');
  await file.saveAs('test-results/arabic.pptx');
  const zip = await JSZip.loadAsync(await readFile('test-results/arabic.pptx'));
  expect(Object.keys(zip.files).filter((n) => /slides\/slide\d+\.xml$/.test(n))).toHaveLength(7);
});
