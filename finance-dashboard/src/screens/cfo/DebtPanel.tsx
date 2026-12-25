import { useCallback } from 'react';
import { useDataService } from '@/app/dataServiceContext';
import { DataTable } from '@/components/DataTable';
import { Facts } from '@/components/Facts';
import { Panel } from '@/components/Panel';
import { StatusTag, type Tone } from '@/components/StatusTag';
import { covenantInputs, debtSummary, testCovenant, type CovenantStatus } from '@/domain/calc/debt';
import type { CovenantTerm, DataStatus, Entity, Scope, Settings } from '@/domain/types';
import { dataText, t } from '@/i18n';
import { formatDate, formatMoney, formatMonth, formatNumber } from '@/i18n/format';
import { SectionContent } from '../SectionContent';
import { scopeName } from '../screenProps';
import { useSection } from '../useSection';

interface Props {
  readonly scope: Scope;
  readonly entities: readonly Entity[];
  readonly settings: Settings;
  readonly status: DataStatus;
  readonly index: number;
}

const TONES: Readonly<Record<CovenantStatus, Tone>> = {
  met: 'good',
  nearLimit: 'warning',
  breached: 'bad',
};

const times = (value: number | null): string =>
  value === null ? t('debt.notAvailable') : t('debt.times', { n: formatNumber(value, 2) });

const side = (terms: readonly CovenantTerm[]): string => {
  const text = terms
    .map((term, i) => {
      const name = t(`debt.measures.${term.measure}`);
      if (i === 0) return name;
      return `${term.subtract === true ? '\u2212' : '+'} ${name}`;
    })
    .join(' ');
  return terms.length > 1 ? `(${text})` : text;
};

/**
 * Debt and facilities follow the entity filter. Covenants are tested on the group, so they
 * always use every entity, and the card says so.
 */
export function DebtPanel({ scope, entities, settings, status, index }: Props) {
  const service = useDataService();
  const { entity, period } = scope;
  const { covenants, reportingMonth } = settings;

  const debt = useSection(
    useCallback(
      () => service.getDebt({ entity, period }).then((d) => debtSummary(d, status.asOf)),
      [service, entity, period, status.asOf],
    ),
  );
  const tests = useSection(
    useCallback(async () => {
      const group = { entity: 'all' as const, period };
      const [positions, results, bankAccounts] = await Promise.all([
        service.getDebt(group),
        service.getResults(group),
        service.getBankAccounts(group),
      ]);
      const inputs = covenantInputs({ positions, results, bankAccounts, month: reportingMonth });
      return covenants.map((c) => testCovenant(c, inputs));
    }, [service, period, reportingMonth, covenants]),
  );

  return (
    <Panel
      title={t('debt.title')}
      description={t('debt.scope', {
        scope: scopeName(entities, entity),
        date: formatDate(status.asOf, 'dayMonthYear'),
      })}
      span={12}
      index={index}
    >
      <SectionContent state={debt}>
        {(d) => (
          <Facts
            rows={[
              { label: t('debt.total'), value: formatMoney(d.totalDebt) },
              { label: t('debt.undrawn'), value: formatMoney(d.undrawn) },
              {
                label: t('debt.nextRepayment'),
                value: d.nextRepayment
                  ? t('debt.repaymentOn', {
                      amount: formatMoney(d.nextRepayment.amount),
                      date: formatDate(d.nextRepayment.date, 'dayMonthYear'),
                    })
                  : t('debt.noRepayment'),
              },
            ]}
          />
        )}
      </SectionContent>
      <p className="fd-sub">{t('debt.covenantScope', { month: formatMonth(reportingMonth) })}</p>
      <SectionContent state={tests}>
        {(rows) => (
          <DataTable
            caption={t('debt.covenants')}
            columns={[
              {
                id: 'name',
                header: t('debt.covenant'),
                cell: (r) => (
                  <>
                    <div>{dataText(r.covenant.name)}</div>
                    <div className="fd-sub">
                      {t('debt.formula', {
                        top: side(r.covenant.numerator),
                        bottom: side(r.covenant.denominator),
                      })}
                    </div>
                  </>
                ),
              },
              {
                id: 'actual',
                header: t('debt.actual'),
                numeric: true,
                cell: (r) => times(r.actual),
              },
              {
                id: 'limit',
                header: t('debt.limit'),
                numeric: true,
                cell: (r) => t(`debt.${r.covenant.kind}`, { value: times(r.covenant.limit) }),
              },
              {
                id: 'headroom',
                header: t('debt.headroom'),
                numeric: true,
                cell: (r) => times(r.headroom),
              },
              {
                id: 'status',
                header: t('debt.status'),
                cell: (r) =>
                  r.status === null ? (
                    <StatusTag tone="neutral">{t('debt.notAvailable')}</StatusTag>
                  ) : (
                    <StatusTag tone={TONES[r.status]}>{t(`debt.statuses.${r.status}`)}</StatusTag>
                  ),
              },
              {
                id: 'certificate',
                header: t('debt.certificate'),
                cell: (r) =>
                  r.covenant.certificateDue === null
                    ? t('debt.notAvailable')
                    : formatDate(r.covenant.certificateDue, 'dayMonthYear'),
              },
            ]}
            rows={rows}
            rowKey={(r) => r.covenant.id}
            empty={t('debt.noCovenants')}
          />
        )}
      </SectionContent>
      <p className="fd-sub">{status.source === 'sample' ? t('debt.sampleNote') : t('debt.note')}</p>
    </Panel>
  );
}
