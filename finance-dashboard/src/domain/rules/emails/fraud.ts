// Fraud flag (docs/04-data-and-integration.md): the display name or signature matches a vendor but
// the address does not, or the message asks to change bank details.
import type { Contact, EmailItem } from '@/domain/types';
import { t } from '@/i18n';
import { address, countPhrases, emailText, hasPhrase, normalise, signature } from './text';

/** Phrases that ask to change where money is paid. Arabic phrases match inside words. */
export const BANK_CHANGE_PHRASES: readonly string[] = [
  'bank details have changed',
  'bank details changed',
  'change of bank details',
  'new bank details',
  'bank account has changed',
  'new bank account',
  'new account',
  'change our bank',
  'updated bank details',
  'new iban',
  'تغيير الحساب البنكي',
  'تغيير الحساب المصرفي',
  'تغيير بيانات البنك',
  'حساب بنكي جديد',
  'حساب جديد',
  'رقم آيبان جديد',
];

export interface FraudCheck {
  readonly flagged: boolean;
  /** One plain sentence for each reason. */
  readonly reasons: readonly string[];
  /** The vendor the sender claims to be, when the name matched one. */
  readonly vendor: string | null;
  /** The addresses D365 has for that vendor. */
  readonly addressesOnRecord: readonly string[];
}

/** The vendor whose name is in the display name or the signature, or null. */
function claimedVendor(email: EmailItem, vendors: readonly Contact[]): string | null {
  const name = normalise(email.fromName ?? '');
  const signed = signature(email.body);
  const names = [...new Set(vendors.map((v) => v.party))];
  // The longest name first, so "Gulf Star Energy" wins over a shorter name inside it.
  names.sort((a, b) => b.length - a.length);
  return names.find((n) => hasPhrase(name, n) || hasPhrase(signed, n)) ?? null;
}

export function checkFraud(email: EmailItem, contacts: readonly Contact[]): FraudCheck {
  const reasons: string[] = [];
  const vendors = contacts.filter((c) => c.kind === 'vendor');
  const vendor = claimedVendor(email, vendors);
  const addressesOnRecord = vendors
    .filter((v) => v.party === vendor)
    .map((v) => normalise(v.email));
  if (vendor !== null && !addressesOnRecord.includes(address(email.from))) {
    reasons.push(t('emails.fraud.addressDiffers', { vendor }));
  }
  if (countPhrases(emailText(email), BANK_CHANGE_PHRASES) > 0) {
    reasons.push(t('emails.fraud.bankChange'));
  }
  return { flagged: reasons.length > 0, reasons, vendor, addressesOnRecord };
}
