// Emails (docs/06-business-rules.md): send a reply or finish without one, with the linked action;
// and payment reminders, which an open dispute pauses. The rules are worked out again from the
// email and fresh data at every check, so nothing the screen sends about the email is trusted.
import { emailLanguage } from '@/domain/rules/emails/text';
import { inLanguage } from '@/i18n/language';
import { weekStart } from '@/domain/calc/dates';
import { analyseEmail, type EmailAnalysis, type LinkedAction } from '@/domain/rules/emails/analyse';
import { isChosenEmailType, type ChosenEmailType } from '@/domain/rules/emails/classify';
import { REPLY_MAX } from '@/domain/rules/emails/drafts';
import type { EmailItem, OverdueCustomer } from '@/domain/types';
import { listText, t } from '@/i18n';
import { formatDate, formatKwd } from '@/i18n/format';
import { asFields, asId, asText } from './parse';
import type { ActionContext, ActionDefinition, ChangeSummary } from './types';

export interface HandleEmailInput {
  readonly emailId: string;
  /** The reply to send, or null to finish without one. */
  readonly reply: string | null;
  /** True when the linked action is switched on. */
  readonly linked: boolean;
  /** The type the user chose, or null to use the rules' type. */
  readonly type: ChosenEmailType | null;
}

export interface ReminderInput {
  readonly customer: string;
}

const emailOf = (id: string, ctx: ActionContext): EmailItem | undefined =>
  ctx.data.emails.find((e) => e.id === id && e.role === ctx.role);

function mustAnalyse(input: HandleEmailInput, ctx: ActionContext): EmailAnalysis {
  const email = emailOf(input.emailId, ctx);
  if (!email) throw new Error(`No email ${input.emailId}`);
  return analyseEmail(email, ctx.data, input.type);
}

const day = (d: string) => formatDate(d, 'dayMonthYear');

/** What the linked action does, in one sentence. */
export function linkedActionText(linked: LinkedAction): string {
  switch (linked.kind) {
    case 'disputeHold':
      return t('emails.linked.disputeHold', { customer: linked.customer });
    case 'promiseToPay':
      return t('emails.linked.promise', {
        customer: linked.customer,
        amount: formatKwd(linked.amount),
        date: day(linked.promisedDate),
        week: formatDate(weekStart(linked.promisedDate), 'dayMonth'),
      });
    case 'task':
      return linked.dueDate === null
        ? t('emails.linked.task', { title: linked.title })
        : t('emails.linked.taskDue', { title: linked.title, date: day(linked.dueDate) });
  }
}

export const handleEmail: ActionDefinition<HandleEmailInput> = {
  type: 'handleEmail',
  // A sent email cannot be taken back.
  undoable: false,
  parse(input) {
    const f = asFields(input);
    if (!f) return null;
    const emailId = asId(f.emailId);
    const reply = f.reply === null ? null : asText(f.reply);
    const { linked, type } = f;
    if (emailId === null || typeof linked !== 'boolean') return null;
    if (f.reply !== null && reply === null) return null;
    if (type !== null && !isChosenEmailType(type)) return null;
    return { emailId, reply, linked, type };
  },
  target: (input) => input.emailId,
  check(input, ctx) {
    if (!emailOf(input.emailId, ctx)) return t('actions.email.gone');
    if (ctx.data.emailOutcomes.some((o) => o.emailId === input.emailId)) {
      return t('actions.email.finished');
    }
    const a = mustAnalyse(input, ctx);
    if (!a.canReply) {
      if (input.reply !== null) return t('actions.email.fraudNoReply');
      if (!input.linked) return t('actions.email.fraudTask');
    }
    if (input.reply !== null) {
      const reply = input.reply.trim();
      if (reply === '') return t('actions.email.empty');
      if (reply.length > REPLY_MAX) return t('actions.email.tooLong', { max: String(REPLY_MAX) });
    }
    if (input.linked && a.linked === null) return a.linkedMissing ?? t('actions.email.noLinked');
    if (input.linked && a.linked?.kind === 'disputeHold') {
      const { customer } = a.linked;
      if (ctx.data.disputeHolds.some((h) => h.customer === customer)) {
        return t('actions.email.disputeOpen', { customer });
      }
    }
    return null;
  },
  describe(input, ctx): ChangeSummary {
    const a = mustAnalyse(input, ctx);
    const { email } = a;
    const linkedText = input.linked && a.linked ? linkedActionText(a.linked) : null;
    const replyRows =
      input.reply === null
        ? [{ label: t('emails.review.reply'), value: t('emails.review.noReply') }]
        : [
            { label: t('actions.field.to'), value: email.from },
            {
              label: t('emails.review.subject'),
              // The reply is in the language of the email, whatever the screen shows.
              value: inLanguage(emailLanguage(email), () =>
                t('emails.reSubject', { subject: email.subject }),
              ),
            },
            { label: t('emails.review.text'), value: input.reply.trim() },
          ];
    const did = input.reply === null ? t('emails.result.finished') : t('emails.result.sent');
    const result = linkedText === null ? did : `${did}. ${linkedText}`;
    return {
      title:
        input.reply === null
          ? t('actions.email.titleFinish', { subject: email.subject })
          : t('actions.email.titleSend', { subject: email.subject }),
      rows: [
        ...replyRows,
        { label: t('emails.review.inD365'), value: linkedText ?? t('emails.review.noChange') },
      ],
      result,
      warning:
        input.reply !== null && !input.linked && a.linked !== null
          ? t('emails.review.actionOff')
          : null,
      // The subject and the result only: the log never keeps an email body.
      logText: `${email.subject}. ${result}`,
    };
  },
  apply(input, ctx, state) {
    const a = mustAnalyse(input, ctx);
    const outcome = {
      emailId: input.emailId,
      result: input.reply === null ? ('finished' as const) : ('replied' as const),
      linkedActionDone: input.linked,
    };
    const changes = { emailOutcomes: [...state.emailOutcomes, outcome] };
    if (!input.linked || a.linked === null) return changes;
    const linked = a.linked;
    switch (linked.kind) {
      case 'disputeHold':
        return {
          ...changes,
          disputeHolds: [
            ...state.disputeHolds,
            { customer: linked.customer, entity: linked.entity, emailId: input.emailId },
          ],
        };
      case 'promiseToPay':
        return {
          ...changes,
          promisesToPay: [
            ...state.promisesToPay.filter((p) => p.receiptId !== linked.receiptId),
            {
              receiptId: linked.receiptId,
              promisedDate: linked.promisedDate,
              emailId: input.emailId,
            },
          ],
        };
      case 'task':
        return {
          ...changes,
          followUpTasks: [
            ...state.followUpTasks,
            {
              id: `TASK-${String(state.followUpTasks.length + 1)}`,
              title: linked.title,
              role: ctx.role,
              dueDate: linked.dueDate,
              emailId: input.emailId,
            },
          ],
        };
    }
  },
};

const customerOf = (name: string, ctx: ActionContext): OverdueCustomer | undefined =>
  ctx.data.overdueCustomers.find((c) => c.name === name);

const contactFor = (name: string, ctx: ActionContext) =>
  ctx.data.contacts.find((c) => c.kind === 'customer' && c.party === name);

export const sendReminder: ActionDefinition<ReminderInput> = {
  type: 'sendReminder',
  undoable: false,
  parse(input) {
    const customer = asText(asFields(input)?.customer)?.trim();
    return customer === undefined || customer === '' || customer.length > 120 ? null : { customer };
  },
  target: (input) => input.customer,
  check(input, ctx) {
    if (ctx.role === 'ap') return t('actions.reminder.notAp');
    if (!customerOf(input.customer, ctx)) {
      return t('actions.reminder.unknown', { customer: input.customer });
    }
    if (ctx.data.disputeHolds.some((h) => h.customer === input.customer)) {
      return t('actions.reminder.paused', { customer: input.customer });
    }
    if (!contactFor(input.customer, ctx)) {
      return t('actions.reminder.noContact', { customer: input.customer });
    }
    return null;
  },
  describe(input, ctx) {
    const c = customerOf(input.customer, ctx);
    const contact = contactFor(input.customer, ctx);
    if (!c || !contact) throw new Error(`No customer ${input.customer}`);
    const amount = formatKwd(c.overdue);
    const result = t('actions.reminder.result', { customer: c.name });
    return {
      title: t('actions.reminder.title', { customer: c.name }),
      rows: [
        { label: t('actions.field.to'), value: listText([c.name, contact.email]) },
        {
          label: t('emails.fact.overdue'),
          value: t('emails.fact.overdueValue', { amount, days: String(c.oldestDays) }),
        },
        { label: t('actions.field.message'), value: t('actions.reminder.message', { amount }) },
      ],
      result,
      warning: null,
      logText: result,
    };
  },
  // The sample sends nothing. In live use the reminder is sent from the user's mailbox.
  apply: () => ({}),
};
