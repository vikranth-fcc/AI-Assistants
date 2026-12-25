import type {
  DataStatus,
  Entity,
  EntityCode,
  EntityFilter,
  Month,
  Period,
  Scope,
  Settings,
} from '@/domain/types';
import { dataText, t } from '@/i18n';
import { formatMonth } from '@/i18n/format';

/** What every role screen gets from the shell. */
export interface ScreenProps {
  readonly scope: Scope;
  /** The entities this user can see. */
  readonly entities: readonly Entity[];
  readonly settings: Settings;
  readonly status: DataStatus;
  readonly onEntityChange: (entity: EntityFilter) => void;
}

export const entityName = (entities: readonly Entity[], code: EntityCode): string =>
  dataText(entities.find((e) => e.code === code)?.name ?? code);

/** "All entities" or the entity's name, for section descriptions. */
export const scopeName = (entities: readonly Entity[], entity: EntityFilter): string =>
  entity === 'all' ? t('shell.allEntities') : entityName(entities, entity);

/** "November 2026" or "January to November 2026". */
export const periodName = (period: Period, month: Month): string =>
  period === 'month'
    ? formatMonth(month)
    : t('screen.cfo.yearToDate', { month: formatMonth(month) });
