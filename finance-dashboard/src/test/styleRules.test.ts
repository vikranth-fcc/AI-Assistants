// Guards two design rules across the source: no hex colours outside src/theme, and logical CSS
// properties only, so right-to-left works without a rewrite.
const files = import.meta.glob<string>(
  ['/src/**/*.{ts,tsx,css}', '!/src/**/*.test.{ts,tsx}', '!/src/generated/**'],
  {
    query: '?raw',
    import: 'default',
    eager: true,
  },
);

const entries = Object.entries(files);
const outsideTheme = entries.filter(([path]) => !path.startsWith('/src/theme/'));

const HEX = /#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})\b/i;
const PHYSICAL_CSS = [
  /\b(?:margin|padding|border)-(?:left|right|top|bottom)\b/,
  /(?:^|[\s;{])(?:left|right|top|bottom)\s*:/,
  /\b(?:min-|max-)?(?:width|height)\s*:/,
  /\btext-align\s*:\s*(?:left|right)\b/,
  /\bfloat\s*:\s*(?:left|right)\b/,
];
const PHYSICAL_STYLE =
  /\b(?:margin|padding)(?:Left|Right|Top|Bottom)\b|\b(?:left|right|width|height)\s*:\s*['\d]/;

/** Lines that are not rules: comments, and media or container queries, which use width by design. */
const ruleLines = (source: string): string[] =>
  source
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .split('\n')
    .filter((line) => !/^\s*@(?:media|container|supports)\b/.test(line));

describe('style rules', () => {
  it('finds the source files', () => {
    expect(entries.length).toBeGreaterThan(20);
    expect(entries.some(([p]) => p.endsWith('.css'))).toBe(true);
  });

  it.each(outsideTheme)('%s has no hex colour', (_, source) => {
    expect(source).not.toMatch(HEX);
  });

  const css = entries.filter(([path]) => path.endsWith('.css'));
  it.each(css)('%s uses logical properties', (_, source) => {
    for (const line of ruleLines(source))
      for (const rule of PHYSICAL_CSS) expect(line).not.toMatch(rule);
  });

  // Chart files describe ECharts options, not CSS: their left, right and width are chart geometry,
  // and charts keep their direction in Arabic (docs/07-design-system.md). The wrapper, which
  // sets real inline styles, is still checked.
  const isChartOptions = (path: string) =>
    path.startsWith('/src/charts/') && path !== '/src/charts/Chart.tsx';
  const tsx = entries.filter(([path]) => path.endsWith('.tsx') && !isChartOptions(path));
  it.each(tsx)('%s uses logical properties in inline styles', (_, source) => {
    expect(source).not.toMatch(PHYSICAL_STYLE);
  });

  it('the checks catch what they are meant to catch', () => {
    expect('color: #1a5f96;').toMatch(HEX);
    expect(PHYSICAL_CSS.some((r) => r.test('  margin-left: 4px;'))).toBe(true);
    expect(PHYSICAL_CSS.some((r) => r.test('  left: 0;'))).toBe(true);
    expect(PHYSICAL_CSS.some((r) => r.test('  width: 10px;'))).toBe(true);
    expect(PHYSICAL_CSS.some((r) => r.test('  margin-inline-start: 4px;'))).toBe(false);
    expect('style={{ marginLeft: 4 }}').toMatch(PHYSICAL_STYLE);
    expect(isChartOptions('/src/charts/Chart.tsx')).toBe(false);
    expect(isChartOptions('/src/components/Panel.tsx')).toBe(false);
  });
});
