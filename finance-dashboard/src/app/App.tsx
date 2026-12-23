import { FluentProvider, Title1, webLightTheme } from '@fluentui/react-components';
import { t } from '@/i18n';

export function App() {
  return (
    <FluentProvider theme={webLightTheme}>
      <main>
        <Title1 as="h1">{t('app.title')}</Title1>
      </main>
    </FluentProvider>
  );
}
