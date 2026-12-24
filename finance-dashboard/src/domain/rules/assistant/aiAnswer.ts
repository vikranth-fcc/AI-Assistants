// What AI is given, and the check on what it sends back. AI is used only when no rule understands
// a question (docs/10-programming-first.md). It gets a few figures as text and returns text and
// proposals. Everything it returns is untrusted: unknown actions, unknown records and new figures
// are dropped here, and a proposal then takes the same check and confirmation as any other.
import { decisionInput } from '@/domain/actions/decide';
import { isBlockedType } from '@/domain/actions/blocked';
import { asAmount, asFields, asRole, asText, type Fields } from '@/domain/actions/parse';
import { AUDIENCES } from '@/domain/rules/presentations';
import { buyerMessage } from '@/domain/rules/buyerMessage';
import { numbersIn } from '@/domain/rules/emails/rewrite';
import { t } from '@/i18n';
import { formatMonth } from '@/i18n/format';
import { scopeName } from '@/screens/screenProps';
import { approvalFacts, attentionAnswer, heldFacts } from './answers';
import { amountsIn, readMessage } from './language';
import { QUESTION_COMMANDS } from './questions';
import { MAX_ACTIONS, type AssistantData, type ProposedAction, type ViewChange } from './types';

export const AI_REPLY_MAX = 1500;

export interface Fact {
  readonly label: string;
  readonly value: string;
}

/** Commands that hold no figures of their own. */
const NOT_FACTS = new Set(['record', 'help', 'attention']);

/**
 * The figures a question needs, as text the user could read on screen. Only topics the question
 * names, and only those the role in use can see. Without a topic, the headline figures of that
 * role. Email text is never included.
 */
export function factsFor(question: string, d: AssistantData): Fact[] {
  const m = readMessage(question);
  const topics = QUESTION_COMMANDS.filter(
    (c) =>
      !NOT_FACTS.has(c.id) &&
      (c.roles === undefined || c.roles.includes(d.role)) &&
      c.patterns.some((p) => p.test(m.command)),
  ).flatMap((c) => {
    const value = c.handle(m, d)?.text;
    return value === undefined ? [] : [{ label: c.id, value }];
  });
  const records = m.ids.flatMap((id) => {
    const approval = d.approvals.find((a) => a.id === id);
    const held = d.heldInvoices.find((h) => h.id === id);
    return approval
      ? [{ label: id, value: approvalFacts(approval) }]
      : held
        ? [{ label: id, value: heldFacts(held) }]
        : [];
  });
  const found = [...topics, ...records];
  return [
    { label: 'reportingMonth', value: formatMonth(d.settings.reportingMonth) },
    { label: 'asAt', value: d.status.asOf },
    { label: 'entity', value: scopeName(d.entities, d.scope.entity) },
    ...(found.length > 0 ? found : [{ label: 'headlines', value: attentionAnswer(m, d) }]),
  ];
}

type Item = { readonly action: ProposedAction } | { readonly view: ViewChange };

/** An amount AI may propose: only one the user wrote. AI never works one out. */
function writtenAmount(value: unknown, question: string): number | null {
  const amount = asAmount(value);
  return amount !== null && amountsIn(question).some((a) => a.value === amount) ? amount : null;
}

type Reader = (f: Fields, d: AssistantData, question: string) => Item | null;

const decide =
  (type: 'approve' | 'reject'): Reader =>
  (f, d) => {
    const item = d.approvals.find((a) => a.id === f.id);
    return item ? { action: { type, input: decisionInput(item, asText(f.reason) ?? '') } } : null;
  };

/** Every action AI may name, and how its fields are read. Anything else is ignored. */
const READERS: Readonly<Record<string, Reader>> = {
  approve: decide('approve'),
  reject: decide('reject'),
  releaseInvoice: (f, d) =>
    d.heldInvoices.some((h) => h.id === f.id)
      ? { action: { type: 'releaseInvoice', input: { id: f.id } } }
      : null,
  // The text comes from the template, never from AI.
  messageBuyer: (f, d) => {
    const held = d.heldInvoices.find((h) => h.id === f.id);
    return held
      ? { action: { type: 'messageBuyer', input: { id: held.id, message: buyerMessage(held) } } }
      : null;
  },
  completeCloseTask: (f, d) =>
    d.closeTasks.some((c) => c.id === f.id)
      ? { action: { type: 'completeCloseTask', input: { id: f.id } } }
      : null,
  sendReminder: (f, d) =>
    d.overdueCustomers.some((c) => c.name === f.customer)
      ? { action: { type: 'sendReminder', input: { customer: f.customer } } }
      : null,
  draftJournal: (f, d, question) => {
    const amount = writtenAmount(f.amount, question);
    const [entity, debit, credit] = [f.entity, asText(f.debit), asText(f.credit)];
    if (amount === null || debit === null || credit === null) return null;
    if (!d.entities.some((e) => e.code === entity)) return null;
    const description = asText(f.description) ?? '';
    return {
      action: { type: 'draftJournal', input: { entity, debit, credit, amount, description } },
    };
  },
  setLimit: (f, _d, question) => {
    const amount = writtenAmount(f.amount, question);
    return amount === null ? null : { action: { type: 'setLimit', input: { amount } } };
  },
  showRole: (f, d) => {
    const role = asRole(f.role);
    return role !== null && d.roles.includes(role) ? { view: { kind: 'role', role } } : null;
  },
  showEntity: (f, d) => {
    if (f.entity === 'all') return { view: { kind: 'entity', entity: 'all' } };
    const entity = d.entities.find((e) => e.code === f.entity)?.code;
    return entity === undefined ? null : { view: { kind: 'entity', entity } };
  },
  showPeriod: (f) =>
    f.period === 'month' || f.period === 'ytd'
      ? { view: { kind: 'period', period: f.period } }
      : null,
  openReport: (f, d) => {
    const id = d.reports.find((r) => r === f.id);
    return id === undefined ? null : { view: { kind: 'report', id } };
  },
  openItem: (f, d) => {
    const id = d.approvals.find((a) => a.id === f.id)?.id;
    return id === undefined ? null : { view: { kind: 'item', id } };
  },
  openInvoice: (f, d) => {
    const id = d.heldInvoices.find((h) => h.id === f.id)?.id;
    return id === undefined ? null : { view: { kind: 'invoice', id } };
  },
  createDeck: (f, d) => {
    const audience = AUDIENCES.find((a) => a === f.audience);
    return audience === undefined || d.role !== 'cfo' ? null : { view: { kind: 'deck', audience } };
  },
};

function readItem(value: unknown, d: AssistantData, question: string): Item | null {
  const f = asFields(value);
  const type = asText(f?.type);
  if (f === null || type === null) return null;
  // A blocked change goes on to the usual check, which refuses it and says where it is done.
  if (isBlockedType(type)) {
    return { action: { type, input: { id: asText(f.id) ?? '' } } };
  }
  return Object.hasOwn(READERS, type) ? (READERS[type]?.(f, d, question) ?? null) : null;
}

/** The object AI returned, or the one written in the text it returned. */
function asObject(output: unknown): Fields | null {
  if (typeof output !== 'string') return asFields(output);
  try {
    return asFields(JSON.parse(output));
  } catch {
    return null;
  }
}

export type AiAnswer =
  | {
      readonly ok: true;
      /** Plain text. Never render it as HTML. */
      readonly text: string;
      readonly views: readonly ViewChange[];
      readonly actions: readonly ProposedAction[];
    }
  | { readonly ok: false; readonly reason: string };

/**
 * Checks an AI answer against the fixed schema `{ reply: string, actions: array }`. `facts` is what
 * AI was given: a figure in the reply that is neither there nor in the question is refused.
 */
export function checkAnswer(
  output: unknown,
  question: string,
  facts: readonly Fact[],
  d: AssistantData,
): AiAnswer {
  const f = asObject(output);
  const reply = asText(f?.reply)?.trim() ?? '';
  if (f === null || reply === '' || reply.length > AI_REPLY_MAX) {
    return { ok: false, reason: t('assistant.ai.unusable') };
  }
  const known = numbersIn([question, ...facts.map((x) => x.value)].join('\n'));
  if ([...numbersIn(reply)].some((n) => !known.has(n))) {
    return { ok: false, reason: t('assistant.ai.newFigures') };
  }
  const items = (Array.isArray(f.actions) ? (f.actions as unknown[]) : [])
    .map((a) => readItem(a, d, question))
    .filter((x) => x !== null)
    .slice(0, MAX_ACTIONS);
  // Negative or uncertain wording never prepares a change, whatever AI makes of it.
  const m = readMessage(question);
  const mayChange = !m.negative && !m.undecided;
  return {
    ok: true,
    text: reply,
    views: items.flatMap((x) => ('view' in x ? [x.view] : [])),
    actions: mayChange ? items.flatMap((x) => ('action' in x ? [x.action] : [])) : [],
  };
}
