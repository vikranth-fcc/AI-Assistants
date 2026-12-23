import { defaultSettings } from './settings';

describe('defaultSettings', () => {
  it('has AI turned off', () => {
    expect(defaultSettings.aiEnabled).toBe(false);
  });

  it('cannot be changed at run time', () => {
    expect(Object.isFrozen(defaultSettings)).toBe(true);
  });
});
