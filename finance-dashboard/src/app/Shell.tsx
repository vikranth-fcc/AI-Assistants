import { useCallback, useEffect, useMemo, useState } from 'react';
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
import { ActivityLog } from '@/features/activity/ActivityLog';
import { AppearancePanel } from '@/features/appearance/AppearancePanel';
import { Assistant } from '@/features/assistant/Assistant';
import { EmailDraftsProvider } from '@/features/emails/EmailDraftsProvider';
import { t } from '@/i18n';
import { RoleScreen } from '@/screens/RoleScreen';
import { ActionsProvider } from './ActionsProvider';
import { useDataService } from './dataServiceContext';
import { FilterBar } from './FilterBar';
import { Header } from './Header';
import { hashForRole, roleFromHash } from './roleAddress';
import { ROLE_ORDER, roleName } from './roles';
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

  // A change can be to the settings, such as the high-value limit.
  const reloadSettings = useCallback(() => {
    service
      .getSettings()
      .then((settings) => {
        setLoad((now) =>
          now.state === 'ready' ? { ...now, data: { ...now.data, settings } } : now,
        );
      })
      .catch((error: unknown) => {
        // The page keeps the settings it has. Every check reads them again from the service.
        console.error('Could not read the settings again', error);
      });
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
  return <LoadedShell data={load.data} onChange={reloadSettings} />;
}

function LoadedShell({
  data,
  onChange,
}: {
  readonly data: ShellData;
  readonly onChange: () => void;
}) {
  const roles = useMemo(
    () => ROLE_ORDER.filter((r) => data.user.roles.includes(r)),
    [data.user.roles],
  );
  const [role, setRoleState] = useState<Role | undefined>(
    () => roleFromHash(window.location.hash, roles) ?? roles[0],
  );
  const [entity, setEntity] = useState<EntityFilter>('all');
  const [period, setPeriod] = useState<Period>('month');
  const [appearanceOpen, setAppearanceOpen] = useState(false);
  const [activityOpen, setActivityOpen] = useState(false);

  const setRole = useCallback((next: Role) => {
    setRoleState(next);
    window.history.replaceState(null, '', hashForRole(window.location.hash, next));
  }, []);

  // A pasted or edited link changes the hash without reloading the page.
  useEffect(() => {
    const follow = () => {
      const linked = roleFromHash(window.location.hash, roles);
      if (linked) setRoleState(linked);
    };
    window.addEventListener('hashchange', follow);
    return () => {
      window.removeEventListener('hashchange', follow);
    };
  }, [roles]);

  if (role === undefined) {
    return (
      <p className="fd-wrap fd-shell-message" role="alert">
        {t('shell.noRole')}
      </p>
    );
  }
  return (
    <ActionsProvider role={role} status={data.status} onChange={onChange}>
      <EmailDraftsProvider>
        <Header
          roles={roles}
          role={role}
          onRoleChange={setRole}
          onOpenAppearance={() => {
            setAppearanceOpen(true);
          }}
          onOpenActivity={() => {
            setActivityOpen(true);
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
        <main key={role} className="fd-wrap fd-screen" aria-label={roleName(role)}>
          <RoleScreen
            role={role}
            scope={{ entity, period }}
            entities={data.entities}
            settings={data.settings}
            status={data.status}
            onEntityChange={setEntity}
          />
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
        <Drawer
          open={activityOpen}
          onClose={() => {
            setActivityOpen(false);
          }}
          title={t('activity.title')}
          size="wide"
        >
          {activityOpen && <ActivityLog />}
        </Drawer>
        <Assistant
          view={{
            role,
            roles,
            scope: { entity, period },
            entities: data.entities,
            settings: data.settings,
            status: data.status,
          }}
          onRoleChange={setRole}
          onEntityChange={setEntity}
          onPeriodChange={setPeriod}
        />
      </EmailDraftsProvider>
    </ActionsProvider>
  );
}
