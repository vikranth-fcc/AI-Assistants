// Invoices on hold: release to approval, and message the buyer (docs/06-business-rules.md).
import type { HeldInvoice } from '@/domain/types';
import { listText, t } from '@/i18n';
import { formatKwd } from '@/i18n/format';
import { asFields, asId, asText } from './parse';
import type { ActionContext, ActionDefinition } from './types';

export const MESSAGE_MAX = 1500;

export interface InvoiceInput {
  readonly id: string;
}

export interface BuyerMessageInput {
  readonly id: string;
  readonly message: string;
}

const invoiceOf = (id: string, ctx: ActionContext): HeldInvoice | undefined =>
  ctx.data.heldInvoices.find((x) => x.id === id);

function mustFind(id: string, ctx: ActionContext): HeldInvoice {
  const invoice = invoiceOf(id, ctx);
  if (!invoice) throw new Error(`No invoice on hold ${id}`);
  return invoice;
}

function commonCheck(id: string, ctx: ActionContext): string | null {
  if (ctx.role !== 'ap') return t('actions.invoice.apOnly');
  if (!invoiceOf(id, ctx)) return t('actions.invoice.gone', { id });
  return null;
}

export const releaseInvoice: ActionDefinition<InvoiceInput> = {
  type: 'releaseInvoice',
  undoable: true,
  parse(input) {
    const id = asId(asFields(input)?.id);
    return id === null ? null : { id };
  },
  target: (input) => input.id,
  check(input, ctx) {
    const reason = commonCheck(input.id, ctx);
    if (reason !== null) return reason;
    const invoice = mustFind(input.id, ctx);
    return invoice.reason === 'possibleDuplicate'
      ? t('actions.release.duplicate', { id: invoice.id, vendor: invoice.vendor })
      : null;
  },
  describe(input, ctx) {
    const x = mustFind(input.id, ctx);
    const result = t('actions.release.result');
    return {
      title: t('actions.release.title', { id: x.id }),
      rows: [
        { label: t('actions.field.invoice'), value: listText([x.id, x.vendor]) },
        { label: t('actions.field.amount'), value: formatKwd(x.amount) },
        { label: t('actions.field.holdReason'), value: t(`holdReasons.${x.reason}`) },
      ],
      result,
      warning: null,
      logText: `${listText([x.vendor, formatKwd(x.amount)])}. ${result}`,
    };
  },
  apply(input, ctx, state) {
    const x = mustFind(input.id, ctx);
    // Held invoices are all overdue: the amount moves from on hold to ready to pay.
    return {
      heldInvoices: state.heldInvoices.filter((h) => h.id !== x.id),
      paymentsDue: state.paymentsDue.map((p) =>
        p.entity !== x.entity
          ? p
          : {
              ...p,
              overdue: {
                ready: p.overdue.ready + x.amount,
                onHold: p.overdue.onHold - x.amount,
              },
            },
      ),
    };
  },
};

export const messageBuyer: ActionDefinition<BuyerMessageInput> = {
  type: 'messageBuyer',
  // A sent message cannot be taken back.
  undoable: false,
  parse(input) {
    const f = asFields(input);
    const id = asId(f?.id);
    const message = asText(f?.message);
    return id === null || message === null ? null : { id, message };
  },
  target: (input) => input.id,
  check(input, ctx) {
    const reason = commonCheck(input.id, ctx);
    if (reason !== null) return reason;
    const message = input.message.trim();
    if (message === '') return t('actions.message.empty');
    if (message.length > MESSAGE_MAX) {
      return t('actions.message.tooLong', { max: String(MESSAGE_MAX) });
    }
    return null;
  },
  describe(input, ctx) {
    const x = mustFind(input.id, ctx);
    return {
      title: t('actions.message.title', { buyer: x.buyer }),
      rows: [
        { label: t('actions.field.invoice'), value: listText([x.id, x.vendor]) },
        { label: t('actions.field.to'), value: x.buyer },
        { label: t('actions.field.message'), value: input.message.trim() },
      ],
      result: t('actions.message.result', { buyer: x.buyer }),
      warning: null,
      // Never the message itself: the log keeps no email bodies.
      logText: t('actions.message.log', { buyer: x.buyer }),
    };
  },
  // The sample sends nothing. In live use the message is sent from the user's mailbox.
  apply: () => ({}),
};
