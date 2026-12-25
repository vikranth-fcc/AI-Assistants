import type { ReactNode } from 'react';
import './HeadlineArea.css';

interface HeadlineAreaProps {
  readonly title: string;
  readonly summary?: ReactNode;
  /** A button beside the title. */
  readonly action?: ReactNode;
  /** The main chart. */
  readonly main?: ReactNode;
  /** A smaller pane beside the chart. */
  readonly side?: ReactNode;
}

/** The pale headline area at the top of a screen, with the screen's one h1. */
export function HeadlineArea({ title, summary, action, main, side }: HeadlineAreaProps) {
  return (
    <section className="fd-hero fd-rise" aria-labelledby="fd-headline">
      <div className="fd-hero__head">
        <div>
          <h1 id="fd-headline" className="fd-hero__title">
            {title}
          </h1>
          {summary !== undefined && <div className="fd-hero__summary">{summary}</div>}
        </div>
        {action}
      </div>
      {(main !== undefined || side !== undefined) && (
        <div className="fd-hero__split" data-single={main === undefined || side === undefined}>
          {main !== undefined && <div className="fd-hero__pane">{main}</div>}
          {side !== undefined && <div className="fd-hero__pane">{side}</div>}
        </div>
      )}
    </section>
  );
}
