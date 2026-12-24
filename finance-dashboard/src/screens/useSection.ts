import { useEffect, useState } from 'react';
import { useDataVersion } from '@/app/actionsContext';

export type SectionState<T> =
  | { readonly status: 'loading' }
  | { readonly status: 'failed' }
  | { readonly status: 'ready'; readonly data: T };

/**
 * Loads one section of a screen. Each section loads on its own, so one failure leaves the
 * others working. Pass a loader made with useCallback: a new loader (for example after a
 * filter change) loads again. After a change to the data the section loads again too, and keeps
 * showing what it has until the new data arrives.
 */
export function useSection<T>(load: () => Promise<T>): SectionState<T> {
  const version = useDataVersion();
  const [result, setResult] = useState<{
    readonly load: () => Promise<T>;
    readonly state: SectionState<T>;
  } | null>(null);

  useEffect(() => {
    let current = true;
    load()
      .then((data) => {
        if (current) setResult({ load, state: { status: 'ready', data } });
      })
      .catch(() => {
        if (current) setResult({ load, state: { status: 'failed' } });
      });
    return () => {
      current = false;
    };
  }, [load, version]);

  // A result for an earlier loader is out of date: show loading until the new one arrives.
  return result?.load === load ? result.state : { status: 'loading' };
}
