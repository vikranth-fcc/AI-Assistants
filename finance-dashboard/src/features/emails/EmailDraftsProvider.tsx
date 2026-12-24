import { useMemo, useState, type ReactNode } from 'react';
import { EmailDraftsContext, type EmailDrafts, type SavedDraft } from './draftsContext';

/** Keeps saved drafts while the app is open, across drawers and role changes. */
export function EmailDraftsProvider({ children }: { readonly children: ReactNode }) {
  const [saved, setSaved] = useState<ReadonlyMap<string, SavedDraft>>(new Map());
  const drafts = useMemo<EmailDrafts>(
    () => ({
      get: (id) => saved.get(id),
      save: (id, draft) => {
        setSaved((current) => new Map(current).set(id, draft));
      },
    }),
    [saved],
  );
  return <EmailDraftsContext.Provider value={drafts}>{children}</EmailDraftsContext.Provider>;
}
