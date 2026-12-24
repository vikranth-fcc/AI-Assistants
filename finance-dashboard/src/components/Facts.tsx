import './Facts.css';

export interface Fact {
  readonly label: string;
  readonly value: string;
}

/** Labels and values, for the details of a record. Values are plain text, never HTML. */
export function Facts({ rows }: { readonly rows: readonly Fact[] }) {
  return (
    <dl className="fd-facts">
      {rows.map((r) => (
        <div key={r.label} className="fd-facts__row">
          <dt>{r.label}</dt>
          <dd dir="auto" className="fd-facts__value">
            {r.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
