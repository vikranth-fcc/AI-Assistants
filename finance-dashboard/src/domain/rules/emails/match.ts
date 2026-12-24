// Matching an email to D365, in the order of docs/04-data-and-integration.md:
// 1. a document number that exists in D365, 2. the exact sender address on a contact,
// 3. the priority sender list, 4. no match. Never guess: two possible matches are not resolved.
import type { Approval, Contact, EmailItem, HeldInvoice, PrioritySender } from '@/domain/types';
import { t } from '@/i18n';
import { address, documentNumbers, domainOf, normalise } from './text';

/** A D365 document an email names. */
export type KnownDocument =
  | {
      readonly kind: 'approval';
      readonly id: string;
      readonly party: string;
      readonly item: Approval;
    }
  | {
      readonly kind: 'heldInvoice';
      readonly id: string;
      readonly party: string;
      readonly item: HeldInvoice;
    };

/** What matching reads. */
export interface MatchDirectory {
  readonly approvals: readonly Approval[];
  readonly heldInvoices: readonly HeldInvoice[];
  readonly contacts: readonly Contact[];
  readonly prioritySenders: readonly PrioritySender[];
}

export type EmailMatch =
  | {
      readonly kind: 'document';
      readonly party: string;
      readonly documents: readonly KnownDocument[];
      readonly reason: string;
    }
  | { readonly kind: 'contact'; readonly contact: Contact; readonly reason: string }
  | { readonly kind: 'priority'; readonly sender: PrioritySender; readonly reason: string }
  | {
      readonly kind: 'ambiguous';
      readonly candidates: readonly string[];
      readonly reason: string;
    }
  | { readonly kind: 'unmatched'; readonly reason: string };

/** The documents an email names that exist in D365, in the order the email names them. */
export function knownDocuments(email: EmailItem, dir: MatchDirectory): KnownDocument[] {
  const found: KnownDocument[] = [];
  for (const id of documentNumbers(`${email.subject}\n${email.body}`)) {
    const approval = dir.approvals.find((a) => a.id === id);
    if (approval) {
      found.push({ kind: 'approval', id, party: approval.party, item: approval });
      continue;
    }
    const held = dir.heldInvoices.find((h) => h.id === id);
    if (held) found.push({ kind: 'heldInvoice', id, party: held.vendor, item: held });
  }
  return found;
}

const unique = (values: readonly string[]) => [...new Set(values)];

/** The contacts whose address is exactly the sender's. */
export const contactsFor = (email: EmailItem, contacts: readonly Contact[]): Contact[] =>
  contacts.filter((c) => normalise(c.email) === address(email.from));

/** An exact address on the list wins over a domain. */
function prioritySenderFor(
  email: EmailItem,
  senders: readonly PrioritySender[],
): PrioritySender | null {
  const from = address(email.from);
  return (
    senders.find((s) => normalise(s.match) === from) ??
    senders.find((s) => s.match.startsWith('@') && normalise(s.match) === domainOf(from)) ??
    null
  );
}

const listOf = (values: readonly string[]) => values.join(', ');

export function matchEmail(email: EmailItem, dir: MatchDirectory): EmailMatch {
  // 1. Document numbers.
  const documents = knownDocuments(email, dir);
  if (documents.length > 0) {
    const parties = unique(documents.map((d) => d.party));
    const ids = listOf(documents.map((d) => d.id));
    const [party] = parties;
    if (parties.length === 1 && party !== undefined) {
      return {
        kind: 'document',
        party,
        documents,
        reason: t('emails.match.document', { ids, party }),
      };
    }
    return {
      kind: 'ambiguous',
      candidates: parties,
      reason: t('emails.match.documentsDiffer', { ids, parties: listOf(parties) }),
    };
  }

  // 2. The exact sender address.
  const contacts = contactsFor(email, dir.contacts);
  const parties = unique(contacts.map((c) => c.party));
  const [contact] = contacts;
  if (parties.length === 1 && contact !== undefined) {
    return {
      kind: 'contact',
      contact,
      reason: t('emails.match.contact', { party: contact.party }),
    };
  }
  if (parties.length > 1) {
    return {
      kind: 'ambiguous',
      candidates: parties,
      reason: t('emails.match.contactsDiffer', { parties: listOf(parties) }),
    };
  }

  // 3. The priority sender list.
  const sender = prioritySenderFor(email, dir.prioritySenders);
  if (sender) {
    return {
      kind: 'priority',
      sender,
      reason: t('emails.match.priority', { label: sender.label }),
    };
  }

  // 4. No match.
  return { kind: 'unmatched', reason: t('emails.match.none') };
}

/** The customer or vendor the email is matched to, or null. */
export function matchedParty(match: EmailMatch): string | null {
  if (match.kind === 'document') return match.party;
  if (match.kind === 'contact') return match.contact.party;
  return null;
}
