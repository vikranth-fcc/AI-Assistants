import type { ReactNode } from 'react';
import './DataTable.css';

export interface Column<T> {
  readonly id: string;
  readonly header: string;
  readonly cell: (row: T) => ReactNode;
  /** Numbers align to the end and use even-width digits. */
  readonly numeric?: boolean;
}

interface DataTableProps<T> {
  readonly caption: string;
  /** Hide the caption when a panel title already says what the table is. */
  readonly captionHidden?: boolean;
  readonly columns: readonly Column<T>[];
  readonly rows: readonly T[];
  readonly rowKey: (row: T) => string;
  /** Shown instead of the table when there are no rows. */
  readonly empty: string;
}

/** A table that stacks into label and value rows when its container is narrow. */
export function DataTable<T>({
  caption,
  captionHidden = false,
  columns,
  rows,
  rowKey,
  empty,
}: DataTableProps<T>) {
  if (rows.length === 0) return <p className="fd-sub fd-table-empty">{empty}</p>;
  return (
    <div className="fd-table-wrap">
      <table className="fd-table">
        <caption className={captionHidden ? 'fd-visually-hidden' : 'fd-table__caption'}>
          {caption}
        </caption>
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c.id} scope="col" className={c.numeric === true ? 'fd-num' : undefined}>
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={rowKey(row)}>
              {columns.map((c) => (
                <td
                  key={c.id}
                  data-label={c.header}
                  className={c.numeric === true ? 'fd-num' : undefined}
                >
                  {c.cell(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
