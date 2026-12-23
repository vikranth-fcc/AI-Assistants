import { DataTable } from '@/components/DataTable';
import type { Entity, OverdueCustomer, OverdueVendor } from '@/domain/types';
import { t, tPlural } from '@/i18n';
import { formatThousands } from '@/i18n/format';
import { entityName } from './screenProps';

interface Props {
  readonly caption: string;
  /** "Vendor" or "Customer". */
  readonly partyHeader: string;
  readonly rows: readonly (OverdueCustomer | OverdueVendor)[];
  readonly entities: readonly Entity[];
  readonly empty: string;
}

/** The largest overdue customers or vendors. */
export function PartyTable({ caption, partyHeader, rows, entities, empty }: Props) {
  return (
    <DataTable
      caption={caption}
      captionHidden
      columns={[
        { id: 'name', header: partyHeader, cell: (r) => r.name },
        { id: 'entity', header: t('screen.entity'), cell: (r) => entityName(entities, r.entity) },
        {
          id: 'overdue',
          header: t('screen.overdue'),
          numeric: true,
          cell: (r) => formatThousands(r.overdue),
        },
        {
          id: 'oldest',
          header: t('screen.oldest'),
          numeric: true,
          cell: (r) => tPlural('screen.days', r.oldestDays, { count: String(r.oldestDays) }),
        },
      ]}
      rows={rows}
      rowKey={(r) => `${r.entity}|${r.name}`}
      empty={empty}
    />
  );
}
