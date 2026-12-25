import { createContext, useContext } from 'react';
import type { ReportId, Role, RoleReport } from '@/domain/types';
import type { Pins } from './pins';

export interface PinnedReports {
  readonly pins: Pins;
  /** False when the device refused to save the last change. */
  readonly saved: boolean;
  readonly toggle: (role: Role, id: ReportId, reports: readonly RoleReport[]) => void;
}

export const PinnedReportsContext = createContext<PinnedReports | null>(null);

export function usePinnedReports(): PinnedReports {
  const value = useContext(PinnedReportsContext);
  if (!value) throw new Error('usePinnedReports must be used inside PinnedReportsProvider');
  return value;
}
