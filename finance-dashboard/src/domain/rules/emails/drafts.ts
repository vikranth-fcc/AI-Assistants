// Draft replies from templates and live facts (docs/06-business-rules.md). Each sentence needs
// its facts: when a fact is missing, the sentence is left out. A draft never states a payment
// date, commitment, amount or admission of fault that is not in the facts.
import { emailLanguage } from './text';
import { inLanguage } from '@/i18n/language';
import type { HoldReason } from '@/domain/types';
import { listText, t, type TranslationKey } from '@/i18n';
import { formatDate, formatKwd } from '@/i18n/format';
import type { DraftFacts, EmailAnalysis } from './analyse';
import type { EmailType } from './classify';

export type DraftVariant = 'standard' | 'short';

/** The longest reply the app sends. */
export const REPLY_MAX = 3000;

type Sentence = string | null;

const ASK: Readonly<Record<HoldReason, TranslationKey>> = {
  priceAbovePurchaseOrder: 'emails.draft.ask.priceAbovePurchaseOrder',
  goodsNotReceived: 'emails.draft.ask.goodsNotReceived',
  noPurchaseOrder: 'emails.draft.ask.noPurchaseOrder',
  possibleDuplicate: 'emails.draft.ask.possibleDuplicate',
  quantityAboveReceipt: 'emails.draft.ask.quantityAboveReceipt',
};

const list = listText;
const reason = (r: HoldReason) => t(`holdReasons.${r}`).toLowerCase();
const day = (d: string) => formatDate(d, 'long');

const approvalsIn = (f: DraftFacts) =>
  f.documents.flatMap((d) => (d.kind === 'approval' ? [d] : []));
const heldIn = (f: DraftFacts) => f.documents.flatMap((d) => (d.kind === 'heldInvoice' ? [d] : []));

function standard(type: Exclude<EmailType, 'possibleFraud'>, f: DraftFacts): Sentence[] {
  const thanks =
    f.mentioned.length > 0
      ? t('emails.draft.thanksAbout', { ids: list(f.mentioned) })
      : t('emails.draft.thanks');
  switch (type) {
    case 'dispute':
      return [
        thanks,
        t('emails.draft.dispute.opened'),
        ...f.creditNotes.map((c) =>
          t('emails.draft.dispute.creditNote', { id: c.id, amount: formatKwd(c.amount) }),
        ),
        t('emails.draft.dispute.undisputed'),
      ];
    case 'promiseToPay':
      return [
        f.promise
          ? t('emails.draft.promise.recorded', {
              amount: formatKwd(f.promise.amount),
              date: day(f.promise.date),
            })
          : thanks,
        t('emails.draft.promise.remittance'),
      ];
    case 'paymentQuery': {
      const waiting = approvalsIn(f);
      return [
        thanks,
        ...waiting.map((d) =>
          t('emails.draft.payment.inApproval', { id: d.id, amount: formatKwd(d.item.amount) }),
        ),
        waiting.length > 0 ? t('emails.draft.payment.confirmDate') : t('emails.draft.checking'),
      ];
    }
    case 'holdQuery': {
      const held = heldIn(f);
      return [
        thanks,
        ...held.flatMap((d) => [
          t('emails.draft.hold.onHold', { id: d.id, reason: reason(d.item.reason) }),
          t(ASK[d.item.reason]),
        ]),
        held.length === 0 ? t('emails.draft.checking') : null,
      ];
    }
    case 'statement':
      return [
        t('emails.draft.statement.thanks'),
        ...approvalsIn(f).map((d) => t('emails.draft.statement.inApproval', { id: d.id })),
        ...heldIn(f).map((d) =>
          t('emails.draft.hold.onHold', { id: d.id, reason: reason(d.item.reason) }),
        ),
        t('emails.draft.statement.copies'),
      ];
    case 'bankNotice':
      return [t('emails.draft.bank.details')];
    case 'deadline':
      return [
        thanks,
        f.deadline !== null ? t('emails.draft.deadline.noted', { date: day(f.deadline) }) : null,
        t('emails.draft.deadline.timing'),
      ];
    case 'needsReview':
      return [thanks, t('emails.draft.review')];
  }
}

function short(type: Exclude<EmailType, 'possibleFraud'>, f: DraftFacts): Sentence[] {
  switch (type) {
    case 'dispute':
      return [
        f.mentioned.length > 0
          ? t('emails.draft.short.disputeAbout', { ids: list(f.mentioned) })
          : t('emails.draft.short.dispute'),
        f.creditNotes.length > 0
          ? t('emails.draft.short.creditNotes', { ids: list(f.creditNotes.map((c) => c.id)) })
          : null,
        t('emails.draft.short.undisputed'),
      ];
    case 'promiseToPay':
      return [
        f.promise
          ? t('emails.draft.short.promise', {
              amount: formatKwd(f.promise.amount),
              date: day(f.promise.date),
            })
          : t('emails.draft.short.thanks'),
        t('emails.draft.short.remittance'),
      ];
    case 'paymentQuery': {
      const ids = approvalsIn(f).map((d) => d.id);
      return ids.length > 0
        ? [t('emails.draft.short.inApproval', { ids: list(ids) })]
        : [t('emails.draft.checking')];
    }
    case 'holdQuery': {
      const held = heldIn(f);
      return held.length > 0
        ? held.flatMap((d) => [
            t('emails.draft.short.onHold', { id: d.id, reason: reason(d.item.reason) }),
            t(ASK[d.item.reason]),
          ])
        : [t('emails.draft.checking')];
    }
    case 'statement':
      return [t('emails.draft.short.statement')];
    case 'bankNotice':
      return [t('emails.draft.short.bank')];
    case 'deadline':
      return [
        f.deadline !== null
          ? t('emails.draft.short.deadline', { date: day(f.deadline) })
          : t('emails.draft.short.thanks'),
      ];
    case 'needsReview':
      return [t('emails.draft.short.review')];
  }
}

/** The draft reply, or null for possible fraud: no draft is offered. */
export function draftReply(analysis: EmailAnalysis, variant: DraftVariant): string | null {
  const { type, draftFacts } = analysis;
  if (!analysis.canReply || type === 'possibleFraud') return null;
  // An email in English gets a reply in English, also when the screen is in Arabic.
  return inLanguage(emailLanguage(analysis.email), () => {
    const body = (variant === 'short' ? short : standard)(type, draftFacts).filter(
      (s): s is string => s !== null,
    );
    return [t('emails.draft.greeting'), body.join(' '), t('emails.draft.signOff')].join('\n\n');
  });
}
