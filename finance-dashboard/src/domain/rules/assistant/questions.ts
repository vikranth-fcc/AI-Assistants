// Common questions, answered from the figures on the screens.
import { t } from '@/i18n';
import { formatKwd } from '@/i18n/format';
import {
  approvalFacts,
  approvalsAnswer,
  attentionAnswer,
  bankAnswer,
  budgetsAnswer,
  cashAnswer,
  closeAnswer,
  departmentIn,
  heldFacts,
  holdsAnswer,
  ordersAnswer,
  overdueCustomersAnswer,
  overdueVendorsAnswer,
  paymentDaysAnswer,
  paymentRunAnswer,
  paymentsDueAnswer,
  profitAnswer,
} from './answers';
import type { Message } from './language';
import { say, type AssistantData, type Command } from './types';

type Question = Omit<Command, 'kind' | 'handle'> & {
  readonly answer: (m: Message, d: AssistantData) => string | null;
};

const question = ({ answer, ...rest }: Question): Command => ({
  ...rest,
  kind: 'question',
  handle: (m, d) => {
    const text = answer(m, d);
    return text === null ? null : say(text);
  },
});

/** "Why is PV-20888 on hold?" and "Tell me about PO-7731". */
function recordFacts(m: Message, d: AssistantData): string | null {
  if (m.ids.length === 0) return null;
  return m.ids
    .slice(0, 5)
    .map((id) => {
      const approval = d.approvals.find((a) => a.id === id);
      if (approval) return approvalFacts(approval);
      const held = d.heldInvoices.find((h) => h.id === id);
      return held ? heldFacts(held) : t('assistant.notFound', { id });
    })
    .join('\n');
}

export const QUESTION_COMMANDS: readonly Command[] = [
  question({
    id: 'record',
    patterns: [/\d{3,6}/],
    examples: ['Why is PV-20888 on hold?', 'Tell me about PO-7731'],
    times: 'any',
    answer: recordFacts,
  }),
  question({
    id: 'help',
    patterns: [
      /^(help|hi|hello|hey)?$/,
      /^(what|how) can (you|i) (do|ask|say)\b/,
      /^(help me|show me what you can do|commands)$/,
    ],
    examples: ['What can you do?', 'Help'],
    times: 'any',
    answer: () => t('assistant.help'),
  }),
  question({
    id: 'attention',
    patterns: [
      /\b(attention|urgent|priority|priorities|focus|summary|overview|most important)\b/,
      /^what .*\b(do|look at|start with|happening|new) (first|today|now)\b/,
    ],
    examples: ['What needs attention today?', 'What should I do first?'],
    answer: attentionAnswer,
  }),
  question({
    id: 'paymentDays',
    patterns: [
      /\b(dso|dpo)\b/,
      /\bdays to (collect|pay)\b/,
      /\bhow (long|quickly|fast)\b.*\b(pay|collect)\b/,
    ],
    examples: ['How long do customers take to pay?', 'What is our DSO?'],
    roles: ['ap', 'cfo'],
    answer: paymentDaysAnswer,
  }),
  question({
    id: 'limit',
    patterns: [/\blimit\b/],
    examples: ['What is the approval limit?'],
    answer: (m, d) =>
      /\b(budget|credit)\b/.test(m.command)
        ? null
        : t('assistant.limitNow', { amount: formatKwd(d.settings.highValueLimit) }),
  }),
  question({
    id: 'orders',
    patterns: [/\b(pos?|purchase orders?|orders?)\b/],
    examples: [
      'Which POs need my approval?',
      'Any purchase orders for me?',
      'How many POs are waiting in Saudi Arabia?',
    ],
    answer: ordersAnswer,
  }),
  question({
    id: 'holds',
    patterns: [/\b(on hold|holds?|held|blocked|stuck|exceptions?)\b/],
    examples: [
      'What is on hold?',
      'Which invoices are blocked?',
      'Show invoices on hold for Najd',
      'How much is on hold in UAE?',
    ],
    answer: holdsAnswer,
  }),
  question({
    id: 'paymentRun',
    patterns: [/\b(payment|pay) (run|proposal)\b/],
    examples: ['When is the next payment run?', 'How big is the payment proposal?'],
    times: 'future',
    answer: paymentRunAnswer,
  }),
  question({
    id: 'overdueVendors',
    patterns: [
      /\boverdue\b.*\b(vendors?|suppliers?|payables?)\b/,
      /\b(vendors?|suppliers?|payables?)\b.*\boverdue\b/,
      /\b(do|must) we owe\b/,
      /\bwe owe\b/,
    ],
    examples: ['Which vendors are overdue?', 'Who do we owe the most?', 'Overdue payables'],
    answer: overdueVendorsAnswer,
  }),
  question({
    id: 'overdueCustomers',
    patterns: [
      /\boverdue\b/,
      /\b(owes?|owing|receivables?|debtors?|collect|collections?|unpaid)\b/,
      /\b(late|slow)\b.*\bcustomers?\b/,
      /\bcustomers?\b.*\b(late|not paid|slow)\b/,
    ],
    examples: [
      'Who owes us the most?',
      'Which customers are overdue?',
      'How much does Marina owe?',
      'Show receivables',
    ],
    roles: ['fm', 'cfo'],
    answer: overdueCustomersAnswer,
  }),
  question({
    id: 'paymentsDue',
    patterns: [
      /\bdue\b/,
      /\b(payments?|pay|payables?|bills?)\b.*\b(week|weeks|upcoming|next|soon|coming)\b/,
      /\b(upcoming|next|coming)\b.*\b(payments?|bills?)\b/,
      /\bwhat do we (have to|need to) pay\b/,
    ],
    examples: [
      'What is due for payment?',
      'What do we need to pay next week?',
      'Payments due in Qatar',
    ],
    times: 'future',
    answer: paymentsDueAnswer,
  }),
  question({
    id: 'profit',
    patterns: [
      /\b(profits?|margins?|revenue|sales|sell|sold|turnover|results?|perform(ing|ance)?|earnings?|losing money)\b/,
      /\bhow is (the )?(business|company)\b/,
      /\bhow (is|are) (the )?(kuwait|saudi|saudi arabia|ksa|uae|qatar)\b.*\bdoing\b/,
      /\b(entity|company|country)\b.*\b(worst|best|behind|weakest|strongest)\b/,
      /\b(under|below|behind|against) budget\b(?!.*\bdepartments?\b)/,
    ],
    examples: [
      'Why is profit below budget?',
      'How is profit this year?',
      'What is our gross margin?',
      'How is UAE performing?',
      'What is revenue year to date?',
    ],
    exampleRole: 'cfo',
    roles: ['cfo'],
    answer: (m, d) => (departmentIn(m, d).length > 0 ? null : profitAnswer(m, d)),
  }),
  question({
    id: 'budgets',
    patterns: [/\b(budgets?|departments?|spent|spending|spend|overspent)\b/],
    examples: [
      'Which departments are over budget?',
      'How much budget is used?',
      'How much has Marketing spent?',
    ],
    roles: ['fm', 'cfo'],
    answer: budgetsAnswer,
  }),
  question({
    id: 'close',
    patterns: [/\b(closed?|closing|month[ -]end|consolidation)\b/, /\bopen tasks\b/],
    examples: [
      'How is the close going?',
      'Which close tasks are late?',
      'What is holding up the consolidation?',
      'Is the month end finished?',
    ],
    roles: ['fm', 'cfo'],
    answer: closeAnswer,
  }),
  question({
    id: 'bank',
    patterns: [
      /\bbank (balances?|accounts?)\b/,
      /\b(balances?|money)\b.*\bbank\b/,
      /\bhow much money\b/,
      /\b(unreconciled|reconciled|reconciliation)\b/,
    ],
    examples: ['What are the bank balances?', 'Which bank accounts are unreconciled?'],
    roles: ['fm', 'cfo'],
    answer: bankAnswer,
  }),
  question({
    id: 'cash',
    patterns: [/\b(cash|liquidity|overdraft)\b/, /\brun out of money\b/],
    examples: [
      'How is cash looking?',
      'When does cash fall below the minimum?',
      'What is the cash forecast for Kuwait?',
    ],
    exampleRole: 'cfo',
    roles: ['cfo'],
    times: 'future',
    answer: cashAnswer,
  }),
  question({
    id: 'approvals',
    patterns: [/\b(approvals?|approve|approving|waiting|pending|sign)\b/],
    examples: [
      'Which approvals are waiting?',
      'What is waiting for me?',
      'What should I approve today?',
    ],
    answer: approvalsAnswer,
  }),
];
