import './StatusTag.css';

export type Tone = 'good' | 'warning' | 'bad' | 'neutral';

interface StatusTagProps {
  readonly tone: Tone;
  /** Status always comes with words, never colour alone. */
  readonly children: string;
}

export function StatusTag({ tone, children }: StatusTagProps) {
  return <span className={`fd-tag fd-tag--${tone}`}>{children}</span>;
}
