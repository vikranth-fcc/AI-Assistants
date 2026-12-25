import { Button, Input, ToggleButton } from '@fluentui/react-components';
import { useId, useState, type CSSProperties } from 'react';
import { dataText, t } from '@/i18n';
import { BRAND_ORDER, BRANDS, type BrandId } from '@/theme/brands';
import type { ModeChoice } from '@/theme/buildTheme';
import { PALETTES } from '@/theme/palettes';
import { useAppearance } from './appearanceContext';
import { checkLogo, LOGO_TYPES, readAsDataUrl, type LogoProblem } from './logo';
import { editedBrand, isLogoDataUrl, NAME_MAX_LENGTH } from './preferences';
import './AppearancePanel.css';

const MODES: readonly ModeChoice[] = ['light', 'dark', 'auto'];

type Message = LogoProblem | 'unreadable' | 'logoSaved';

const swatch = (main: string, accent: string, warm: string): CSSProperties => ({
  background: `linear-gradient(115deg, ${main} 40%, ${accent} 40% 72%, ${warm} 72%)`,
});

/** The content of the Appearance drawer: mode, palette, brand and brand edits. */
export function AppearancePanel() {
  const a = useAppearance();
  const { preferences, brandId, brand } = a;
  const [message, setMessage] = useState<Message | null>(null);
  const ids = { name: useId(), main: useId(), accent: useId(), logo: useId() };

  async function chooseLogo(file: File | undefined) {
    if (!file) return;
    const problem = checkLogo(file);
    if (problem) {
      setMessage(problem);
      return;
    }
    try {
      const logo = await readAsDataUrl(file);
      if (!isLogoDataUrl(logo)) {
        setMessage('type');
        return;
      }
      a.editBrand({ logo });
      setMessage('logoSaved');
    } catch {
      setMessage('unreadable');
    }
  }

  return (
    <div className="fd-appearance">
      <h3>{t('appearance.mode')}</h3>
      <div className="fd-appearance__modes" role="group" aria-label={t('appearance.mode')}>
        {MODES.map((m) => (
          <ToggleButton
            key={m}
            className="fd-touch"
            appearance={preferences.mode === m ? 'primary' : 'secondary'}
            checked={preferences.mode === m}
            onClick={() => {
              a.setMode(m);
            }}
          >
            {t(`appearance.modes.${m}`)}
          </ToggleButton>
        ))}
      </div>

      <h3>{t('appearance.palette')}</h3>
      <div className="fd-appearance__palettes" role="group" aria-label={t('appearance.palette')}>
        <button
          type="button"
          className="fd-swatch fd-lift"
          aria-pressed={preferences.palette === null}
          onClick={() => {
            a.setPalette(null);
          }}
        >
          <span
            className="fd-swatch__colours"
            style={swatch(brand.main, brand.accent, brand.warm)}
          />
          {t('appearance.brandColours')}
        </button>
        {PALETTES.map((p) => (
          <button
            key={p.id}
            type="button"
            className="fd-swatch fd-lift"
            aria-pressed={preferences.palette === p.id}
            onClick={() => {
              a.setPalette(p.id);
            }}
          >
            <span className="fd-swatch__colours" style={swatch(p.main, p.accent, p.warm)} />
            {t(`palettes.${p.id}`)}
          </button>
        ))}
      </div>
      <p className="fd-sub">{t('appearance.paletteNote')}</p>

      <h3>{t('appearance.brand')}</h3>
      <div className="fd-appearance__brands" role="group" aria-label={t('appearance.brand')}>
        {BRAND_ORDER.map((id: BrandId) => {
          const b = editedBrand(id, preferences.brandEdits);
          return (
            <button
              key={id}
              type="button"
              className="fd-brand-choice fd-lift"
              aria-pressed={id === brandId}
              onClick={() => {
                a.setBrand(id);
              }}
            >
              <span className="fd-brand-choice__colours" aria-hidden="true">
                <span style={{ background: b.main }} />
                <span style={{ background: b.accent }} />
              </span>
              <span>{t(`brands.${id}`)}</span>
              <span className="fd-sub">{id === brandId ? t('appearance.inUse') : ''}</span>
            </button>
          );
        })}
      </div>

      <h3>{t('appearance.editBrand')}</h3>
      <BrandName key={`${brandId}-${brand.name}`} id={ids.name} />
      <div className="fd-appearance__colours">
        <label className="fd-field-block" htmlFor={ids.main}>
          <span className="fd-sub">{t('appearance.mainColour')}</span>
          <input
            id={ids.main}
            type="color"
            className="fd-colour"
            value={brand.main}
            onChange={(e) => {
              a.editBrand({ main: e.target.value });
            }}
          />
        </label>
        <label className="fd-field-block" htmlFor={ids.accent}>
          <span className="fd-sub">{t('appearance.accentColour')}</span>
          <input
            id={ids.accent}
            type="color"
            className="fd-colour"
            value={brand.accent}
            onChange={(e) => {
              a.editBrand({ accent: e.target.value });
            }}
          />
        </label>
      </div>
      <label className="fd-field-block" htmlFor={ids.logo}>
        <span className="fd-sub">{t('appearance.logo')}</span>
        <input
          id={ids.logo}
          type="file"
          className="fd-file"
          accept={LOGO_TYPES.join(',')}
          onChange={(e) => {
            void chooseLogo(e.target.files?.[0]);
            e.target.value = '';
          }}
        />
      </label>
      <p className="fd-sub">{t('appearance.readableNote')}</p>
      <p role="status" className="fd-appearance__message">
        {message !== null && t(`appearance.messages.${message}`)}
        {!a.saved && ` ${t('appearance.messages.notSaved')}`}
      </p>
      <div className="fd-actions">
        <Button
          className="fd-touch"
          onClick={() => {
            a.resetBrand();
            setMessage(null);
          }}
        >
          {t('appearance.restore')}
        </Button>
      </div>
    </div>
  );
}

/** The brand name is saved when the field loses focus; an empty name keeps the original. */
function BrandName({ id }: { readonly id: string }) {
  const a = useAppearance();
  const shown = dataText(a.brand.name);
  const [draft, setDraft] = useState(shown);
  return (
    <label className="fd-field-block fd-field" htmlFor={id}>
      <span className="fd-sub">{t('appearance.name')}</span>
      <Input
        id={id}
        value={draft}
        maxLength={NAME_MAX_LENGTH}
        onChange={(_, data) => {
          setDraft(data.value);
        }}
        onBlur={() => {
          const name = draft.trim();
          // Untouched: a translated name must not be saved as the user's own.
          if (name === shown) return;
          a.editBrand({ name: name === '' ? BRANDS[a.brandId].name : name });
        }}
      />
    </label>
  );
}
