import { useCallback, useState } from 'react';
import { useActions } from '@/app/actionsContext';
import { useDataService } from '@/app/dataServiceContext';
import { Drawer } from '@/components/Drawer';
import { useDrawerOpener } from '@/components/drawerFocus';
import { Panel, type PanelSpan } from '@/components/Panel';
import { StatusTag } from '@/components/StatusTag';
import type { DataStatus, Settings } from '@/domain/types';
import { t, tPlural } from '@/i18n';
import { SectionContent } from '@/screens/SectionContent';
import { useSection } from '@/screens/useSection';
import { useEmailDrafts } from './draftsContext';
import { EmailDetails } from './EmailDetails';
import { loadMailbox, mailRows, receivedText, rowStatus, whoLine, type MailRow } from './mailbox';
import '@/features/approvals/approvals.css';
import './emails.css';

interface Props {
  readonly settings: Settings;
  readonly status: DataStatus;
  readonly span: PanelSpan;
  readonly index: number;
}

/** Emails that need action, for the signed-in user's own mailbox (D6: personal mailboxes only). */
export function EmailsPanel({ settings, status, span, index }: Props) {
  const service = useDataService();
  const { role } = useActions();
  const drafts = useEmailDrafts();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const box = useSection(useCallback(() => loadMailbox(service, role), [service, role]));
  const rows = box.status === 'ready' ? mailRows(box.data, (id) => drafts.get(id)) : [];
  const open = rows.filter((r) => !r.outcome).length;
  const selected = rows.find((r) => r.analysis.email.id === selectedId) ?? null;
  const description =
    box.status !== 'ready' || rows.length === 0
      ? undefined
      : open > 0
        ? tPlural('emails.summary', open, { count: String(open) })
        : t('emails.allDone');
  const close = () => {
    setSelectedId(null);
  };

  return (
    <Panel title={t('screen.emails')} description={description} span={span} index={index}>
      <SectionContent state={box} isEmpty={(b) => b.emails.length === 0} empty={t('emails.empty')}>
        {() => (
          <ul className="fd-rows">
            {rows.map((r) => (
              <li key={r.analysis.email.id}>
                <MailRowButton
                  row={r}
                  today={status.asOf}
                  onOpen={() => {
                    setSelectedId(r.analysis.email.id);
                  }}
                />
              </li>
            ))}
          </ul>
        )}
      </SectionContent>
      <Drawer
        open={selected !== null}
        onClose={close}
        title={selected?.analysis.email.subject ?? ''}
        size="wide"
      >
        {selected && box.status === 'ready' && (
          <EmailDetails
            key={selected.analysis.email.id}
            email={selected.analysis.email}
            directory={box.data.directory}
            outcome={selected.outcome}
            today={status.asOf}
            aiEnabled={settings.aiEnabled}
            onClose={close}
          />
        )}
      </Drawer>
    </Panel>
  );
}

function MailRowButton({
  row,
  today,
  onOpen,
}: {
  readonly row: MailRow;
  readonly today: string;
  readonly onOpen: () => void;
}) {
  const opener = useDrawerOpener();
  const drafts = useEmailDrafts();
  const { email } = row.analysis;
  const tag = rowStatus(row, drafts.get(email.id));
  return (
    <button
      type="button"
      {...opener}
      className="fd-row fd-row--button fd-touch"
      data-done={row.outcome ? 'true' : undefined}
      onClick={onOpen}
    >
      <span dir="auto" className="fd-mail__subject">
        {email.subject}
      </span>
      <span className="fd-sub fd-row__amount">{receivedText(email, today)}</span>
      <span className="fd-sub">{whoLine(row.analysis)}</span>
      <span className="fd-row__amount">
        <StatusTag tone={tag.tone}>{tag.text}</StatusTag>
      </span>
    </button>
  );
}
