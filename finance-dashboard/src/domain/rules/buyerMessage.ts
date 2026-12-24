// The draft message to a buyer about an invoice on hold. Written by a rule from the invoice's own
// facts, never by AI. It states the facts only: no dates, promises or amounts beyond the invoice.
import type { HeldInvoice } from '@/domain/types';
import { t, tPlural } from '@/i18n';
import { formatKwd } from '@/i18n/format';

export const buyerMessage = (x: HeldInvoice): string =>
  t('rules.buyerMessage', {
    buyer: x.buyer,
    id: x.id,
    vendor: x.vendor,
    amount: formatKwd(x.amount),
    days: tPlural('screen.days', x.daysOnHold, { count: String(x.daysOnHold) }),
    reason: t(`holdReasons.${x.reason}`).toLowerCase(),
  });
