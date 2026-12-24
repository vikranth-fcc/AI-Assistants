import { SampleDataService } from '@/data/sample/SampleDataService';
import { SECTIONS } from '@/domain/rules/presentations';
import type { EntityFilter, Period } from '@/domain/types';
import { withAudience } from './options';
import type { Slide } from './slides';
import { deckOptions, sampleSlides } from './testDeck';

const all = deckOptions({ chosen: SECTIONS, order: SECTIONS });
const find = (slides: readonly Slide[], id: Slide['id']): Slide => {
  const slide = slides.find((s) => s.id === id);
  if (!slide) throw new Error(`No slide ${id}`);
  return slide;
};
const figures = (slides: readonly Slide[]) => {
  const { body } = find(slides, 'kpis');
  return body.kind === 'figures' ? body.figures.map((f) => [f.value, f.detail]) : [];
};

describe('slides', () => {
  it('T16: a board presentation has seven slides with the cover', async () => {
    const slides = await sampleSlides(deckOptions());
    expect(slides.map((s) => s.id)).toEqual([
      'cover',
      'summary',
      'kpis',
      'profit',
      'entities',
      'cash',
      'decisions',
    ]);
  });

  it.each([
    ['board', 7],
    ['month', 9],
    ['lender', 5],
    ['blank', 2],
  ] as const)('the %s audience has %i slides', async (audience, count) => {
    expect(await sampleSlides(withAudience(deckOptions(), audience))).toHaveLength(count);
  });

  it('titles state the finding', async () => {
    const slides = await sampleSlides(all);
    expect(slides.map((s) => s.title)).toEqual([
      'Board meeting',
      'Net profit is KWD 298K, KWD 46K below budget',
      'Revenue is 1.7% below budget',
      'Cash falls below the KWD 1.50M minimum in the week of 7 Feb',
      'Net profit is KWD 298K, KWD 46K below budget',
      'UAE is furthest behind, KWD 39K under its profit budget',
      'KWD 1.88M of receivables is overdue',
      'Marina Contracting has the largest overdue balance, KWD 164K',
      'Marketing is over its year-to-date budget',
      'The November close is 75% complete',
      expect.stringMatching(/^\d+ items need a CFO decision$/) as string,
      'Slide title',
    ]);
  });

  // The figures of docs/08-test-plan.md, which e2e/figures.spec.ts reads from the CFO screen.
  it.each<[EntityFilter, Period, string[]]>([
    ['all', 'month', ['KWD 2.16M', '−1.7%', '40.2%', 'KWD 298K', '−13.4%', '65 days', '53 days']],
    ['KW', 'month', ['KWD 904K', '+3.9%', '43.5%', 'KWD 147K', '+0.2%', '58 days', '50 days']],
    ['SA', 'month', ['KWD 655K', '+1.6%', '38.2%', 'KWD 85K', '−14.3%', '67 days', '53 days']],
    ['AE', 'month', ['KWD 340K', '−22.7%', '32.5%', 'KWD 13K', '−75.1%', '90 days', '65 days']],
    ['QA', 'month', ['KWD 258K', '+7.5%', '44.0%', 'KWD 53K', '+14.8%', '52 days', '41 days']],
    ['all', 'ytd', ['KWD 22.37M', '−1.8%', '40.0%', 'KWD 3.02M', '−15.5%', '65 days', '53 days']],
    ['AE', 'ytd', ['KWD 4.19M', '−10.4%', '32.5%', 'KWD 159K', '−71.1%', '90 days', '65 days']],
  ])('key figures for %s, %s, match the screen', async (entity, period, expected) => {
    const f = figures(await sampleSlides(deckOptions({ entity, period })));
    expect([
      f[0]?.[0],
      f[0]?.[1]?.split(' ')[0],
      f[1]?.[0],
      f[2]?.[0],
      f[2]?.[1]?.split(' ')[0],
      f[4]?.[0],
      f[5]?.[0],
    ]).toEqual(expected);
  });

  it('every slide shows its period, scope and unit, and says that open figures are provisional', async () => {
    const slides = await sampleSlides({ ...all, entity: 'AE', period: 'ytd' });
    const footer = (id: Slide['id']) => find(slides, id).footer;
    expect(footer('profit')).toBe(
      'Sample data. January to November 2026, UAE, KWD thousands. Provisional: the close is 75% complete',
    );
    expect(footer('entities')).toContain('All entities');
    expect(footer('cash')).toBe('Sample data. As at 23 Dec 2026, UAE, KWD thousands');
    // Budgets are year to date for every entity; the close is for the month and every entity.
    expect(footer('budgets')).toContain('January to November 2026, All entities');
    expect(footer('close')).toContain('November 2026, All entities');
    for (const s of slides.slice(1)) expect(s.footer).toMatch(/KWD|close tasks/);
  });

  it('the profit chart adds up to the actual figure, also when it crosses zero', async () => {
    for (const entity of ['all', 'AE'] as const) {
      const { body } = find(await sampleSlides(deckOptions({ entity })), 'profit');
      if (body.kind !== 'chart') throw new Error('No chart');
      const { series, labels } = body.chart;
      expect(labels).toHaveLength(6);
      // Each bar's ends: the previous bar must end where the next one starts.
      const spans = labels.map((_, i) => {
        const v = series.map((s) => s.values[i] ?? 0);
        return [
          v.filter((x) => x < 0).reduce((a, b) => a + b, 0),
          v.filter((x) => x > 0).reduce((a, b) => a + b, 0),
        ];
      });
      const actual = series.find((s) => s.name === 'Actual')?.values[5] ?? 0;
      expect(Math.max(...(spans[5] ?? []))).toBeCloseTo(actual, 3);
      expect(series.some((s) => s.name.includes('below zero'))).toBe(entity === 'AE');
    }
  });

  it('decisions are what the CFO can act on: their orders, and items at or above the limit', async () => {
    const { body } = find(await sampleSlides(deckOptions()), 'decisions');
    if (body.kind !== 'table') throw new Error('No table');
    const approvals = await new SampleDataService().getApprovals({
      entity: 'all',
      period: 'month',
    });
    const expected = approvals.filter((a) =>
      a.stage === undefined ? a.amount >= 50_000 : a.stage === 'cfo',
    );
    expect(body.table.rows).toHaveLength(expected.length);
  });

  it('leaves the notes out when they are switched off', async () => {
    expect((await sampleSlides(all)).filter((s) => s.notes !== null)).toHaveLength(10);
    expect((await sampleSlides({ ...all, notes: false })).every((s) => s.notes === null)).toBe(
      true,
    );
  });

  it('live data is not called sample data', async () => {
    const slides = await sampleSlides(all, new SampleDataService(), {
      source: 'live',
      asOf: '2026-12-23',
    });
    expect(JSON.stringify(slides)).not.toContain('Sample data');
    expect(find(slides, 'cash').notes).toContain('Source: D365 Finance, as at 23 December 2026.');
  });

  it('works without any data', async () => {
    class Empty extends SampleDataService {
      override getResults() {
        return Promise.resolve([]);
      }
      override getAgeing() {
        return Promise.resolve([]);
      }
      override getCashForecast() {
        return Promise.resolve([]);
      }
      override getCloseTasks() {
        return Promise.resolve([]);
      }
      override getApprovals() {
        return Promise.resolve([]);
      }
      override getOverdueCustomers() {
        return Promise.resolve([]);
      }
      override getBudgets() {
        return Promise.resolve([]);
      }
    }
    const slides = await sampleSlides(all, new Empty());
    expect(slides).toHaveLength(12);
    expect(slides.some((s) => s.body.kind === 'chart' || s.body.kind === 'table')).toBe(false);
    expect(JSON.stringify(slides)).not.toMatch(/NaN|undefined|Infinity/);
  });

  it('does not shorten any text of the sample data', async () => {
    for (const entity of ['all', 'KW', 'SA', 'AE', 'QA'] as const)
      expect(JSON.stringify(await sampleSlides({ ...all, entity }))).not.toContain('…');
  });

  it('shortens long names and says how many rows are left out', async () => {
    class Many extends SampleDataService {
      override getBudgets() {
        return Promise.resolve(
          Array.from({ length: 12 }, (_, i) => ({
            department: `Department ${String(i)} with a very long name that goes on and on`,
            used: 1,
            budget: 2,
          })),
        );
      }
    }
    const { body } = find(await sampleSlides(all, new Many()), 'budgets');
    if (body.kind !== 'table') throw new Error('No table');
    expect(body.table.rows).toHaveLength(8);
    expect(body.more).toBe('4 more are not shown.');
    expect(body.table.rows[0]?.[0]).toMatch(/^Department 0 with.*…$/);
  });
});
