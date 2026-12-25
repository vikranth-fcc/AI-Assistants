import { hashForRole, roleFromHash } from './roleAddress';

describe('role in the address', () => {
  it('reads a role the user holds', () => {
    expect(roleFromHash('#role=cfo', ['fm', 'cfo'])).toBe('cfo');
  });
  it('ignores a role the user does not hold, or no role', () => {
    expect(roleFromHash('#role=cfo', ['fm', 'ap'])).toBeUndefined();
    expect(roleFromHash('#role=admin', ['fm'])).toBeUndefined();
    expect(roleFromHash('', ['fm'])).toBeUndefined();
  });
  it('writes the role and keeps other values', () => {
    expect(hashForRole('', 'ap')).toBe('#role=ap');
    expect(hashForRole('#x=1&role=fm', 'cfo')).toBe('#x=1&role=cfo');
  });
});
