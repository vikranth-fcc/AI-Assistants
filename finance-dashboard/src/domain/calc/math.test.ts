import { ratio, sum } from './math';

describe('sum', () => {
  it('is 0 for no items', () => {
    expect(sum([])).toBe(0);
  });
  it('returns the one item', () => {
    expect(sum([5])).toBe(5);
  });
  it('adds negative values', () => {
    expect(sum([10, -15, 2.5])).toBe(-2.5);
  });
});

describe('ratio', () => {
  it('is null for a zero denominator', () => {
    expect(ratio(5, 0)).toBeNull();
  });
  it('is 0 for a zero numerator', () => {
    expect(ratio(0, 4)).toBe(0);
  });
  it('keeps the sign of negative values', () => {
    expect(ratio(-3, 4)).toBe(-0.75);
  });
});
