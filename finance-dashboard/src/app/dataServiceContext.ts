import { createContext, useContext } from 'react';
import type { DataService } from '@/data/DataService';

export const DataServiceContext = createContext<DataService | null>(null);

/** The one way components reach data. */
export function useDataService(): DataService {
  const service = useContext(DataServiceContext);
  if (!service) throw new Error('useDataService must be used inside DataServiceContext');
  return service;
}
