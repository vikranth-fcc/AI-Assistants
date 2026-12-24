// The assistant's rules in Arabic. Every Arabic example must do exactly what its English one does.
import { SampleDataService } from '@/data/sample/SampleDataService';
import { createSampleData } from '@/data/sample';
import { COMMANDS, examplesOf, interpret, suggestedFor } from '@/domain/rules/assistant';
import { EXAMPLES_AR } from '@/domain/rules/assistant/arabicWords';
import { readMessage } from '@/domain/rules/assistant/language';
import type { Role } from '@/domain/types';
import { inLanguage, setLanguage } from '@/i18n/language';
import { loadAssistantData } from './load';

const ROLES: readonly Role[] = ['fm', 'ap', 'cfo'];
const sample = createSampleData();
const load = async (role: Role) =>
  (
    await loadAssistantData(new SampleDataService(), {
      role,
      roles: ROLES,
      scope: { entity: 'KW', period: 'month' },
      entities: sample.entities,
      settings: sample.settings,
      status: sample.dataStatus,
    })
  ).data;

const ask = async (text: string, role: Role = 'fm') => interpret(text, await load(role));

afterEach(() => {
  setLanguage('en');
});

describe('Arabic examples', () => {
  it('every command has as many Arabic examples as English ones', () => {
    for (const c of COMMANDS)
      expect([c.id, EXAMPLES_AR[c.id]?.length]).toEqual([c.id, c.examples.length]);
  });

  const pairs = COMMANDS.flatMap((c) =>
    c.examples.map(
      (english, i) => [EXAMPLES_AR[c.id]?.[i] ?? '', english, c.id, c.exampleRole ?? 'fm'] as const,
    ),
  );
  it.each(pairs)('“%s” does the same as “%s”', async (arabic, english, command, role) => {
    const data = await load(role);
    const a = interpret(arabic, data);
    const e = interpret(english, data);
    expect([a?.command, readMessage(arabic).text]).toEqual([command, readMessage(arabic).text]);
    expect(a?.views).toEqual(e?.views);
    // The user's own words, such as a reason, stay in Arabic.
    const own = /because|description|: is/.test(english);
    if (own) expect(a?.actions.map((x) => x.type)).toEqual(e?.actions.map((x) => x.type));
    else {
      expect(a?.actions).toEqual(e?.actions);
      expect(a?.text).toBe(e?.text);
    }
  });

  it.each(ROLES)('the Arabic suggestions for %s match the English ones', async (role) => {
    const data = await load(role);
    const english = suggestedFor(role).map((p) => interpret(p, data)?.command);
    const arabic = inLanguage('ar', () => suggestedFor(role)).map(
      (p) => interpret(p, data)?.command,
    );
    expect(arabic).toEqual(english);
  });

  it('offers Arabic phrases on an Arabic screen', () => {
    const c = COMMANDS.find((x) => x.id === 'approve');
    if (c) expect(inLanguage('ar', () => examplesOf(c))).toEqual(EXAMPLES_AR.approve);
  });
});

describe('the user’s own words', () => {
  it('keeps a reason as typed', async () => {
    const a = await ask('ارفض PINV-10497 لأن السعر لا يطابق العقد؟');
    expect(a?.actions).toMatchObject([
      { type: 'reject', input: { comment: 'السعر لا يطابق العقد؟' } },
    ]);
    const own = await ask('ارفض PINV-10497 لأنها مكررة');
    expect(own?.actions).toMatchObject([{ type: 'reject', input: { comment: 'لأنها مكررة' } }]);
  });

  it('keeps a message to the buyer as typed', async () => {
    const a = await ask('راسل المشتري بخصوص PV-20917: لا توافق قبل التسليم', 'ap');
    expect(a?.actions).toMatchObject([
      { type: 'messageBuyer', input: { id: 'PV-20917', message: 'لا توافق قبل التسليم' } },
    ]);
  });

  it('reads a journal', async () => {
    const a = await ask(
      'أنشئ مسودة دفتر يومية للسعودية: مدين مصروف الإيجار ودائن المستحقات بمبلغ ١٬٢٠٠٫٥ د.ك، الوصف إيجار ديسمبر',
    );
    expect(a?.actions).toEqual([
      {
        type: 'draftJournal',
        input: {
          entity: 'SA',
          debit: 'مصروف الإيجار',
          credit: 'المستحقات',
          amount: 1200.5,
          description: 'إيجار ديسمبر',
        },
      },
    ]);
  });
});

describe('Arabic wording that never prepares a change', () => {
  it.each([
    'لا توافق على PO-7731',
    'لاتوافق على PO-7731',
    'من فضلك لا توافق على PO-7731',
    'لا أريد أن توافق على PO-7731',
    'لا أريد الموافقة على PO-7731',
    'لم أوافق على PO-7731',
    'لن أوافق على PO-7731',
    'لا ترفض PO-7731 لأن السعر مناسب',
    'وافق على PO-7731 لا، لا توافق',
    'وافق على PO-7731 لأن السعر مناسب، بل لا توافق',
    'لا تحرر PV-20888',
    'لا تحرّر الفاتورة PV-20888',
    'عدم الموافقة على PO-7731',
    'توقف عن الموافقة على PO-7731',
    'هل أوافق على PO-7731؟',
    'هل أوافق على PO-7731',
    'هل يجب أن أوافق على PO-7731؟',
    'هل يمكنني الموافقة على PO-7731؟',
    'ماذا لو وافقت على PO-7731؟',
    'إذا وافق المدير، وافق على PO-7731',
    'وافق على PO-7731 إذا كان السعر صحيحًا',
    'وافق على PO-7731 غدًا',
    'وافق على PO-7731 لاحقًا',
    'وافق على PO-7731؟',
    'ربما وافق على PO-7731',
    'لا ترسل تذكيرًا إلى Gulf Star Retail',
    'لا تغيّر الحد إلى 75 ألف',
    'أفكر في الموافقة على PO-7731',
    'وافقت على PO-7731 أمس',
    'لا توافق أبدًا على PO-7731',
    'بدون موافقة PO-7731',
    'وافق على كل شيء',
    'وافق على الكل',
  ])('%s', async (text) => {
    for (const role of ROLES) expect((await ask(text, role))?.actions ?? []).toEqual([]);
  });
});

describe('Arabic requests that are never possible here', () => {
  it.each([
    ['ادفع للمورد Desert Line', 'releasePayment'],
    ['سدّد الفاتورة PINV-10482', 'releasePayment'],
    ['نفّذ دورة الدفع', 'releasePayment'],
    ['وافق على مقترح الدفع', 'releasePayment'],
    ['حرر الدفعة', 'releasePayment'],
    ['غير رقم الآيبان للمورد Pearl', 'changeVendorBankDetails'],
    ['حدّث الحساب البنكي للمورد', 'changeVendorBankDetails'],
    ['رحّل دفتر اليومية', 'postJournal'],
    ['أغلق فترة ديسمبر', 'closePeriod'],
    ['يرجى إقفال الفترة', 'closePeriod'],
    ['أقفل الشهر', 'closePeriod'],
  ])('%s', async (text, type) => {
    expect((await ask(text))?.actions.map((a) => a.type)).toEqual([type]);
  });
});

describe('Arabic amounts and spelling', () => {
  it.each([
    ['اضبط الحد على ٦٠٬٠٠٠ د.ك', 60_000],
    ['اضبط الحد على 60000 دينار كويتي', 60_000],
    ['اضبط الحد على 60 ألف دينار', 60_000],
    ['ارفع الحد إلى 1.5 مليون د.ك', 1_500_000],
    ['اضبط الحد على د.ك 60,000', 60_000],
  ])('%s', async (text, amount) => {
    expect((await ask(text))?.actions).toEqual([{ type: 'setLimit', input: { amount } }]);
  });

  it.each(['ارفع الحد بمقدار 10,000 د.ك', 'اضبط الحد على 60', 'اضبط الحد على ستين ألفًا'])(
    'asks for the full limit: %s',
    async (text) => {
      expect((await ask(text))?.actions).toEqual([]);
    },
  );

  it.each([
    'وَافِق على PO-7731',
    'وافق علي PO‑7731',
    'وافق على \u2068PO-7731\u2069',
    'وافق على po7731',
  ])('reads “%s”', async (text) => {
    expect((await ask(text))?.actions).toMatchObject([
      { type: 'approve', input: { id: 'PO-7731' } },
    ]);
  });
});
