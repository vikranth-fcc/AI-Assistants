// Everything the rules say about one email: match, type, fraud flag, the D365 facts, the facts a
// draft may use, and the linked action. Pure: the same email and data always give the same answer.
import { weekStart } from '@/domain/calc/dates';
import type {
  Approval,
  CashForecast,
  DisputeHold,
  EmailItem,
  EntityCode,
  Kwd,
  LocalDate,
  OverdueCustomer,
  PromiseToPay,
} from '@/domain/types';
import { listText, t } from '@/i18n';
import { formatDate, formatKwd } from '@/i18n/format';
import { classifyEmail, type ChosenEmailType, type EmailType } from './classify';
import { checkFraud, type FraudCheck } from './fraud';
import {
  matchEmail,
  matchedParty,
  type EmailMatch,
  type KnownDocument,
  type MatchDirectory,
} from './match';
import { datesIn, documentNumbers, kwdAmountsIn, onlyOne } from './text';

/** What the email rules read. All of it comes from D365 or Dataverse. */
export interface EmailDirectory extends MatchDirectory {
  readonly overdueCustomers: readonly OverdueCustomer[];
  readonly cashForecasts: readonly CashForecast[];
  readonly promisesToPay: readonly PromiseToPay[];
  readonly disputeHolds: readonly DisputeHold[];
}

export type LinkedAction =
  | { readonly kind: 'disputeHold'; readonly customer: string; readonly entity: EntityCode }
  | {
      readonly kind: 'promiseToPay';
      readonly customer: string;
      readonly receiptId: string;
      readonly amount: Kwd;
      readonly promisedDate: LocalDate;
    }
  | { readonly kind: 'task'; readonly title: string; readonly dueDate: LocalDate | null };

export interface EmailFact {
  readonly label: string;
  readonly value: string;
}

/** The only facts a template may use. Each is null or empty when D365 or the email lacks it. */
export interface DraftFacts {
  readonly party: string | null;
  /** Document numbers as the email writes them. */
  readonly mentioned: readonly string[];
  /** Of those, the ones found in D365. */
  readonly documents: readonly KnownDocument[];
  /** Credit notes for this customer that are waiting for approval. */
  readonly creditNotes: readonly Approval[];
  /** An amount and date the customer gave, when the email gives exactly one of each. */
  readonly promise: { readonly amount: Kwd; readonly date: LocalDate } | null;
  /** The date the email asks for, when it gives exactly one. */
  readonly deadline: LocalDate | null;
}

export interface EmailAnalysis {
  readonly email: EmailItem;
  readonly match: EmailMatch;
  /** The type the rules gave, before any choice by the user. */
  readonly ruleType: EmailType;
  /** The type in use: the user's choice, unless the email is flagged as possible fraud. */
  readonly type: EmailType;
  readonly fraud: FraudCheck;
  /** "What D365 shows", plain text. */
  readonly facts: readonly EmailFact[];
  readonly draftFacts: DraftFacts;
  /** Null when no linked action can be offered. */
  readonly linked: LinkedAction | null;
  /** Why there is no linked action, when there is none. */
  readonly linkedMissing: string | null;
  /** False for possible fraud: no draft and no send. */
  readonly canReply: boolean;
}

const date = (d: LocalDate) => formatDate(d, 'dayMonthYear');

function linkedFor(
  type: EmailType,
  email: EmailItem,
  party: string | null,
  customer: OverdueCustomer | null,
  receiptId: string | null,
  draft: DraftFacts,
  fraud: FraudCheck,
): { linked: LinkedAction | null; missing: string | null } {
  const task = (title: string, dueDate: LocalDate | null = null) => ({
    linked: { kind: 'task' as const, title, dueDate },
    missing: null,
  });
  const subject = email.subject;
  const who = party ?? email.fromName ?? email.from;
  const ids = listText(draft.documents.map((d) => d.id));
  switch (type) {
    case 'possibleFraud':
      return task(t('emails.task.callVendor', { vendor: fraud.vendor ?? email.from }));
    case 'dispute':
      return customer
        ? {
            linked: { kind: 'disputeHold', customer: customer.name, entity: customer.entity },
            missing: null,
          }
        : { linked: null, missing: t('emails.linked.noCustomer') };
    case 'promiseToPay':
      if (!customer) return { linked: null, missing: t('emails.linked.noCustomer') };
      if (!draft.promise) return { linked: null, missing: t('emails.linked.noPromise') };
      if (receiptId === null) return { linked: null, missing: t('emails.linked.noReceipt') };
      return {
        linked: {
          kind: 'promiseToPay',
          customer: customer.name,
          receiptId,
          amount: draft.promise.amount,
          promisedDate: draft.promise.date,
        },
        missing: null,
      };
    case 'paymentQuery':
      return task(t('emails.task.paymentDate', { what: ids === '' ? who : ids }));
    case 'holdQuery': {
      const held = draft.documents.find((d) => d.kind === 'heldInvoice');
      return held?.kind === 'heldInvoice'
        ? task(t('emails.task.buyer', { id: held.id, buyer: held.item.buyer }))
        : task(t('emails.task.followUp', { subject }));
    }
    case 'statement':
      return task(t('emails.task.statement', { who }));
    case 'bankNotice':
      return task(t('emails.task.bank', { subject }));
    case 'deadline':
      return task(t('emails.task.deadline', { subject }), draft.deadline);
    case 'needsReview':
      return task(t('emails.task.followUp', { subject }));
  }
}

/** The forecast week the receipt is in now, with any promise already recorded. */
function receiptWeek(dir: EmailDirectory, receiptId: string): LocalDate | null {
  const promise = dir.promisesToPay.find((p) => p.receiptId === receiptId);
  for (const f of dir.cashForecasts) {
    const r = f.expectedReceipts.find((x) => x.id === receiptId);
    if (r) return weekStart(promise?.promisedDate ?? r.expectedDate);
  }
  return null;
}

function documentFact(d: KnownDocument): EmailFact {
  if (d.kind === 'heldInvoice') {
    return {
      label: d.id,
      value: t('emails.fact.held', {
        amount: formatKwd(d.item.amount),
        reason: t(`holdReasons.${d.item.reason}`),
      }),
    };
  }
  return {
    label: d.id,
    value: t('emails.fact.waiting', {
      type: t(`approvalTypes.${d.item.type}`),
      amount: formatKwd(d.item.amount),
      days: String(d.item.daysWaiting),
    }),
  };
}

/**
 * Analyse an email. `chosen` is the type the user picked, if any. It cannot clear a fraud flag.
 */
export function analyseEmail(
  email: EmailItem,
  dir: EmailDirectory,
  chosen: ChosenEmailType | null = null,
): EmailAnalysis {
  const match = matchEmail(email, dir);
  const fraud = checkFraud(email, dir.contacts);
  const ruleType: EmailType = fraud.flagged ? 'possibleFraud' : classifyEmail(email);
  const type: EmailType = fraud.flagged ? 'possibleFraud' : (chosen ?? ruleType);
  const party = matchedParty(match);
  const text = `${email.subject}\n${email.body}`;
  const documents = match.kind === 'document' ? match.documents : [];
  const customer = dir.overdueCustomers.find((c) => c.name === party) ?? null;
  const amount = onlyOne(kwdAmountsIn(text));
  const statedDate = onlyOne(datesIn(text));
  const draftFacts: DraftFacts = {
    party,
    mentioned: documentNumbers(text),
    documents,
    creditNotes: dir.approvals.filter((a) => a.party === party && a.type === 'customerCreditNote'),
    promise: amount !== null && statedDate !== null ? { amount, date: statedDate } : null,
    deadline: statedDate,
  };
  const receipt =
    customer === null
      ? null
      : (dir.cashForecasts
          .flatMap((f) => f.expectedReceipts)
          .find((r) => r.customer === customer.name) ?? null);

  const facts: EmailFact[] = [{ label: t('emails.fact.match'), value: match.reason }];
  if (match.kind === 'ambiguous') {
    facts.push({ label: t('emails.fact.candidates'), value: listText(match.candidates) });
  }
  if (match.kind === 'contact') {
    facts.push({
      label: t(`emails.fact.${match.contact.kind}`),
      value: match.contact.party,
    });
  }
  if (customer) {
    facts.push({
      label: t('emails.fact.overdue'),
      value: t('emails.fact.overdueValue', {
        amount: formatKwd(customer.overdue),
        days: String(customer.oldestDays),
      }),
    });
  }
  facts.push(...documents.map(documentFact));
  for (const c of draftFacts.creditNotes) {
    if (!documents.some((d) => d.id === c.id))
      facts.push(documentFact({ kind: 'approval', id: c.id, party: c.party, item: c }));
  }
  if (receipt) {
    const week = receiptWeek(dir, receipt.id);
    if (week !== null) {
      facts.push({
        label: t('emails.fact.forecast'),
        value: t('emails.fact.forecastWeek', {
          amount: formatKwd(receipt.amount),
          week: formatDate(week, 'dayMonth'),
        }),
      });
    }
  }
  if (customer && dir.disputeHolds.some((h) => h.customer === customer.name)) {
    facts.push({ label: t('emails.fact.dispute'), value: t('emails.fact.disputeOpen') });
  }
  if (draftFacts.promise && type === 'promiseToPay') {
    facts.push({
      label: t('emails.fact.promise'),
      value: t('emails.fact.promiseValue', {
        amount: formatKwd(draftFacts.promise.amount),
        date: date(draftFacts.promise.date),
      }),
    });
  }
  if (draftFacts.deadline !== null && type === 'deadline') {
    facts.push({ label: t('emails.fact.deadline'), value: date(draftFacts.deadline) });
  }
  if (fraud.flagged) {
    if (fraud.vendor !== null) {
      facts.push({ label: t('emails.fact.claimedVendor'), value: fraud.vendor });
      facts.push({
        label: t('emails.fact.onRecord'),
        value: listText(fraud.addressesOnRecord) || t('emails.fact.none'),
      });
    }
    facts.push({ label: t('emails.fact.sender'), value: email.from });
  }

  const { linked, missing } = linkedFor(
    type,
    email,
    party,
    customer,
    receipt?.id ?? null,
    draftFacts,
    fraud,
  );
  return {
    email,
    match,
    ruleType,
    type,
    fraud,
    facts,
    draftFacts,
    linked,
    linkedMissing: missing,
    canReply: !fraud.flagged,
  };
}
