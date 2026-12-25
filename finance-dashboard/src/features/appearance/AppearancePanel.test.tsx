import { FluentProvider, webLightTheme } from '@fluentui/react-components';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BRANDS } from '@/theme/brands';
import { memoryStorage } from '@/test/memoryStorage';
import { useAppearance } from './appearanceContext';
import { AppearancePanel } from './AppearancePanel';
import { AppearanceProvider } from './AppearanceProvider';
import { LOGO_MAX_BYTES } from './logo';
import { STORAGE_KEY } from './preferences';

function BrandProbe() {
  const { brand, theme } = useAppearance();
  return (
    <p data-testid="probe">
      {brand.name}|{brand.logo ?? 'no logo'}|{theme.accent}|text {theme.accentText}
    </p>
  );
}

function setup(initial: Record<string, string> = {}) {
  const storage = memoryStorage(initial);
  render(
    <AppearanceProvider storage={storage}>
      <FluentProvider theme={webLightTheme}>
        <AppearancePanel />
        <BrandProbe />
      </FluentProvider>
    </AppearanceProvider>,
  );
  const saved = () => JSON.parse(storage.store.get(STORAGE_KEY) ?? '{}') as Record<string, unknown>;
  return { user: userEvent.setup(), saved, probe: () => screen.getByTestId('probe').textContent };
}

const group = (name: string) => screen.getByRole('group', { name });

afterEach(() => {
  document.documentElement.removeAttribute('style');
});

describe('Appearance panel', () => {
  it('starts with light mode, the brand colours and the default brand', () => {
    setup();
    expect(within(group('Light or dark')).getByRole('button', { name: 'Light' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(within(group('Colour palette')).getByRole('button', { name: 'Brand' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(within(group('Brand')).getByRole('button', { name: /Default brand/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(within(group('Colour palette')).getAllByRole('button')).toHaveLength(10);
  });

  it('lists the brands in the brand order', () => {
    setup();
    expect(
      within(group('Brand'))
        .getAllByRole('button')
        .map((b) => b.textContent),
    ).toEqual([
      'Client brand (placeholder colours)',
      'Company brand (placeholder colours)',
      'Default brandIn use',
    ]);
  });

  it('changes and saves the mode and the palette', async () => {
    const { user, saved, probe } = setup();
    await user.click(within(group('Light or dark')).getByRole('button', { name: 'Automatic' }));
    await user.click(
      within(group('Colour palette')).getByRole('button', { name: 'Emerald and gold' }),
    );
    expect(
      within(group('Colour palette')).getByRole('button', { name: 'Emerald and gold' }),
    ).toHaveAttribute('aria-pressed', 'true');
    expect(probe()).toContain('#23805f');
    await waitFor(() => {
      expect(saved()).toMatchObject({ mode: 'auto', palette: 'emerald' });
    });
  });

  it('switches brand and uses its font', async () => {
    const { user, probe } = setup();
    await user.click(within(group('Brand')).getByRole('button', { name: /Company brand/ }));
    expect(probe()).toContain(BRANDS.company.name);
    expect(document.documentElement.style.getPropertyValue('--fd-font')).toMatch(/^"Figtree"/);
  });

  it('renames the brand when the name field loses focus, and keeps the original for an empty name', async () => {
    const { user, probe } = setup();
    const name = screen.getByLabelText('Name');
    await user.clear(name);
    await user.type(name, 'Gulf Holdings');
    expect(probe()).toContain('Finance workspace');
    await user.tab();
    expect(probe()).toContain('Gulf Holdings');
    await user.clear(screen.getByLabelText('Name'));
    await user.tab();
    expect(probe()).toContain('Finance workspace');
  });

  it('takes a small logo and refuses one that is too large or the wrong type', async () => {
    const { user, probe } = setup();
    const input = screen.getByLabelText('Logo (PNG, JPEG or SVG, under 500 KB)');

    await user.upload(
      input,
      new File([new Uint8Array(LOGO_MAX_BYTES + 1)], 'big.png', { type: 'image/png' }),
    );
    expect(screen.getByRole('status')).toHaveTextContent(
      'That file is over 500 KB. Choose a smaller logo.',
    );
    expect(probe()).toContain('no logo');

    // Upload with applyAccept off, so the panel's own check is what refuses the file.
    const loose = userEvent.setup({ applyAccept: false });
    await loose.upload(input, new File(['<html></html>'], 'page.html', { type: 'text/html' }));
    expect(screen.getByRole('status')).toHaveTextContent('That file is not a PNG, JPEG or SVG.');

    await user.upload(
      input,
      new File([new Uint8Array([137, 80, 78, 71])], 'logo.png', { type: 'image/png' }),
    );
    expect(await screen.findByText('Logo updated.')).toBeInTheDocument();
    expect(probe()).toContain('data:image/png;base64,');
  });

  it('restores the original brand', async () => {
    const { user, probe } = setup({
      [STORAGE_KEY]: JSON.stringify({
        brandEdits: { default: { name: 'Edited', accent: '#123456' } },
      }),
    });
    expect(probe()).toContain('Edited');
    await user.click(screen.getByRole('button', { name: 'Restore original' }));
    expect(probe()).toContain('Finance workspace');
    expect(probe()).toContain(BRANDS.default.accent);
  });

  it('corrects a colour the user picks that would not be readable as text', () => {
    const { probe } = setup({
      [STORAGE_KEY]: JSON.stringify({ brandEdits: { default: { accent: '#ffff00' } } }),
    });
    // Yellow stays as a button colour, under dark text; as text on a panel it is darkened.
    expect(probe()).toContain('|#ffff00|');
    expect(probe()).not.toContain('text #ffff00');
  });

  it('says when the device will not save the choices', async () => {
    const storage = {
      getItem: () => null,
      setItem: () => {
        throw new DOMException('full', 'QuotaExceededError');
      },
    };
    const user = userEvent.setup();
    render(
      <AppearanceProvider storage={storage}>
        <FluentProvider theme={webLightTheme}>
          <AppearancePanel />
        </FluentProvider>
      </AppearanceProvider>,
    );
    await user.click(within(group('Light or dark')).getByRole('button', { name: 'Dark' }));
    expect(await screen.findByText(/could not be saved on this device/)).toBeInTheDocument();
  });
});
