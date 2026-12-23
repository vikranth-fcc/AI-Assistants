// Until step 5 builds the role screens, each role shows its headline area and one panel.
import { HeadlineArea } from '@/components/HeadlineArea';
import { Panel, PanelGrid } from '@/components/Panel';
import type { Role, Scope } from '@/domain/types';
import { t } from '@/i18n';
import { roleName } from '@/app/roles';

interface RoleScreenProps {
  readonly role: Role;
  readonly scope: Scope;
}

export function RoleScreen({ role }: RoleScreenProps) {
  return (
    <>
      <HeadlineArea title={roleName(role)} summary={<p>{t('screen.comingSoon')}</p>} />
      <PanelGrid>
        <Panel title={t('screen.placeholderTitle')} index={1}>
          <p className="fd-sub">{t('screen.placeholderText')}</p>
        </Panel>
      </PanelGrid>
    </>
  );
}
