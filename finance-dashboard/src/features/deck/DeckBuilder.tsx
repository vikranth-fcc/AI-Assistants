import { Button, Checkbox, Field, Input, Select, Textarea } from '@fluentui/react-components';
import { useCallback, useMemo, useState } from 'react';
import { useDataService } from '@/app/dataServiceContext';
import { AUDIENCES, type SectionId } from '@/domain/rules/presentations';
import type { DataStatus, Entity, Settings } from '@/domain/types';
import { useAppearance } from '@/features/appearance/appearanceContext';
import { dataText, t, tPlural } from '@/i18n';
import { formatMonth } from '@/i18n/format';
import { SectionContent } from '@/screens/SectionContent';
import { useSection } from '@/screens/useSection';
import { loadDeckData } from './data';
import { download, fileName } from './download';
import { readLogo } from './logo';
import {
  moveSection,
  OWN_POINTS_MAX,
  OWN_POINTS_SHOWN,
  OWN_TITLE_MAX,
  ownPoints,
  slideOrder,
  TITLE_MAX,
  toggleSection,
  withAudience,
  type DeckOptions,
} from './options';
import { SlidePreview } from './SlidePreview';
import { buildSlides, type Slide } from './slides';
import './deck.css';

interface Props {
  readonly deck: DeckOptions;
  readonly onChange: (change: (d: DeckOptions) => DeckOptions) => void;
  readonly entities: readonly Entity[];
  readonly settings: Settings;
  readonly status: DataStatus;
  readonly onClose: () => void;
}

/** Choose the audience, slides and order, see each slide, and download the PowerPoint file. */
export function DeckBuilder({ deck, onChange, entities, settings, status, onClose }: Props) {
  const service = useDataService();
  const { brand, language } = useAppearance();
  const [index, setIndex] = useState(0);
  const { entity } = deck;
  const data = useSection(useCallback(() => loadDeckData(service, entity), [service, entity]));
  const slides = useMemo(
    () =>
      data.status === 'ready'
        ? buildSlides(deck, data.data, { entities, settings, status, brandName: brand.name })
        : null,
    // The language is not read here, but every text on the slides depends on it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [data, deck, entities, settings, status, brand.name, language],
  );
  const set = (change: Partial<DeckOptions>) => {
    onChange((d) => ({ ...d, ...change }));
  };
  /** Shows a section's slide, when it has one. */
  const show = (next: DeckOptions, id: SectionId) => {
    const at = slideOrder(next).indexOf(id);
    if (at >= 0) setIndex(at + 1);
  };
  const extraPoints = ownPoints(deck).length - OWN_POINTS_SHOWN;

  return (
    <>
      <div className="fd-deck__head">
        <div>
          <h2 className="fd-panel__title">{t('deck.title')}</h2>
          <p className="fd-sub">{t('deck.intro')}</p>
        </div>
        <Button className="fd-touch" onClick={onClose}>
          {t('common.close')}
        </Button>
      </div>
      <div className="fd-deck__split">
        <div className="fd-deck__options">
          <Field label={t('deck.audience')} className="fd-field">
            <Select
              value={deck.audience}
              onChange={(_, d) => {
                const audience = AUDIENCES.find((a) => a === d.value) ?? 'board';
                onChange((current) => withAudience(current, audience));
                setIndex(0);
              }}
            >
              {AUDIENCES.map((a) => (
                <option key={a} value={a}>
                  {t(`deck.audiences.${a}`)}
                </option>
              ))}
            </Select>
          </Field>
          <Field label={t('deck.titleField')} className="fd-field">
            <Input
              value={deck.title}
              maxLength={TITLE_MAX}
              onChange={(_, d) => {
                set({ title: d.value });
              }}
            />
          </Field>
          <Field label={t('shell.entity')} className="fd-field">
            <Select
              value={deck.entity}
              onChange={(_, d) => {
                set({ entity: entities.find((e) => e.code === d.value)?.code ?? 'all' });
              }}
            >
              <option value="all">{t('shell.allEntities')}</option>
              {entities.map((e) => (
                <option key={e.code} value={e.code}>
                  {dataText(e.name)}
                </option>
              ))}
            </Select>
          </Field>
          <Field label={t('shell.period')} className="fd-field">
            <Select
              value={deck.period}
              onChange={(_, d) => {
                set({ period: d.value === 'ytd' ? 'ytd' : 'month' });
              }}
            >
              <option value="month">{formatMonth(settings.reportingMonth)}</option>
              <option value="ytd">{t('shell.yearToDate')}</option>
            </Select>
          </Field>

          <h3>{t('deck.slides')}</h3>
          <ul className="fd-deck__sections" aria-label={t('deck.slides')}>
            {deck.order.map((id, i) => {
              const name = t(`deck.sections.${id}`);
              const move = (by: -1 | 1) => {
                const next = moveSection(deck, id, by);
                onChange(() => next);
                show(next, id);
              };
              return (
                <li key={id}>
                  <Checkbox
                    className="fd-touch"
                    label={name}
                    checked={deck.chosen.includes(id)}
                    onChange={() => {
                      const next = toggleSection(deck, id);
                      onChange(() => next);
                      show(next, id);
                    }}
                  />
                  {/* Focusable when disabled, so focus is not lost at the top or bottom. */}
                  <Button
                    className="fd-touch"
                    appearance="subtle"
                    disabledFocusable={i === 0}
                    aria-label={t('deck.moveUp', { slide: name })}
                    onClick={() => {
                      move(-1);
                    }}
                  >
                    ↑
                  </Button>
                  <Button
                    className="fd-touch"
                    appearance="subtle"
                    disabledFocusable={i === deck.order.length - 1}
                    aria-label={t('deck.moveDown', { slide: name })}
                    onClick={() => {
                      move(1);
                    }}
                  >
                    ↓
                  </Button>
                </li>
              );
            })}
          </ul>
          {deck.chosen.includes('own') && (
            <>
              <Field label={t('deck.ownTitle')} className="fd-field">
                <Input
                  value={deck.ownTitle}
                  maxLength={OWN_TITLE_MAX}
                  onChange={(_, d) => {
                    set({ ownTitle: d.value });
                    show(deck, 'own');
                  }}
                />
              </Field>
              <Field
                label={t('deck.ownPoints')}
                className="fd-field"
                {...(extraPoints > 0
                  ? {
                      validationState: 'warning' as const,
                      validationMessage: tPlural('deck.ownTooMany', extraPoints, {
                        max: String(OWN_POINTS_SHOWN),
                        count: String(extraPoints),
                      }),
                    }
                  : {})}
              >
                <Textarea
                  value={deck.ownPoints}
                  rows={4}
                  maxLength={OWN_POINTS_MAX}
                  onChange={(_, d) => {
                    set({ ownPoints: d.value });
                    show(deck, 'own');
                  }}
                />
              </Field>
            </>
          )}
          <Checkbox
            className="fd-touch"
            label={t('deck.notes')}
            checked={deck.notes}
            onChange={(_, d) => {
              set({ notes: d.checked === true });
            }}
          />
        </div>
        <div className="fd-deck__preview">
          <SectionContent state={data}>
            {() =>
              slides && (
                <Preview
                  slides={slides}
                  index={index}
                  onIndexChange={setIndex}
                  title={deck.title}
                />
              )
            }
          </SectionContent>
        </div>
      </div>
    </>
  );
}

interface PreviewProps {
  readonly slides: readonly Slide[];
  readonly index: number;
  readonly onIndexChange: (index: number) => void;
  readonly title: string;
}

type Progress =
  | { readonly state: 'idle' | 'building' | 'failed' }
  | { readonly state: 'ready'; readonly file: string; readonly logoMissing: boolean };

function Preview({ slides, index, onIndexChange, title }: PreviewProps) {
  const { theme, brand, language } = useAppearance();
  const [direction, setDirection] = useState<'next' | 'previous' | null>(null);
  const [asTable, setAsTable] = useState(false);
  const [progress, setProgress] = useState<Progress>({ state: 'idle' });
  // Fewer slides than before: show the last one.
  const at = Math.min(index, slides.length - 1);
  const slide = slides[at];
  if (!slide) return null;

  const go = (by: -1 | 1) => {
    setDirection(by === 1 ? 'next' : 'previous');
    onIndexChange(at + by);
  };

  async function create() {
    setProgress({ state: 'building' });
    try {
      // PptxGenJS loads only now, the first time a file is made.
      const [{ writeDeck }, logo] = await Promise.all([
        import('./pptx'),
        brand.logo === undefined ? null : readLogo(brand.logo),
      ]);
      const file = fileName(title);
      const data = await writeDeck({
        title: slides[0]?.title ?? title,
        company: dataText(brand.name),
        language,
        colours: theme.slide,
        logo,
        slides,
      });
      download(file, data);
      setProgress({ state: 'ready', file, logoMissing: brand.logo !== undefined && !logo });
    } catch {
      setProgress({ state: 'failed' });
    }
  }

  return (
    <section aria-label={t('deck.preview')}>
      {/* A new key replays the motion, in the direction of travel. */}
      <div key={slide.id} className="fd-deck__stage" data-direction={direction}>
        <SlidePreview
          slide={slide}
          number={at + 1}
          colours={theme.slide}
          logo={brand.logo}
          asTable={asTable}
        />
      </div>
      <div className="fd-deck__nav">
        <Button
          className="fd-touch"
          disabledFocusable={at === 0}
          onClick={() => {
            go(-1);
          }}
        >
          {t('deck.previous')}
        </Button>
        <Button
          className="fd-touch"
          disabledFocusable={at === slides.length - 1}
          onClick={() => {
            go(1);
          }}
        >
          {t('deck.next')}
        </Button>
        <span className="fd-sub" role="status">
          {t('deck.position', { number: String(at + 1), total: String(slides.length) })}
        </span>
        {slide.body.kind === 'chart' && (
          <Button
            className="fd-touch"
            appearance="transparent"
            onClick={() => {
              setAsTable((v) => !v);
            }}
          >
            {asTable ? t('charts.showChart') : t('charts.showTable')}
          </Button>
        )}
      </div>
      {slide.notes !== null && (
        <p className="fd-deck__notes fd-sub">
          <b>{t('deck.speakerNotes')}</b> {slide.notes}
        </p>
      )}
      <div className="fd-actions">
        <Button
          appearance="primary"
          className="fd-touch"
          disabledFocusable={progress.state === 'building'}
          onClick={() => {
            void create();
          }}
        >
          {t('deck.download')}
        </Button>
      </div>
      <p className="fd-sub fd-deck__message" role="status">
        {progressText(progress)}
      </p>
    </section>
  );
}

function progressText(p: Progress): string {
  switch (p.state) {
    case 'idle':
      return '';
    case 'building':
      return t('deck.building');
    case 'failed':
      return t('deck.failed');
    case 'ready':
      return t(p.logoMissing ? 'deck.readyNoLogo' : 'deck.ready', { file: p.file });
  }
}
