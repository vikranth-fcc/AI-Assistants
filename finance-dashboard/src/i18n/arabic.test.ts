import ar from './ar.json';
import { isolate, officeMarks, westernDigits, withoutMarks } from './bidi';
import dataAr from './dataText.ar.json';
import en from './en.json';
import {
  formatDate,
  formatKwd,
  formatMoney,
  formatMonth,
  formatPoints,
  formatThousands,
} from './format';
import { dataText, listText, t, tPlural } from './index';
import { getLanguage, inLanguage, languageOf, setLanguage } from './language';

const FORMS = ['zero', 'one', 'two', 'few', 'many', 'other'];
const english: Readonly<Record<string, string>> = en;
const arabic: Readonly<Record<string, string>> = ar;
const placeholders = (text: string) => new Set(text.match(/\{\w+\}/g));
const pluralBases = Object.keys(en).flatMap((k) =>
  k.endsWith('.other') && k.replace(/other$/, 'one') in en ? [k.slice(0, -'.other'.length)] : [],
);

describe('Arabic translation file', () => {
  it('has every key, and every plural form', () => {
    expect(Object.keys(en).filter((k) => !(k in ar))).toEqual([]);
    expect(pluralBases.length).toBeGreaterThan(10);
    for (const base of pluralBases) {
      expect([base, FORMS.filter((f) => !(`${base}.${f}` in ar))]).toEqual([base, []]);
    }
  });

  it('has no key that English does not have', () => {
    const known = (k: string) => k in en || pluralBases.includes(k.replace(/\.\w+$/, ''));
    expect(Object.keys(ar).filter((k) => !known(k))).toEqual([]);
  });

  it('fills the same values as English', () => {
    for (const [key, text] of Object.entries(arabic)) {
      const source = english[key] ?? english[key.replace(/\.\w+$/, '.other')] ?? '';
      const [a, e] = [placeholders(text), placeholders(source)];
      // "One order" and "two orders" say the number in a word.
      a.delete('{count}');
      e.delete('{count}');
      expect([key, [...a].sort()]).toEqual([key, [...e].sort()]);
    }
  });

  it('says the number in every form that covers more than one number', () => {
    for (const base of pluralBases) {
      if (!(english[`${base}.other`] ?? '').includes('{count}')) continue;
      for (const f of ['few', 'many', 'other']) {
        expect([base, f, arabic[`${base}.${f}`]?.includes('{count}')]).toEqual([base, f, true]);
      }
    }
  });

  it('leaves no English words, except names and codes', () => {
    const names = /\b(D365( Finance)?|PowerPoint|PNG|JPEG|SVG|PO|PV|KWD)\b/g;
    const left = Object.entries(arabic).filter(
      ([key, text]) =>
        key !== 'shell.otherLanguage' &&
        /[A-Za-z]/.test(text.replace(/\{\w+\}/g, '').replace(names, '')),
    );
    expect(left).toEqual([]);
    expect(Object.values(dataAr).filter((x) => /[A-Za-z]/.test(x))).toEqual([]);
  });

  it('uses Western digits', () => {
    for (const x of [...Object.values(arabic), ...Object.values(dataAr)]) {
      expect(westernDigits(x)).toBe(x);
    }
  });
});

describe('text in Arabic', () => {
  beforeEach(() => {
    setLanguage('ar');
  });
  afterEach(() => {
    setLanguage('en');
  });
  const plain = (text: string) => withoutMarks(text);

  it.each([
    [0, 'ينتظر منذ اليوم'],
    [1, 'ينتظر منذ يوم واحد'],
    [2, 'ينتظر منذ يومين'],
    [3, 'ينتظر منذ 3 أيام'],
    [10, 'ينتظر منذ 10 أيام'],
    [11, 'ينتظر منذ 11 يومًا'],
    [99, 'ينتظر منذ 99 يومًا'],
    [100, 'ينتظر منذ 100 يوم'],
    [103, 'ينتظر منذ 103 أيام'],
  ])('%i days has its own form', (n, text) => {
    expect(tPlural('screen.waiting', n, { count: String(n) })).toBe(text);
  });

  it('keeps an English number or name together', () => {
    expect(
      t('approval.drawerTitle', { type: t('approvalTypes.purchaseOrder'), id: 'PO-7731' }),
    ).toBe('أمر الشراء \u2068PO-7731\u2069');
    expect(isolate('الكويت')).toBe('الكويت');
    expect(listText(['PO-7731', 'Kuwait'])).toBe('\u2068PO-7731\u2069، الكويت');
  });

  it('writes money, numbers and dates', () => {
    expect(plain(formatKwd(1234.5))).toBe('1,234.500 د.ك');
    expect(plain(formatMoney(671_000))).toBe('671 ألف د.ك');
    expect(plain(formatMoney(1_400_000))).toBe('1.40 مليون د.ك');
    expect(formatThousands(-38_000)).toBe('\u200e\u221238 ألف');
    expect(plain(formatPoints(-0.012))).toContain('\u22121.2');
    expect(plain(formatDate('2026-12-24', 'long'))).toMatch(/24 ديسمبر/);
    expect(plain(formatMonth('2026-12'))).toMatch(/^ديسمبر,? ?2026$/);
  });

  it('shows known sample text in Arabic and anything else as written', () => {
    expect(dataText('Marketing')).toBe('التسويق');
    expect(dataText('Gulf Star Retail')).toBe('Gulf Star Retail');
  });
});

describe('language', () => {
  it('goes back after making text in another language', () => {
    expect(inLanguage('ar', () => t('common.close'))).toBe('إغلاق');
    expect(() =>
      inLanguage('ar', () => {
        throw new Error('stop');
      }),
    ).toThrow();
    expect(getLanguage()).toBe('en');
  });

  it('finds the language of a text', () => {
    expect(languageOf('Please confirm PO-7731')).toBe('en');
    expect(languageOf('يرجى تأكيد دفع الفاتورة PINV-10482')).toBe('ar');
    expect(languageOf('')).toBe('en');
  });

  it('replaces the newer marks for Office', () => {
    expect(officeMarks('أمر \u2068PO-7731\u2069 جاهز')).toBe(
      'أمر \u200f\u200ePO-7731\u200e\u200f جاهز',
    );
    expect(officeMarks('no marks')).toBe('no marks');
  });
});
