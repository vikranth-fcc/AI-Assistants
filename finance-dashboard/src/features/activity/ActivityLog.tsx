import { Button } from '@fluentui/react-components';
import { useCallback, useState } from 'react';
import { useActions } from '@/app/actionsContext';
import { useDataService } from '@/app/dataServiceContext';
import { DataTable } from '@/components/DataTable';
import { actionName } from '@/domain/actions/names';
import type { ActionResult } from '@/domain/types';
import { dataText, t } from '@/i18n';
import { SectionContent } from '@/screens/SectionContent';
import { useSection } from '@/screens/useSection';
import { resultText, timeText, undoneIds } from './activityRows';

/** Every change, refusal and cancellation, newest first. Read only: entries are never changed. */
export function ActivityLog() {
  const service = useDataService();
  const actions = useActions();
  const log = useSection(useCallback(() => service.getActivity(), [service]));
  const [undo, setUndo] = useState<ActionResult | null>(null);

  return (
    <>
      {actions.sample && <p className="fd-sub">{t('activity.sampleNote')}</p>}
      <SectionContent state={log}>
        {(entries) => {
          const undone = undoneIds(entries);
          return (
            <DataTable
              caption={t('activity.caption')}
              columns={[
                { id: 'time', header: t('activity.time'), cell: (e) => timeText(e.at) },
                { id: 'user', header: t('activity.user'), cell: (e) => dataText(e.user) },
                { id: 'role', header: t('activity.role'), cell: (e) => t(`roles.${e.role}`) },
                {
                  id: 'action',
                  header: t('activity.action'),
                  cell: (e) => actionName(e.actionType),
                },
                { id: 'record', header: t('activity.record'), cell: (e) => e.target },
                { id: 'summary', header: t('activity.summary'), cell: (e) => e.summary },
                {
                  id: 'source',
                  header: t('activity.source'),
                  cell: (e) => t(`activity.source.${e.source}`),
                },
                { id: 'result', header: t('activity.result'), cell: (e) => resultText(e, undone) },
              ]}
              rows={entries}
              rowKey={(e) => e.id}
              empty={t('activity.empty')}
            />
          );
        }}
      </SectionContent>
      {actions.undo && actions.canUndo() && (
        <div className="fd-actions">
          <Button
            className="fd-touch"
            onClick={() => {
              void actions.undo?.().then(setUndo);
            }}
          >
            {t('activity.undoLast')}
          </Button>
        </div>
      )}
      <p role="status" className="fd-sub">
        {undo === null ? '' : undo.status === 'done' ? t('review.undone') : undo.reason}
      </p>
    </>
  );
}
