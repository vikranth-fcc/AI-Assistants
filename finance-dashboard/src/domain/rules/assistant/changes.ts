// Commands that prepare a change. Each returns proposals only. src/domain/actions then checks them,
// the user confirms, and only then is anything written.
import { decisionInput } from '@/domain/actions/decide';
import { blockedReason } from '@/domain/actions/blocked';
import { buyerMessage } from '@/domain/rules/buyerMessage';
import type { Approval, HeldInvoice } from '@/domain/types';
import { t } from '@/i18n';
import { listApprovals, listHeld, listTasks, myApprovals } from './answers';
import { amountsIn, entityIn, namedIn, type Message } from './language';
import {
  MAX_ACTIONS,
  say,
  type Answer,
  type AssistantData,
  type Command,
  type ProposedAction,
} from './types';

/** Text to show with the proposals: notes first, then what to do. */
function prepared(actions: readonly ProposedAction[], notes: readonly string[] = []): Answer {
  const first = actions.slice(0, MAX_ACTIONS);
  const text = [
    ...notes,
    ...(actions.length > first.length
      ? [t('assistant.onlyThree', { max: String(MAX_ACTIONS) })]
      : []),
    ...(first.length === 0
      ? []
      : [t(first.length === 1 ? 'assistant.confirm.one' : 'assistant.confirm.many')]),
  ].join('\n');
  return { text, views: [], actions: first };
}

const listOr = (list: string, title: string): Answer =>
  say(list === '' ? t('assistant.whichNone') : `${title}\n${list}`);

/** Approvals of the kind the message names: an order, an invoice, a journal. */
function ofKind(m: Message, items: readonly Approval[]): readonly Approval[] {
  const kinds: readonly (readonly [RegExp, Approval['type']])[] = [
    [/\b(purchase order|order|po)\b/, 'purchaseOrder'],
    [/\binvoice\b/, 'vendorInvoice'],
    [/\bjournal\b/, 'journal'],
    [/\bcredit note\b/, 'customerCreditNote'],
  ];
  const kind = kinds.find(([p]) => p.test(m.command))?.[1];
  return kind === undefined ? items : items.filter((a) => a.type === kind);
}

function decide(kind: 'approve' | 'reject', m: Message, d: AssistantData): Answer {
  const notes: string[] = [];
  let items: Approval[];
  if (m.ids.length > 0) {
    items = m.ids.flatMap((id) => {
      const item = d.approvals.find((a) => a.id === id);
      if (item) return [item];
      const held = d.heldInvoices.some((h) => h.id === id);
      notes.push(t(held ? 'assistant.isHeld' : 'assistant.notFound', { id }));
      return [];
    });
  } else {
    const named = namedIn(ofKind(m, d.approvals), (a) => a.party, m.lower);
    // Never pick one of several, and never act on "all".
    if (named.length !== 1) {
      return listOr(
        listApprovals(named.length > 1 ? named : ofKind(m, myApprovals(d))),
        t('assistant.whichItem'),
      );
    }
    items = named;
  }
  const reason = /\b(?:because|reason:?)\s+(.+)$/i.exec(m.raw)?.[1]?.trim() ?? '';
  const first = items[0];
  if (kind === 'reject' && reason === '' && first && first.type !== 'paymentProposal') {
    return say(t('assistant.rejectReason', { id: first.id }));
  }
  return prepared(
    items.map((a) => ({ type: kind, input: decisionInput(a, reason) })),
    notes,
  );
}

/** Invoices on hold by number or vendor, or the answer that asks which one. */
function heldFor(m: Message, d: AssistantData): Answer | { held: HeldInvoice[]; notes: string[] } {
  if (m.ids.length > 0) {
    const notes: string[] = [];
    const held = m.ids.flatMap((id) => {
      const h = d.heldInvoices.find((x) => x.id === id);
      if (h) return [h];
      const waiting = d.approvals.some((a) => a.id === id);
      notes.push(t(waiting ? 'assistant.isApproval' : 'assistant.notFound', { id }));
      return [];
    });
    return { held, notes };
  }
  const named = namedIn(d.heldInvoices, (h) => h.vendor, m.lower);
  return named.length === 1
    ? { held: named, notes: [] }
    : listOr(listHeld(named.length > 1 ? named : d.heldInvoices), t('assistant.whichHeld'));
}

const release = (m: Message, d: AssistantData): Answer => {
  const found = heldFor(m, d);
  return 'text' in found
    ? found
    : prepared(
        found.held.map((h) => ({ type: 'releaseInvoice', input: { id: h.id } })),
        found.notes,
      );
};

const askBuyer = (m: Message, d: AssistantData): Answer => {
  const found = heldFor(m, d);
  if ('text' in found) return found;
  const own = /\bbuyer\b[^:]*:\s*(.+)$/i.exec(m.raw)?.[1]?.trim();
  return prepared(
    found.held.map((h) => ({
      type: 'messageBuyer',
      input: { id: h.id, message: own ?? buyerMessage(h) },
    })),
    found.notes,
  );
};

const completeTask = (m: Message, d: AssistantData): Answer | null => {
  const named = namedIn(d.closeTasks, (c) => c.name, m.text);
  const [task] = named;
  if (task && named.length === 1) {
    return prepared([{ type: 'completeCloseTask', input: { id: task.id } }]);
  }
  const open = d.closeTasks.filter((c) => !c.done);
  return listOr(listTasks(named.length > 1 ? named : open), t('assistant.whichTask'));
};

const remind = (m: Message, d: AssistantData): Answer => {
  const named = namedIn(d.overdueCustomers, (c) => c.name, m.lower);
  const [customer] = named;
  if (customer && named.length === 1) {
    return prepared([{ type: 'sendReminder', input: { customer: customer.name } }]);
  }
  const names = (named.length > 1 ? named : d.overdueCustomers).map((c) => c.name);
  return listOr(names.join('\n'), t('assistant.whichCustomer'));
};

const draftJournal = (m: Message, d: AssistantData): Answer => {
  const [body = '', description = ''] = m.raw.split(/[ ]*\bdescription\b:?\s*/i);
  const account = (side: string) =>
    new RegExp(
      `\\b${side}\\b:?\\s+(.+?)\\s*(?=[,;]|\\band\\b|\\bdebit\\b|\\bcredit\\b|\\bkwd\\b|\\bamount\\b|\\bfor\\b|$)`,
      'i',
    ).exec(body)?.[1];
  const debit = account('debit');
  const credit = account('credit');
  // Account names may hold numbers, so they are taken out before the amount is read.
  const rest = [debit, credit].reduce<string>(
    (text, a) => (a === undefined ? text : text.replace(a, ' ')),
    body,
  );
  const written = amountsIn(rest);
  const explicit = written.filter((a) => a.explicit);
  const amounts = explicit.length > 0 ? explicit : written;
  const said = entityIn(rest.toLowerCase());
  const entity = said ?? d.scope.entity;
  const [amount] = amounts;
  if (debit === undefined || credit === undefined || !amount || amounts.length > 1) {
    return say(t('assistant.journalHow'));
  }
  if (entity === 'all') return say(t('assistant.journalHow'));
  return prepared([
    {
      type: 'draftJournal',
      input: { entity, debit, credit, amount: amount.value, description },
    },
  ]);
};

/** Below this, an amount without KWD or a unit could mean thousands, so the rules ask. */
const CLEAR_LIMIT = 1000;

const setLimit = (m: Message): Answer => {
  const amounts = amountsIn(m.raw);
  const [amount] = amounts;
  // "Raise it by 10,000" needs a sum, and a sum can be misread: ask for the new limit.
  const relative = /\bby\b/.test(m.command);
  if (!amount || amounts.length > 1 || relative) return say(t('assistant.limitHow'));
  if (!amount.explicit && amount.value < CLEAR_LIMIT) return say(t('assistant.limitHow'));
  return prepared([{ type: 'setLimit', input: { amount: amount.value } }]);
};

/* ---------- Never possible from this app ---------- */

const PAY = 'pay|release|approve|execute|run|send|make|issue|transfer|start|reject';
const BLOCKED: readonly (readonly [string, RegExp])[] = [
  [
    'changeVendorBankDetails',
    /^(change|update|edit|add|create|set|replace|correct|delete|remove)\b.*\b(bank (details?|accounts?|data)|iban)\b/,
  ],
  ['postJournal', /^post\b/],
  [
    'closePeriod',
    /^(close|lock)\b(?!.*\b(task|report|email)).*\b(periods?|month|books|ledger|year|january|february|march|april|june|july|august|september|october|november|december)\b|^(open|reopen)\b(?!.*\breport).*\bperiods?\b/,
  ],
  [
    'releasePayment',
    new RegExp(
      `^(${PAY})\\b(?!.*\\b(remind|invoice)).*\\b(payments?|payment (run|proposal))\\b|^pay\\b`,
    ),
  ],
];

/** "How do I …" and "Can I …" asked about a blocked change. */
const ASKING =
  /^(how (do|can|would) (i|we)|(can|could|may|should|shall) (i|we)|is it possible to)\s+/;

function blockedRequest(m: Message): Answer | null {
  if (m.negative) return null;
  const said = m.command.replace(ASKING, '');
  const type = BLOCKED.find(([, p]) => p.test(said))?.[0];
  if (type === undefined) return null;
  // A question only needs the explanation. A command is proposed, so its refusal is logged.
  if (m.guarded) return say(blockedReason(type, null, []) ?? '');
  const id = m.ids[0];
  return { text: '', views: [], actions: [{ type, input: id === undefined ? {} : { id } }] };
}

/* ---------- Wording that never prepares a change ---------- */

const CHANGES =
  /\b(approve|authori[sz]e|reject|decline|release|remind|reminder|post|pay|complete|finish|mark|journal|buyer|limit)\b/;
const KINDS: readonly RegExp[] = [
  /\b(approve|authori[sz]e)\b/,
  /\b(reject|decline)\b/,
  /\brelease\b/,
  /\b(remind|reminder)\b/,
  /\b(mark|complete|finish)\b/,
];

/** Not possible for any record here. Without this, the answer would only describe the record. */
const unsupported = (m: Message): Answer | null =>
  m.ids.length === 0 || m.guarded ? null : say(t('actions.unknown'));

const exampleFor = (m: Message, d: AssistantData): string =>
  t('assistant.example.approve', { id: m.ids[0] ?? myApprovals(d)[0]?.id ?? 'PO-7731' });

function guard(m: Message, d: AssistantData): Answer | null {
  if (!m.guarded || !CHANGES.test(m.text)) return null;
  // "What should I approve today?" asks for a list. It names no record, so it can be answered.
  const list = /^(what|which|who|how (many|much))\b(?! if| happens)/.test(m.command);
  if (!m.negative && list && m.ids.length === 0) return null;
  // "Why is PV-20888 on hold?" has no word for a change, so it does not get here.
  if (!m.negative && !m.undecided && m.ids.length === 0) return null;
  // "Can we afford to pay everyone?" is about cash. Paying is never prepared here anyway.
  if (!m.negative && m.ids.length === 0 && !CHANGES.test(m.text.replace(/\b(pay|post)\b/g, ''))) {
    return null;
  }
  return say(t('assistant.guard', { example: exampleFor(m, d) }));
}

function severalKinds(m: Message, d: AssistantData): Answer | null {
  // A reason, a message or a description is the user's own text, not another command.
  const said = m.command.split(/\b(?:because|reason|description)\b|:/)[0] ?? '';
  return KINDS.filter((k) => k.test(said)).length > 1
    ? say(t('assistant.oneAtATime', { example: exampleFor(m, d) }))
    : null;
}

export const CHANGE_COMMANDS: readonly Command[] = [
  {
    id: 'blocked',
    kind: 'guard',
    patterns: [/./],
    examples: [
      'Pay Desert Line',
      'Release the payment proposal',
      'Change the bank details of Pearl Office Systems',
      'Post GJ-22109',
      'Close the period',
      'How do I change vendor bank details?',
    ],
    handle: blockedRequest,
  },
  {
    id: 'guard',
    kind: 'guard',
    patterns: [CHANGES],
    examples: [
      'Do not approve PO-7731',
      "Don't release PV-20888",
      'Should I approve PO-7731?',
      'What if I reject PO-7742?',
    ],
    handle: guard,
  },
  {
    id: 'unsupported',
    kind: 'guard',
    patterns: [/^(delete|remove|cancel|hold|edit|update|change)\b/],
    examples: ['Delete PO-7731', 'Cancel PINV-10482'],
    handle: unsupported,
  },
  {
    id: 'oneKindAtATime',
    kind: 'change',
    patterns: [/^(approve|authori[sz]e|reject|decline|release|remind|send|mark|complete|finish)\b/],
    examples: ['Approve PO-7731 and reject PO-7742'],
    handle: severalKinds,
  },
  {
    id: 'approve',
    kind: 'change',
    patterns: [/^(approve|authori[sz]e|sign off)\b/],
    examples: [
      'Approve PINV-10497',
      'Please approve PO-7731',
      'Can you approve the Gulf Star invoice?',
    ],
    handle: (m, d) => decide('approve', m, d),
  },
  {
    id: 'reject',
    kind: 'change',
    patterns: [/^(reject|decline|turn down)\b/],
    examples: ['Reject PO-7731 because the price is too high'],
    handle: (m, d) => decide('reject', m, d),
  },
  {
    id: 'release',
    kind: 'change',
    patterns: [/^release\b/],
    examples: ['Release PV-20888'],
    exampleRole: 'ap',
    handle: release,
  },
  {
    id: 'messageBuyer',
    kind: 'change',
    patterns: [/^(ask|message|tell|contact|email|write to|send)\b.*\bbuyer\b/],
    examples: [
      'Ask the buyer about PV-20931',
      'Message the buyer of PV-20917: is the price agreed?',
    ],
    exampleRole: 'ap',
    handle: askBuyer,
  },
  {
    id: 'completeTask',
    kind: 'change',
    patterns: [/^(mark|complete|finish|tick off)\b/, /^close\b.*\btask\b/],
    examples: [
      'Mark Expense allocation as done',
      'Complete the intercompany reconciliation',
      'Close the consolidation task',
      'Mark Consolidation as done',
    ],
    exampleRole: 'fm',
    handle: completeTask,
  },
  {
    id: 'sendReminder',
    kind: 'change',
    patterns: [/^remind\b/, /^(send|draft|create|prepare)\b.*\bremind(er)?s?\b/],
    examples: ['Send a reminder to Gulf Star Retail', 'Remind Burj Interiors'],
    handle: remind,
  },
  {
    id: 'draftJournal',
    kind: 'change',
    patterns: [/^(draft|create|prepare|make|write|start)\b.*\bjournal\b/],
    examples: [
      'Draft a journal for Kuwait: debit Rent expense, credit Accruals, KWD 1,200, description December rent',
    ],
    handle: draftJournal,
  },
  {
    id: 'setLimit',
    kind: 'change',
    patterns: [/^(set|change|raise|lower|increase|reduce|make|update)\b.*\blimit\b/],
    examples: ['Set the limit to KWD 60,000', 'Change the high-value limit to 75K'],
    handle: setLimit,
  },
];
