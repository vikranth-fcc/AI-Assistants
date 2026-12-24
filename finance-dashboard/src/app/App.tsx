import { FluentProvider } from '@fluentui/react-components';
import { useMemo, useState } from 'react';
import type { DataService } from '@/data/DataService';
import { SampleDataService } from '@/data/sample/SampleDataService';
import { AppearanceProvider } from '@/features/appearance/AppearanceProvider';
import { useAppearance } from '@/features/appearance/appearanceContext';
import { AnswerCountsProvider } from '@/features/assistant/AnswerCountsProvider';
import { PinnedReportsProvider } from '@/features/reports/PinnedReportsProvider';
import { directionOf } from '@/i18n/language';
import { fluentTheme } from '@/theme/fluent';
import { DataServiceContext } from './dataServiceContext';
import { Shell } from './Shell';
import './app.css';

interface AppProps {
  readonly service?: DataService;
  readonly storage?: Pick<Storage, 'getItem' | 'setItem'>;
}

export function App({ service, storage }: AppProps) {
  const [sample] = useState(() => new SampleDataService());
  return (
    <DataServiceContext.Provider value={service ?? sample}>
      <AppearanceProvider {...(storage ? { storage } : {})}>
        <PinnedReportsProvider {...(storage ? { storage } : {})}>
          <AnswerCountsProvider {...(storage ? { storage } : {})}>
            <ThemedApp />
          </AnswerCountsProvider>
        </PinnedReportsProvider>
      </AppearanceProvider>
    </DataServiceContext.Provider>
  );
}

function ThemedApp() {
  const { theme, language } = useAppearance();
  const fluent = useMemo(() => fluentTheme(theme), [theme]);
  return (
    // Transparent, so the brand backdrop shows through. Inline style beats Fluent's own class.
    // Fluent copies the provider's class names to its portals, so the layout class sits inside.
    <FluentProvider
      theme={fluent}
      dir={directionOf(language)}
      style={{ backgroundColor: 'transparent' }}
    >
      <div className="fd-root">
        <Shell />
      </div>
    </FluentProvider>
  );
}
