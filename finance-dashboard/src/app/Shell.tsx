import { useEffect, useState } from 'react';
import { Drawer } from '@/components/Drawer';
import type {
  DataStatus,
  Entity,
  EntityFilter,
  Period,
  Role,
  Settings,
  UserContext,
} from '@/domain/types';
import { AppearancePanel } from '@/features/appearance/AppearancePanel';
import { t } from '@/i18n';
import { RoleScreen } from '@/screens/RoleScreen';
import { useDataService } from './dataServiceContext';
import { FilterBar } from './FilterBar';
import { Header } from './Header';
import { ROLE_ORDER } from './roles';
import './Shell.css';

interface ShellData {
  readonly user: UserContext;
  readonly entities: readonly Entity[];
  readonly settings: Settings;
  readonly status: DataStatus;
}

type Load =
  | { readonly state: 'loading' }
  | { readonly state: 'failed' }
  | { readonly state: 'ready'; readonly data: ShellData };

export function Shell() {
  const service = useDataService();
  const [load, setLoad] = useState<Load>({ state: 'loading' });

  useEffect(() => {
    let current = true;
    Promise.all([
      service.getUserContext(),
      service.getEntities(),
      service.getSettings(),
      service.getDataStatus(),
    ])
      .then(([user, allEntities, settings, status]) => {
        // Only the entities this user can see. D365 enforces access; this only shapes the filter.
        const entities = allEntities.filter((e) => user.entities.includes(e.code));
        if (current) setLoad({ state: 'ready', data: { user, entities, settings, status } });
      })
      .catch(() => {
        if (current) setLoad({ state: 'failed' });
      });
    return () => {
      current = false;
    };
  }, [service]);

  if (load.state === 'loading') {
    return (
      <p className="fd-wrap fd-shell-message" role="status">
        {t('shell.loading')}
      </p>
    );
  }
  if (load.state === 'failed') {
    return (
      <p className="fd-wrap fd-shell-message" role="alert">
        {t('shell.failed')}
      </p>
    );
  }
  return <LoadedShell data={load.data} />;
}

function LoadedShell({ data }: { readonly data: ShellData }) {
  const roles = ROLE_ORDER.filter((r) => data.user.roles.includes(r));
  const [role, setRole] = useState<Role | undefined>(roles[0]);
  const [entity, setEntity] = useState<EntityFilter>('all');
  const [period, setPeriod] = useState<Period>('month');
  const [appearanceOpen, setAppearanceOpen] = useState(false);

  if (role === undefined) {
    return (
      <p className="fd-wrap fd-shell-message" role="alert">
        {t('shell.noRole')}
      </p>
    );
  }
  return (
    <>
      <Header
        roles={roles}
        role={role}
        onRoleChange={setRole}
        onOpenAppearance={() => {
          setAppearanceOpen(true);
        }}
      />
      <FilterBar
        entities={data.entities}
        entity={entity}
        onEntityChange={setEntity}
        period={period}
        onPeriodChange={setPeriod}
        reportingMonth={data.settings.reportingMonth}
        status={data.status}
      />
      {/* A new key replays the rise-in motion when the role changes. */}
      <main key={role} className="fd-wrap fd-screen">
        <RoleScreen role={role} scope={{ entity, period }} />
      </main>
      <Drawer
        open={appearanceOpen}
        onClose={() => {
          setAppearanceOpen(false);
        }}
        title={t('appearance.title')}
      >
        <AppearancePanel />
      </Drawer>
    </>
  );
}
