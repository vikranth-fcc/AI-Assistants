import type { CSSProperties, ReactNode } from 'react';
import { t } from '@/i18n';
import { StatusTag, type Tone } from './StatusTag';
import { useCountUp } from './useCountUp';
import './KpiTile.css';

interface KpiTileProps {
  readonly label: string;
  /** The exact figure. Null when there is nothing to show. */
  readonly value: number | null;
  readonly format: (value: number) => string;
  /** A short line under the figure, such as the comparison with budget. */
  readonly detail?: ReactNode;
  readonly status?: { readonly tone: Tone; readonly text: string };
  /** A small trend chart (step 4). */
  readonly chart?: ReactNode;
  readonly index?: number;
}

export function KpiTile({ label, value, format, detail, status, chart, index = 0 }: KpiTileProps) {
  return (
    <div className="fd-kpi fd-glass fd-rise" style={{ '--fd-i': index } as CSSProperties}>
      <p className="fd-sub">{label}</p>
      {value === null ? (
        <b className="fd-kpi__value">{t('kpi.noData')}</b>
      ) : (
        <CountedValue value={value} format={format} />
      )}
      {detail !== undefined && <p className="fd-sub">{detail}</p>}
      {status && <StatusTag tone={status.tone}>{status.text}</StatusTag>}
      {chart}
    </div>
  );
}

function CountedValue({
  value,
  format,
}: {
  readonly value: number;
  readonly format: (v: number) => string;
}) {
  const shown = useCountUp(value);
  return (
    <b className="fd-kpi__value">
      {/* Screen readers hear the exact figure once, not every step of the count. */}
      <span aria-hidden="true">{format(shown)}</span>
      <span className="fd-visually-hidden">{format(value)}</span>
    </b>
  );
}

export function KpiRow({ children }: { readonly children: ReactNode }) {
  return <div className="fd-kpis">{children}</div>;
}
