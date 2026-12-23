import { Panel, type PanelSpan } from '@/components/Panel';
import { t } from '@/i18n';

interface Props {
  readonly title: string;
  readonly span?: PanelSpan;
  readonly index?: number;
}

/** A labelled space for a part that a later step builds. */
export function Placeholder({ title, span = 12, index = 0 }: Props) {
  return (
    <Panel title={title} span={span} index={index}>
      <p className="fd-sub fd-placeholder">{t('screen.comingSoon')}</p>
    </Panel>
  );
}
