// Email type from keyword rules, in English and Arabic (docs/10-programming-first.md).
// The type with most keywords wins. No keyword, or a tie, is "Needs review": the rules never guess.
// Possible fraud is not a keyword type: fraud.ts decides it, and it overrides the type.
import type { EmailItem } from '@/domain/types';
import { countPhrases, emailText } from './text';

/** The types a person can choose. */
export const EMAIL_TYPES = [
  'dispute',
  'promiseToPay',
  'paymentQuery',
  'holdQuery',
  'statement',
  'bankNotice',
  'deadline',
] as const;
export type ChosenEmailType = (typeof EMAIL_TYPES)[number];
export type EmailType = ChosenEmailType | 'possibleFraud' | 'needsReview';

export const isChosenEmailType = (value: unknown): value is ChosenEmailType =>
  typeof value === 'string' && (EMAIL_TYPES as readonly string[]).includes(value);

/** Keywords for each type. Each counts once. Arabic phrases match inside words. */
export const KEYWORDS: Readonly<Record<ChosenEmailType, readonly string[]>> = {
  dispute: [
    'dispute',
    'disputed',
    'old price',
    'wrong price',
    'incorrect invoice',
    'will not pay',
    'credit note',
    'نزاع',
    'اعتراض',
    'خطأ في الفاتورة',
    'إشعار دائن',
  ],
  promiseToPay: [
    'will transfer',
    'will pay',
    'will settle',
    'payment will be made',
    'promise to pay',
    'سنقوم بالتحويل',
    'سندفع',
    'سنسدد',
    'سيتم الدفع',
  ],
  paymentQuery: [
    'when will',
    'be paid',
    'payment date',
    'payment status',
    'not been paid',
    'متى سيتم الدفع',
    'موعد الدفع',
    'حالة الدفع',
  ],
  holdQuery: [
    'on hold',
    'release it',
    'blocked invoice',
    'invoice is blocked',
    'معلقة',
    'موقوفة',
    'إيقاف الفاتورة',
  ],
  statement: [
    'statement',
    'statement of account',
    'unpaid invoices',
    'reconcile',
    'كشف حساب',
    'مطابقة الحساب',
  ],
  bankNotice: [
    'returned transfer',
    'was returned',
    'bank notice',
    'debit advice',
    'credit advice',
    'إشعار بنكي',
    'حوالة مرتجعة',
    'تحويل مرتجع',
  ],
  deadline: [
    'deadline',
    'covenant',
    'compliance certificate',
    'audit',
    'auditor',
    'due by',
    'submit by',
    'موعد نهائي',
    'آخر موعد',
    'تدقيق',
    'مدقق',
  ],
};

/** The type from keywords alone. */
export function classifyEmail(email: EmailItem): ChosenEmailType | 'needsReview' {
  const text = emailText(email);
  let best: ChosenEmailType | 'needsReview' = 'needsReview';
  let bestScore = 0;
  let tie = false;
  for (const type of EMAIL_TYPES) {
    const score = countPhrases(text, KEYWORDS[type]);
    if (score > bestScore) {
      best = type;
      bestScore = score;
      tie = false;
    } else if (score === bestScore && score > 0) {
      tie = true;
    }
  }
  return tie ? 'needsReview' : best;
}
