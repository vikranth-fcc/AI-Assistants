import { Select } from '@fluentui/react-components';
import { useId } from 'react';
import type { DataStatus, Entity, EntityFilter, Month, Period } from '@/domain/types';
import { dataText, t } from '@/i18n';
import { formatDate, formatMonth } from '@/i18n/format';

interface FilterBarProps {
  readonly entities: readonly Entity[];
  readonly entity: EntityFilter;
  readonly onEntityChange: (entity: EntityFilter) => void;
  readonly period: Period;
  readonly onPeriodChange: (period: Period) => void;
  readonly reportingMonth: Month;
  readonly status: DataStatus;
}

export function FilterBar(props: FilterBarProps) {
  const { entities, entity, onEntityChange, period, onPeriodChange, reportingMonth, status } =
    props;
  const entityId = useId();
  const periodId = useId();
  const asOf = formatDate(status.asOf, 'dayMonthYear');
  return (
    <div className="fd-wrap">
      <div className="fd-filters fd-glass" role="group" aria-label={t('shell.filters')}>
        <span className="fd-filter fd-field">
          <label htmlFor={entityId}>{t('shell.entity')}</label>
          <Select
            id={entityId}
            value={entity}
            onChange={(_, data) => {
              const next = entities.find((e) => e.code === data.value)?.code ?? 'all';
              onEntityChange(next);
            }}
          >
            <option value="all">{t('shell.allEntities')}</option>
            {entities.map((e) => (
              <option key={e.code} value={e.code}>
                {dataText(e.name)}
              </option>
            ))}
          </Select>
        </span>
        <span className="fd-filter fd-field">
          <label htmlFor={periodId}>{t('shell.period')}</label>
          <Select
            id={periodId}
            value={period}
            onChange={(_, data) => {
              onPeriodChange(data.value === 'ytd' ? 'ytd' : 'month');
            }}
          >
            <option value="month">{formatMonth(reportingMonth)}</option>
            <option value="ytd">{t('shell.yearToDate')}</option>
          </Select>
        </span>
        <span className="fd-sub fd-filters__status">
          {status.source === 'sample'
            ? t('shell.sampleData', { date: asOf })
            : t('shell.liveData', { date: asOf })}
        </span>
      </div>
    </div>
  );
}
