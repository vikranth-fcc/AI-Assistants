// The assistant's rules: one ordered list of commands, tried from first to last. No AI. When
// nothing matches, `interpret` returns null and `closest` gives the nearest things it can do.
import type { Role } from '@/domain/types';
import { t } from '@/i18n';
import { getLanguage, type Language } from '@/i18n/language';
import { EXAMPLES_AR } from './arabicWords';
import { CHANGE_COMMANDS } from './changes';
import { otherTime, readMessage, type Message } from './language';
import { QUESTION_COMMANDS } from './questions';
import { say, type Answer, type AssistantData, type Command } from './types';
import { VIEW_COMMANDS } from './views';

/** The phrases a command offers, in the language in use. */
export const examplesOf = (c: Command): readonly string[] =>
  (getLanguage() === 'ar' ? EXAMPLES_AR[c.id] : undefined) ?? c.examples;

/** Every command, in the order they are tried: what is refused first, then changes. */
export const COMMANDS: readonly Command[] = [
  ...CHANGE_COMMANDS,
  ...VIEW_COMMANDS,
  ...QUESTION_COMMANDS,
];

/** The questions offered when the chat opens. */
const SUGGESTED: Readonly<Record<Language, Readonly<Record<Role, readonly string[]>>>> = {
  en: {
    ap: [
      'Which POs need my approval?',
      'What is on hold?',
      'What is due for payment?',
      'Release PV-20888',
      'Draft a reply to Pearl',
      'Open Payments due',
    ],
    fm: [
      'Which POs need my approval?',
      'What needs attention today?',
      'Which approvals are waiting?',
      'Approve PINV-10497',
      'Mark Expense allocation as done',
      'Draft a reply to Marina',
    ],
    cfo: [
      'Which POs need my approval?',
      'How is cash looking?',
      'Why is profit below budget?',
      'Who owes us the most?',
      'Create a board presentation',
      'Draft a reply to the CEO',
    ],
  },
  ar: {
    ap: [
      'ما أوامر الشراء التي تحتاج إلى موافقتي؟',
      'ما الفواتير المعلقة؟',
      'ما المستحق للدفع؟',
      'حرر PV-20888',
      'اكتب مسودة رد على Pearl',
      'افتح المدفوعات المستحقة',
    ],
    fm: [
      'ما أوامر الشراء التي تحتاج إلى موافقتي؟',
      'ما الذي يحتاج إلى انتباه اليوم؟',
      'ما الموافقات بالانتظار؟',
      'وافق على PINV-10497',
      'ضع علامة تم على توزيع المصروفات',
      'اكتب مسودة رد على Marina',
    ],
    cfo: [
      'ما أوامر الشراء التي تحتاج إلى موافقتي؟',
      'كيف وضع النقدية؟',
      'لماذا الربح أقل من الموازنة؟',
      'من يدين لنا بأكبر مبلغ؟',
      'أنشئ عرضًا تقديميًا لمجلس الإدارة',
      'اكتب مسودة رد على الرئيس التنفيذي',
    ],
  },
};

export const suggestedFor = (role: Role): readonly string[] => SUGGESTED[getLanguage()][role];

const sees = (c: Command, roles: readonly Role[]): boolean =>
  c.roles === undefined || c.roles.some((r) => roles.includes(r));

function applies(c: Command, m: Message, time: ReturnType<typeof otherTime>): boolean {
  if (c.kind === 'change' && m.guarded) return false;
  if (c.kind === 'view' && m.negative) return false;
  if (c.kind === 'question' && time !== null && c.times !== 'any' && c.times !== time) return false;
  return c.patterns.some((p) => p.test(m.command));
}

export interface Interpretation extends Answer {
  /** The command that answered. */
  readonly command: string;
}

/** Answers a message by rules, or returns null when no rule understands it. Pure. */
export function interpret(typed: string, d: AssistantData): Interpretation | null {
  const m = readMessage(typed);
  if (m.raw === '') return null;
  const time = otherTime(m.text, d.settings.reportingMonth, d.status.asOf);
  for (const c of COMMANDS) {
    if (!applies(c, m, time)) continue;
    const answer = sees(c, d.roles) ? c.handle(m, d) : say(t('assistant.notYourRole'));
    if (answer !== null) return { ...answer, command: c.id };
  }
  return null;
}

const SUGGESTIONS = 3;

const stems = (text: string): Set<string> =>
  new Set((readMessage(text).text.match(/[\p{L}\p{N}]{3,}/gu) ?? []).map((w) => w.slice(0, 5)));

/** The example phrases closest to a message no rule understands, then the role's suggestions. */
export function closest(typed: string, d: AssistantData): string[] {
  const said = stems(typed);
  const common = new Set(['what', 'which', 'the', 'how', 'for', 'are', 'and', 'our', 'can', 'you']);
  const best = COMMANDS.filter((c) => c.kind !== 'guard' && sees(c, d.roles))
    .filter((c) => c.exampleRole === undefined || c.exampleRole === d.role)
    .flatMap((c) => {
      const scored = examplesOf(c).map((example) => ({
        example,
        score: [...stems(example)].filter((w) => said.has(w) && !common.has(w)).length,
      }));
      const [top] = scored.sort((a, b) => b.score - a.score);
      return top && top.score > 0 ? [top] : [];
    })
    .sort((a, b) => b.score - a.score)
    .map((s) => s.example);
  return [...new Set([...best, ...suggestedFor(d.role)])].slice(0, SUGGESTIONS);
}
