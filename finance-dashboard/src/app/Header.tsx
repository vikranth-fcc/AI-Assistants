import { Button, ToggleButton } from '@fluentui/react-components';
import { useDrawerOpener } from '@/components/drawerFocus';
import type { Role } from '@/domain/types';
import { useAppearance } from '@/features/appearance/appearanceContext';
import { dataText, t } from '@/i18n';
import { roleName } from './roles';

interface HeaderProps {
  readonly roles: readonly Role[];
  readonly role: Role;
  readonly onRoleChange: (role: Role) => void;
  readonly onOpenAppearance: () => void;
  readonly onOpenActivity: () => void;
}

export function Header({
  roles,
  role,
  onRoleChange,
  onOpenAppearance,
  onOpenActivity,
}: HeaderProps) {
  const { brand, mode, setMode, language, setLanguage } = useAppearance();
  const other = language === 'ar' ? 'en' : 'ar';
  const brandName = dataText(brand.name);
  const opener = useDrawerOpener();
  return (
    <header className="fd-header fd-glass">
      <div className="fd-wrap fd-header__inner">
        <div className="fd-logo">
          {brand.logo !== undefined ? (
            <img src={brand.logo} alt="" />
          ) : (
            <span className="fd-logo__mark" aria-hidden="true">
              {brandName.charAt(0).toUpperCase() || 'F'}
            </span>
          )}
          <span>{brandName}</span>
        </div>
        {roles.length > 1 && (
          <div className="fd-seg" role="group" aria-label={t('shell.role')}>
            {roles.map((r) => (
              <ToggleButton
                key={r}
                className="fd-touch"
                appearance={r === role ? 'primary' : 'subtle'}
                checked={r === role}
                onClick={() => {
                  onRoleChange(r);
                }}
              >
                {roleName(r)}
              </ToggleButton>
            ))}
          </div>
        )}
        {/* Named in the other language, so its readers can find it. */}
        <Button
          className="fd-touch fd-lift"
          lang={other}
          onClick={() => {
            setLanguage(other);
          }}
        >
          {t('shell.otherLanguage')}
        </Button>
        <Button
          className="fd-touch fd-lift"
          onClick={() => {
            setMode(mode === 'dark' ? 'light' : 'dark');
          }}
        >
          {mode === 'dark' ? t('shell.lightMode') : t('shell.darkMode')}
        </Button>
        <Button {...opener} className="fd-touch fd-lift" onClick={onOpenActivity}>
          {t('activity.open')}
        </Button>
        <Button {...opener} className="fd-touch fd-lift" onClick={onOpenAppearance}>
          {t('appearance.title')}
        </Button>
      </div>
    </header>
  );
}
