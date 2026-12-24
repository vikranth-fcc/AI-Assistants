import { useCallback, useState } from 'react';
import { useDataService } from '@/app/dataServiceContext';
import { Drawer } from '@/components/Drawer';
import { useDrawerOpener } from '@/components/drawerFocus';
import { Panel } from '@/components/Panel';
import type { DataStatus, Entity, ReportId, Role, Scope, Settings } from '@/domain/types';
import { t } from '@/i18n';
import { SectionContent } from '@/screens/SectionContent';
import { useSection } from '@/screens/useSection';
import { listReports } from './pins';
import { usePinnedReports } from './pinsContext';
import { ReportDetails } from './ReportDetails';
import './reports.css';

interface Props {
  readonly role: Role;
  readonly scope: Scope;
  readonly entities: readonly Entity[];
  readonly settings: Settings;
  readonly status: DataStatus;
  readonly index: number;
}

/** The role's reports, pinned ones first. The app opens reports; it does not rebuild them. */
export function ReportsPanel({ role, scope, entities, settings, status, index }: Props) {
  const service = useDataService();
  const { pins, saved, toggle } = usePinnedReports();
  const [openId, setOpenId] = useState<ReportId | null>(null);
  const reports = useSection(useCallback(() => service.getReports(role), [service, role]));

  return (
    <Panel title={t('screen.reports')} description={t('reports.note')} index={index}>
      <SectionContent state={reports} isEmpty={(r) => r.length === 0} empty={t('reports.empty')}>
        {(list) => (
          <ul className="fd-reports">
            {listReports(role, list, pins).map((r) => (
              <li key={r.id} className="fd-reports__item">
                <OpenButton
                  id={r.id}
                  onOpen={() => {
                    setOpenId(r.id);
                  }}
                />
                <button
                  type="button"
                  className="fd-reports__pin fd-touch"
                  aria-pressed={r.pinned}
                  aria-label={t(r.pinned ? 'reports.pinnedReport' : 'reports.pinReport', {
                    report: t(`reports.names.${r.id}`),
                  })}
                  onClick={() => {
                    toggle(role, r.id, list);
                  }}
                >
                  {r.pinned ? t('reports.pinned') : t('reports.pin')}
                </button>
              </li>
            ))}
          </ul>
        )}
      </SectionContent>
      {!saved && (
        <p className="fd-sub" role="status">
          {t('reports.notSaved')}
        </p>
      )}
      <Drawer
        open={openId !== null}
        onClose={() => {
          setOpenId(null);
        }}
        title={openId === null ? '' : t(`reports.names.${openId}`)}
        size="wide"
      >
        {openId !== null && (
          <ReportDetails
            key={openId}
            id={openId}
            scope={scope}
            entities={entities}
            settings={settings}
            status={status}
          />
        )}
      </Drawer>
    </Panel>
  );
}

function OpenButton({ id, onOpen }: { readonly id: ReportId; readonly onOpen: () => void }) {
  const opener = useDrawerOpener();
  return (
    <button type="button" {...opener} className="fd-reports__open fd-touch" onClick={onOpen}>
      {t(`reports.names.${id}`)}
    </button>
  );
}
