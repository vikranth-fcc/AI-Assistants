import { createConfirmedAction, isConfirmedAction } from './confirmation';

describe('confirmed actions', () => {
  it('recognises an action it created', () => {
    const action = createConfirmedAction('approve', { id: 'PO-1' });
    expect(isConfirmedAction(action)).toBe(true);
    expect(action.type).toBe('approve');
    expect(action.input).toEqual({ id: 'PO-1' });
  });

  it('refuses a look-alike object, a copy and other values', () => {
    const action = createConfirmedAction('approve', { id: 'PO-1' });
    expect(isConfirmedAction({ type: 'approve', input: { id: 'PO-1' } })).toBe(false);
    expect(isConfirmedAction({ ...action })).toBe(false);
    expect(isConfirmedAction(structuredClone(action))).toBe(false);
    expect(isConfirmedAction(null)).toBe(false);
    expect(isConfirmedAction('approve')).toBe(false);
  });

  it('cannot be changed after it is created', () => {
    const action = createConfirmedAction('approve', 1);
    expect(Object.isFrozen(action)).toBe(true);
  });
});
