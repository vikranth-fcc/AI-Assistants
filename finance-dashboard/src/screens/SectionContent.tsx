import type { ReactNode } from 'react';
import { t } from '@/i18n';
import type { SectionState } from './useSection';
import './screens.css';

interface Props<T> {
  readonly state: SectionState<T>;
  /** True when the loaded data has nothing to show. */
  readonly isEmpty?: (data: T) => boolean;
  /** Shown when isEmpty is true. */
  readonly empty?: string;
  readonly children: (data: T) => ReactNode;
}

/** The loading, error and empty states every section shares. */
export function SectionContent<T>({ state, isEmpty, empty, children }: Props<T>) {
  if (state.status === 'loading') {
    return (
      <p className="fd-sub fd-section-note" role="status">
        {t('section.loading')}
      </p>
    );
  }
  if (state.status === 'failed') {
    return (
      <p className="fd-section-note fd-section-failed" role="alert">
        {t('section.failed')}
      </p>
    );
  }
  if (isEmpty?.(state.data) === true && empty !== undefined) {
    return <p className="fd-sub fd-section-note">{empty}</p>;
  }
  return <>{children(state.data)}</>;
}
