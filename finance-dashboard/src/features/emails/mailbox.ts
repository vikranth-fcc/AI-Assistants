// Loads what the emails panel needs and works out each row's status. Data comes through
// DataService only; the rules in src/domain/rules/emails do the matching.
import type { DataService } from '@/data/DataService';
import { addDays } from '@/domain/calc/dates';
import {
  analyseEmail,
  type EmailAnalysis,
  type EmailDirectory,
} from '@/domain/rules/emails/analyse';
import { matchedParty } from '@/domain/rules/emails/match';
import type { EmailItem, EmailOutcome, LocalDate, Role } from '@/domain/types';
import type { Tone } from '@/components/StatusTag';
import { listText, t } from '@/i18n';
import { formatDate } from '@/i18n/format';
import type { SavedDraft } from './draftsContext';

const ALL = { entity: 'all', period: 'month' } as const;

export interface Mailbox {
  readonly emails: readonly EmailItem[];
  readonly directory: EmailDirectory;
  readonly outcomes: readonly EmailOutcome[];
}

export async function loadMailbox(service: DataService, role: Role): Promise<Mailbox> {
  const [emails, approvals, heldInvoices, contacts, prioritySenders, overdueCustomers] =
    await Promise.all([
      service.getEmails(role),
      service.getApprovals(ALL),
      service.getHeldInvoices(ALL),
      service.getContacts(),
      service.getPrioritySenders(),
      service.getOverdueCustomers(ALL),
    ]);
  const [cashForecasts, promisesToPay, disputeHolds, outcomes] = await Promise.all([
    service.getCashForecast(ALL),
    service.getPromisesToPay(),
    service.getDisputeHolds(),
    service.getEmailOutcomes(),
  ]);
  return {
    emails,
    directory: {
      approvals,
      heldInvoices,
      contacts,
      prioritySenders,
      overdueCustomers,
      cashForecasts,
      promisesToPay,
      disputeHolds,
    },
    outcomes,
  };
}

export interface MailRow {
  readonly analysis: EmailAnalysis;
  readonly outcome: EmailOutcome | null;
}

/** Each email with its analysis. Open emails first, then those already dealt with. */
export function mailRows(
  box: Mailbox,
  saved: (emailId: string) => SavedDraft | undefined,
): MailRow[] {
  const rows = box.emails.map((email) => ({
    analysis: analyseEmail(email, box.directory, saved(email.id)?.type ?? null),
    outcome: box.outcomes.find((o) => o.emailId === email.id) ?? null,
  }));
  return [...rows.filter((r) => !r.outcome), ...rows.filter((r) => r.outcome)];
}

export function rowStatus(
  row: MailRow,
  saved: SavedDraft | undefined,
): { readonly tone: Tone; readonly text: string } {
  if (row.outcome) {
    return {
      tone: 'good',
      text: t(
        row.outcome.result === 'replied' ? 'emails.status.replied' : 'emails.status.finished',
      ),
    };
  }
  const { type } = row.analysis;
  if (type === 'possibleFraud') return { tone: 'bad', text: t('emailTypes.possibleFraud') };
  if (saved) return { tone: 'neutral', text: t('emails.status.draft') };
  if (type === 'needsReview') return { tone: 'warning', text: t('emailTypes.needsReview') };
  return { tone: 'neutral', text: t(`emailTypes.${type}`) };
}

/** Who the email is from, as the rules matched it. Never a guess. */
export function whoLine(a: EmailAnalysis): string {
  const party = matchedParty(a.match);
  if (party !== null) return party;
  if (a.match.kind === 'priority')
    return listText([a.email.fromName ?? a.email.from, a.match.sender.label]);
  if (a.match.kind === 'ambiguous') return t('emails.row.ambiguous');
  return t('emails.row.unmatched');
}

/** "09:12", "Yesterday" or "21 Dec". */
export function receivedText(email: EmailItem, today: LocalDate): string {
  if (email.receivedOn === today) return email.receivedAt ?? formatDate(email.receivedOn);
  if (email.receivedOn === addDays(today, -1)) return t('emails.yesterday');
  return formatDate(email.receivedOn);
}
