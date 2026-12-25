import { BRANDS } from '@/theme/brands';
import {
  DEFAULT_PREFERENCES,
  editedBrand,
  isLogoDataUrl,
  loadPreferences,
  parsePreferences,
  savePreferences,
  STORAGE_KEY,
  type Preferences,
} from './preferences';
import { checkLogo, LOGO_MAX_BYTES, readAsDataUrl } from './logo';

const PNG = 'data:image/png;base64,iVBORw0KGgo=';

describe('parsePreferences', () => {
  it('starts in light mode with the brand colours and the brand order', () => {
    expect(parsePreferences(null)).toEqual({
      language: 'en',
      mode: 'light',
      palette: null,
      brand: null,
      brandEdits: {},
    });
  });

  it.each(['', 'not json', '42', '[]', 'null', '"text"'])(
    'falls back to the default for %j',
    (raw) => {
      expect(parsePreferences(raw)).toEqual(DEFAULT_PREFERENCES);
    },
  );

  it('keeps valid choices', () => {
    const saved: Preferences = {
      language: 'ar',
      mode: 'auto',
      palette: 'emerald',
      brand: 'company',
      brandEdits: { company: { name: 'Our name', main: '#123456', accent: '#abcdef', logo: PNG } },
    };
    expect(parsePreferences(JSON.stringify(saved))).toEqual(saved);
  });

  it('drops values that are not valid, one by one', () => {
    const raw = JSON.stringify({
      mode: 'sepia',
      palette: 'neon',
      brand: 'other',
      brandEdits: {
        company: { name: '  ', main: 'red', accent: '#ABCDEF', logo: 'javascript:alert(1)' },
        client: { logo: 'data:text/html;base64,PHNjcmlwdD4=' },
        other: { name: 'X' },
      },
    });
    expect(parsePreferences(raw)).toEqual({
      language: 'en',
      mode: 'light',
      palette: null,
      brand: null,
      brandEdits: { company: { accent: '#abcdef' } },
    });
  });

  it('trims and shortens a long brand name', () => {
    const raw = JSON.stringify({ brandEdits: { default: { name: `  ${'a'.repeat(60)}  ` } } });
    expect(parsePreferences(raw).brandEdits.default?.name).toHaveLength(40);
  });
});

describe('loading and saving', () => {
  it('saves under one versioned key and reads it back', () => {
    const store = new Map<string, string>();
    const storage = {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => {
        store.set(k, v);
      },
    };
    const prefs: Preferences = { ...DEFAULT_PREFERENCES, mode: 'dark', palette: 'stone' };
    expect(savePreferences(storage, prefs)).toBe(true);
    expect([...store.keys()]).toEqual([STORAGE_KEY]);
    expect(loadPreferences(storage)).toEqual(prefs);
  });

  it('reports a device that refuses to save, and survives one that refuses to read', () => {
    const full = {
      setItem: () => {
        throw new DOMException('full', 'QuotaExceededError');
      },
    };
    expect(savePreferences(full, DEFAULT_PREFERENCES)).toBe(false);
    const blocked = {
      getItem: () => {
        throw new DOMException('blocked', 'SecurityError');
      },
    };
    expect(loadPreferences(blocked)).toEqual(DEFAULT_PREFERENCES);
  });
});

describe('editedBrand', () => {
  it('applies the user’s edits over the brand and leaves other brands alone', () => {
    const edits = { company: { name: 'Mine', main: '#112233' } };
    expect(editedBrand('company', edits)).toEqual({
      ...BRANDS.company,
      name: 'Mine',
      main: '#112233',
    });
    expect(editedBrand('default', edits)).toBe(BRANDS.default);
  });
});

describe('logos', () => {
  it.each([
    ['a PNG', { type: 'image/png', size: 1000 }, null],
    ['a JPEG', { type: 'image/jpeg', size: 1000 }, null],
    ['an SVG', { type: 'image/svg+xml', size: 1000 }, null],
    ['exactly 500 KB', { type: 'image/png', size: LOGO_MAX_BYTES }, null],
    ['over 500 KB', { type: 'image/png', size: LOGO_MAX_BYTES + 1 }, 'size'],
    ['an empty file', { type: 'image/png', size: 0 }, 'empty'],
    ['a GIF', { type: 'image/gif', size: 1000 }, 'type'],
    ['an HTML file', { type: 'text/html', size: 1000 }, 'type'],
    ['an unknown type', { type: '', size: 1000 }, 'type'],
  ])('checks %s', (_, file, problem) => {
    expect(checkLogo(file)).toBe(problem);
  });

  it('accepts only image data URLs of the allowed types', () => {
    expect(isLogoDataUrl(PNG)).toBe(true);
    expect(isLogoDataUrl('data:image/svg+xml;base64,PHN2Zz4=')).toBe(true);
    expect(isLogoDataUrl('data:image/gif;base64,R0lGOD==')).toBe(false);
    expect(isLogoDataUrl('https://example.com/logo.png')).toBe(false);
    expect(isLogoDataUrl(42)).toBe(false);
  });

  it('reads a file as a data URL', async () => {
    const file = new File([new Uint8Array([137, 80, 78, 71])], 'logo.png', { type: 'image/png' });
    await expect(readAsDataUrl(file)).resolves.toBe('data:image/png;base64,iVBORw==');
  });
});
