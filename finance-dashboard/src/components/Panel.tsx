import { useId, type CSSProperties, type ReactNode } from 'react';
import './Panel.css';

export type PanelSpan = 4 | 5 | 6 | 7 | 8 | 12;

interface PanelProps {
  readonly title: string;
  readonly description?: ReactNode;
  /** A link or button beside the title. */
  readonly action?: ReactNode;
  /** Columns of the 12-column grid. Every panel is full width below 1,000 px. */
  readonly span?: PanelSpan;
  /** Order in the screen, for the rise-in motion. */
  readonly index?: number;
  readonly children: ReactNode;
}

export function Panel({ title, description, action, span = 12, index = 0, children }: PanelProps) {
  const id = useId();
  return (
    <section
      className="fd-panel fd-glass fd-rise"
      data-span={span}
      aria-labelledby={id}
      style={{ '--fd-i': index } as CSSProperties}
    >
      <div className="fd-panel__head">
        <div>
          <h2 id={id} className="fd-panel__title">
            {title}
          </h2>
          {description !== undefined && <p className="fd-sub">{description}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

export function PanelGrid({ children }: { readonly children: ReactNode }) {
  return <div className="fd-grid">{children}</div>;
}
