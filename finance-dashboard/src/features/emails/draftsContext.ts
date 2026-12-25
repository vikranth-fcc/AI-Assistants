import { createContext, useContext } from 'react';
import type { ChosenEmailType } from '@/domain/rules/emails/classify';
import type { DraftVariant } from '@/domain/rules/emails/drafts';

/** Who wrote the text that is in the draft now. Shown next to the draft. */
export type DraftSource = 'rules' | 'ai' | 'user';

/** A draft the user saved, to come back to. */
export interface SavedDraft {
  readonly text: string;
  readonly variant: DraftVariant;
  readonly source: DraftSource;
  readonly linked: boolean;
  /** The type the user chose, or null for the rules' type. */
  readonly type: ChosenEmailType | null;
}

/**
 * Saved drafts, by email ID. They stay in this browser tab only: they are not D365 data, and they
 * are never logged, because the log keeps no email text.
 */
export interface EmailDrafts {
  get(emailId: string): SavedDraft | undefined;
  save(emailId: string, draft: SavedDraft): void;
}

export const EmailDraftsContext = createContext<EmailDrafts | null>(null);

export function useEmailDrafts(): EmailDrafts {
  const drafts = useContext(EmailDraftsContext);
  if (!drafts) throw new Error('useEmailDrafts must be used inside EmailDraftsProvider');
  return drafts;
}
