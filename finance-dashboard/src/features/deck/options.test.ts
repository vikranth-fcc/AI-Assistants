import { fitText, BODY, bulletSize, coverTitleSize, titleSize } from './layout';
import { fileName } from './download';
import { logoSize } from './logo';
import {
  moveSection,
  newDeck,
  ownPoints,
  slideOrder,
  toggleSection,
  withAudience,
} from './options';

const deck = newDeck({ entity: 'KW', period: 'ytd' });

describe('presentation options', () => {
  it('starts with the board slides, and the entity and period of the screen', () => {
    expect(deck).toMatchObject({ audience: 'board', entity: 'KW', period: 'ytd', notes: true });
    expect(deck.order).toHaveLength(11);
  });

  it('a new audience changes the title, unless the user wrote one', () => {
    expect(withAudience(deck, 'lender').title).toBe('Bank or lender meeting');
    expect(withAudience(deck, 'blank').title).toBe('Finance update');
    expect(withAudience({ ...deck, title: 'My title' }, 'lender').title).toBe('My title');
  });

  it('adds, removes and moves slides', () => {
    expect(slideOrder(toggleSection(deck, 'kpis'))).not.toContain('kpis');
    expect(slideOrder(toggleSection(deck, 'own')).at(-1)).toBe('own');
    expect(slideOrder(moveSection(deck, 'kpis', -1)).slice(0, 2)).toEqual(['kpis', 'summary']);
    expect(moveSection(deck, 'summary', -1)).toBe(deck);
  });

  it('reads one point per line and skips empty lines', () => {
    expect(ownPoints({ ...deck, ownPoints: ' One \n\n  \nTwo' })).toEqual(['One', 'Two']);
  });
});

describe('text sizes', () => {
  it('uses the full size for short text and a smaller one for long text', () => {
    expect(titleSize('Short')).toBe(28);
    expect(coverTitleSize('W'.repeat(60))).toBeLessThanOrEqual(44);
    expect(bulletSize(['Short'])).toBe(20);
    // The most text the builder accepts still fits at a size people can read.
    const most = Array.from({ length: 8 }, () => 'x'.repeat(74));
    expect(bulletSize(most)).toBeGreaterThanOrEqual(14);
    expect(fitText([], BODY, 20, 12)).toBe(20);
  });
});

describe('file name', () => {
  it.each([
    ['Board meeting', 'Board meeting.pptx'],
    ['Q4: results / plan?', 'Q4 results plan.pptx'],
    ['اجتماع المجلس', 'اجتماع المجلس.pptx'],
    ['???', 'Finance update.pptx'],
  ])('%s', (title, name) => {
    expect(fileName(title)).toBe(name);
  });
});

describe('logo', () => {
  it('fits its box and keeps its proportions', () => {
    const wide = logoSize(800, 100);
    expect(wide).toEqual({ w: 2.4, h: expect.closeTo(0.3) as number });
    const tall = logoSize(100, 200);
    expect(tall.h).toBeCloseTo(0.9);
    expect(tall.w).toBeCloseTo(0.45);
  });
});
