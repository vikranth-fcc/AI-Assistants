import { daysToCollect, daysToPay, QUARTER_DAYS } from './workingCapital';

describe('days to collect and pay', () => {
  it('uses 91 days by default', () => {
    expect(QUARTER_DAYS).toBe(91);
    expect(daysToCollect(1_700_000, 2_646_000)).toBeCloseTo((1_700_000 / 2_646_000) * 91);
    expect(daysToPay(829_000, 1_494_990)).toBeCloseTo((829_000 / 1_494_990) * 91);
  });
  it('takes the actual number of days', () => {
    expect(daysToCollect(100, 300, 92)).toBeCloseTo(30.667, 3);
  });
  it('is 0 with nothing outstanding', () => {
    expect(daysToCollect(0, 500)).toBe(0);
  });
  it('is null without revenue or direct cost', () => {
    expect(daysToCollect(100, 0)).toBeNull();
    expect(daysToPay(100, 0)).toBeNull();
  });
  it('can be negative when credits exceed balances', () => {
    expect(daysToPay(-91, 91)).toBe(-91);
  });
});
